
"use client"

import React, { createContext, useContext, useMemo, useEffect, useState } from 'react';
import { toast } from '@/hooks/use-toast';
import { 
  collection, 
  query, 
  orderBy, 
  doc, 
  addDoc, 
  updateDoc, 
  setDoc, 
  serverTimestamp, 
  Timestamp,
  where,
  getDocs,
  limit
} from 'firebase/firestore';
import { 
  useFirestore, 
  useCollection, 
  useMemoFirebase,
  addDocumentNonBlocking,
  updateDocumentNonBlocking,
  useAuth,
  initiateAnonymousSignIn,
  useUser
} from '@/firebase';

export type ServiceType = 'General' | 'Corporate' | 'Priority';
export type UserRole = 'admin' | 'staff' | 'customer' | 'none';

export type QueueItem = {
  id: string;
  number: number;
  name: string;
  serviceType: ServiceType;
  situation?: string;
  status: 'waiting' | 'calling' | 'served' | 'skipped';
  joinedAt: Date;
  calledAt?: Date;
  servedAt?: Date;
  assignedStaff?: string;
  assignedCounter?: string;
  preferredCounter?: string;
  acknowledged?: boolean;
};

export type StaffMember = {
  id: string;
  name: string;
  counter: string;
  status: 'online' | 'offline' | 'break' | 'lunch';
  photoUrl?: string;
  updatedAt?: Date;
};

type QueueContextType = {
  queue: QueueItem[];
  staff: StaffMember[];
  allStaff: StaffMember[];
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  addToQueue: (name: string, serviceType?: ServiceType, situation?: string, preferredCounter?: string) => Promise<QueueItem | null>;
  callNext: (staffName: string, counter: string) => void;
  skipCurrent: (id: string) => void;
  recallCurrent: (id: string) => void;
  markServed: (id: string) => void;
  acknowledgeCall: (id: string) => void;
  currentCalling: QueueItem | null;
  getQueuePosition: (id: string) => number;
  updateStaffStatus: (staff: StaffMember) => boolean;
  logoutStaff: (id: string) => void;
  avgServiceTime: number; 
  trafficLevel: 'Quiet' | 'Moderate' | 'Busy';
  isInitialLoading: boolean;
  isBranchOpen: boolean;
  isAllStaffOnBreak: boolean;
};

const QueueContext = createContext<QueueContextType | undefined>(undefined);

export const QueueProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const db = useFirestore();
  const auth = useAuth();
  const { user } = useUser();
  
  const [userRole, setUserRoleState] = useState<UserRole>(() => {
    if (typeof window !== 'undefined') {
      return (sessionStorage.getItem('queue-flow-role') as UserRole) || 'none';
    }
    return 'none';
  });
  
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!user) {
      initiateAnonymousSignIn(auth);
    }
  }, [auth, user]);

  const setUserRole = (role: UserRole) => {
    setUserRoleState(role);
    sessionStorage.setItem('queue-flow-role', role);
  };

  const queueQuery = useMemoFirebase(() => {
    return query(collection(db, 'queueItems'), orderBy('joinedAt', 'asc'));
  }, [db]);
  const { data: rawQueue, isLoading: isQueueLoading } = useCollection(queueQuery);

  const staffQuery = useMemoFirebase(() => {
    return query(collection(db, 'staffMembers'));
  }, [db]);
  const { data: rawStaff, isLoading: isStaffLoading } = useCollection(staffQuery);

  const isInitialLoading = isQueueLoading || isStaffLoading;

  const queue = useMemo(() => {
    if (!rawQueue) return [];
    return rawQueue.map(item => ({
      ...item,
      joinedAt: (item.joinedAt as Timestamp)?.toDate() || new Date(),
      calledAt: (item.calledAt as Timestamp)?.toDate(),
      servedAt: (item.servedAt as Timestamp)?.toDate(),
    })) as QueueItem[];
  }, [rawQueue]);

  const allStaff = useMemo(() => {
    if (!rawStaff) return [];
    return rawStaff.map(member => ({
      ...member,
      updatedAt: (member.updatedAt as Timestamp)?.toDate(),
    })) as StaffMember[];
  }, [rawStaff]);

  const staff = useMemo(() => {
    const STALE_THRESHOLD_MS = 60000;
    const currentStaffId = typeof window !== 'undefined' ? sessionStorage.getItem('session-staff-id') : null;

    return allStaff
      .filter(member => {
        if (member.status === 'offline') return false;
        
        // Never filter out the current user session
        if (currentStaffId && member.id === currentStaffId) return true;
        
        if (!member.updatedAt) return false;
        const isStale = (now.getTime() - member.updatedAt.getTime()) > STALE_THRESHOLD_MS;
        return !isStale;
      }) as StaffMember[];
  }, [allStaff, now]);

  const isBranchOpen = staff.length > 0;
  const isAllStaffOnBreak = isBranchOpen && staff.every(s => s.status === 'break' || s.status === 'lunch');

  const avgServiceTime = useMemo(() => {
    const servedItems = queue.filter(q => q.status === 'served' && q.calledAt && q.servedAt);
    if (servedItems.length === 0) return 4;
    const totalMins = servedItems.reduce((acc, q) => {
      const diff = q.servedAt!.getTime() - q.calledAt!.getTime();
      return acc + (diff / 60000);
    }, 0);
    return Math.max(2, Math.round(totalMins / servedItems.length));
  }, [queue]);

  const trafficLevel = useMemo(() => {
    const waitingCount = queue.filter(q => q.status === 'waiting').length;
    if (waitingCount <= 2) return 'Quiet';
    if (waitingCount <= 5) return 'Moderate';
    return 'Busy';
  }, [queue]);

  const addToQueue = async (name: string, serviceType: ServiceType = 'General', situation?: string, preferredCounter?: string) => {
    if (!isBranchOpen) {
      toast({ variant: 'destructive', title: "Branch Closed", description: "No service desks are currently available. Please visit during business hours." });
      return null;
    }

    const latestTicket = queue.length > 0 ? Math.max(...queue.map(q => q.number)) : 0;
    const nextNum = latestTicket + 1;

    const newItem = {
      number: nextNum,
      name,
      serviceType,
      situation: situation || "",
      status: 'waiting',
      joinedAt: serverTimestamp(),
      preferredCounter: preferredCounter === '' ? "" : (preferredCounter || ""),
      acknowledged: false
    };

    const docRef = await addDocumentNonBlocking(collection(db, 'queueItems'), newItem);
    setUserRole('customer');
    return { ...newItem, id: docRef?.id || "", joinedAt: new Date() } as unknown as QueueItem;
  };

  const callNext = (staffName: string, counter: string) => {
    if (userRole !== 'staff' && userRole !== 'admin') {
      toast({ variant: 'destructive', title: "Access Denied", description: "Only staff can call the next client." });
      return;
    }

    const nextWaiting = queue.find(q => 
      q.status === 'waiting' && 
      (q.preferredCounter === counter || q.preferredCounter === "" || !q.preferredCounter)
    );

    if (!nextWaiting) {
      toast({ title: "No Clients", description: `No one is waiting for Counter ${counter} right now.` });
      return;
    }

    const docRef = doc(db, 'queueItems', nextWaiting.id);
    updateDocumentNonBlocking(docRef, {
      status: 'calling',
      assignedStaff: staffName,
      assignedCounter: counter,
      calledAt: serverTimestamp(),
      acknowledged: false
    });
    
    toast({ title: "Client Called", description: `Calling #${nextWaiting.number.toString().padStart(3, '0')} to Desk ${counter}` });
  };

  const skipCurrent = (id: string) => {
    if (userRole !== 'staff' && userRole !== 'admin') return;
    const docRef = doc(db, 'queueItems', id);
    updateDocumentNonBlocking(docRef, { 
      status: 'skipped', 
      servedAt: serverTimestamp() 
    });
  };

  const recallCurrent = (id: string) => {
    const item = queue.find(q => q.id === id);
    if (item) {
      toast({ title: "Recall Sent", description: `Paging ticket #${item.number.toString().padStart(3, '0')} again.` });
    }
  };

  const markServed = (id: string) => {
    if (userRole !== 'staff' && userRole !== 'admin') return;
    const docRef = doc(db, 'queueItems', id);
    updateDocumentNonBlocking(docRef, { 
      status: 'served', 
      servedAt: serverTimestamp() 
    });
  };

  const acknowledgeCall = (id: string) => {
    const docRef = doc(db, 'queueItems', id);
    updateDocumentNonBlocking(docRef, { acknowledged: true });
  };

  const updateStaffStatus = (newStaff: StaffMember) => {
    const occupant = staff.find(s => s.counter === newStaff.counter);
    const isOccupiedByOther = occupant && occupant.id !== newStaff.id;

    if (isOccupiedByOther && newStaff.status !== 'offline') {
      toast({ variant: 'destructive', title: "Counter Busy", description: "Another officer is already serving at this desk." });
      return false;
    }

    const docRef = doc(db, 'staffMembers', newStaff.id);
    setDoc(docRef, {
      ...newStaff,
      updatedAt: serverTimestamp()
    }, { merge: true });
    
    return true;
  };

  const logoutStaff = (id: string) => {
    const docRef = doc(db, 'staffMembers', id);
    updateDoc(docRef, { status: 'offline', updatedAt: serverTimestamp() });
    setUserRole('none');
    sessionStorage.removeItem('session-staff-id');
    sessionStorage.removeItem('session-staff-name');
    sessionStorage.removeItem('session-staff-counter');
  };

  const currentCalling = useMemo(() => queue.find(q => q.status === 'calling') || null, [queue]);

  const getQueuePosition = (id: string) => {
    const item = queue.find(q => q.id === id);
    if (!item || item.status !== 'waiting') return -1;
    const pool = queue.filter(q => q.status === 'waiting' && (!item.preferredCounter || q.preferredCounter === item.preferredCounter));
    return pool.findIndex(q => q.id === id) + 1;
  };

  return (
    <QueueContext.Provider value={{ 
      queue, staff, allStaff, userRole, setUserRole, addToQueue, callNext, skipCurrent, recallCurrent, markServed, 
      acknowledgeCall, currentCalling, getQueuePosition, updateStaffStatus, logoutStaff,
      avgServiceTime, trafficLevel, isInitialLoading, isBranchOpen, isAllStaffOnBreak
    }}>
      {children}
    </QueueContext.Provider>
  );
};

export const useQueue = () => {
  const context = useContext(QueueContext);
  if (!context) throw new Error('useQueue must be used within a QueueProvider');
  return context;
};
