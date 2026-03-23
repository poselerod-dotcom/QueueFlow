
"use client"

import React, { createContext, useContext, useState, useEffect, useRef, useMemo } from 'react';
import { toast } from '@/hooks/use-toast';

export type ServiceType = 'General' | 'Corporate' | 'Priority';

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
  status: 'online' | 'offline';
};

type QueueContextType = {
  queue: QueueItem[];
  staff: StaffMember[];
  addToQueue: (name: string, serviceType?: ServiceType, situation?: string, preferredCounter?: string) => QueueItem;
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
};

const QueueContext = createContext<QueueContextType | undefined>(undefined);

const STORAGE_KEY = 'queueflow_v1_state';

export const QueueProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [nextNumber, setNextNumber] = useState(1);
  const [isLoaded, setIsLoaded] = useState(false);
  
  // Load state from LocalStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.queue) {
          const processedQueue = parsed.queue.map((item: any) => ({
            ...item,
            joinedAt: new Date(item.joinedAt),
            calledAt: item.calledAt ? new Date(item.calledAt) : undefined,
            servedAt: item.servedAt ? new Date(item.servedAt) : undefined,
          }));
          setQueue(processedQueue);
        }
        if (parsed.staff) setStaff(parsed.staff);
        if (parsed.nextNumber) setNextNumber(parsed.nextNumber);
      } catch (e) {
        console.error("Failed to parse queue state", e);
      }
    }
    setIsLoaded(true);
  }, []);

  // Save state to LocalStorage (only after initial load is complete)
  useEffect(() => {
    if (isLoaded) {
      const stateToSave = JSON.stringify({ queue, staff, nextNumber });
      localStorage.setItem(STORAGE_KEY, stateToSave);
    }
  }, [queue, staff, nextNumber, isLoaded]);

  // Listen for storage changes from other tabs
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          const processedQueue = parsed.queue.map((item: any) => ({
            ...item,
            joinedAt: new Date(item.joinedAt),
            calledAt: item.calledAt ? new Date(item.calledAt) : undefined,
            servedAt: item.servedAt ? new Date(item.servedAt) : undefined,
          }));
          setQueue(processedQueue);
          setStaff(parsed.staff || []);
          setNextNumber(parsed.nextNumber || 1);
        } catch (e) {
          console.error("Failed to sync storage", e);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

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

  const addToQueue = (name: string, serviceType: ServiceType = 'General', situation?: string, preferredCounter?: string) => {
    const newItem: QueueItem = {
      id: Math.random().toString(36).substr(2, 9),
      number: nextNumber,
      name,
      serviceType,
      situation,
      status: 'waiting',
      joinedAt: new Date(),
      preferredCounter: preferredCounter === '' ? undefined : preferredCounter,
      acknowledged: false
    };
    setQueue(prev => [...prev, newItem]);
    setNextNumber(prev => prev + 1);
    return newItem;
  };

  const callNext = (staffName: string, counter: string) => {
    const nextWaiting = queue.find(q => 
      q.status === 'waiting' && 
      (q.preferredCounter === counter || !q.preferredCounter)
    );

    if (!nextWaiting) {
      toast({ title: "No Clients", description: `No one is waiting for Counter ${counter} right now.` });
      return;
    }

    setQueue(prev => prev.map(q => 
      q.id === nextWaiting.id ? { 
        ...q, 
        status: 'calling', 
        assignedStaff: staffName, 
        assignedCounter: counter, 
        calledAt: new Date(),
        acknowledged: false
      } : q
    ));
    
    toast({ title: "Client Called", description: `Calling #${nextWaiting.number.toString().padStart(3, '0')} to Desk ${counter}` });
  };

  const skipCurrent = (id: string) => {
    setQueue(prev => prev.map(q => q.id === id ? { ...q, status: 'skipped', servedAt: new Date() } : q));
  };

  const recallCurrent = (id: string) => {
    const item = queue.find(q => q.id === id);
    if (item) {
      toast({ title: "Recall Sent", description: `Paging ticket #${item.number.toString().padStart(3, '0')} again.` });
    }
  };

  const markServed = (id: string) => {
    setQueue(prev => prev.map(q => q.id === id ? { ...q, status: 'served', servedAt: new Date() } : q));
  };

  const acknowledgeCall = (id: string) => {
    setQueue(prev => prev.map(q => q.id === id ? { ...q, acknowledged: true } : q));
  };

  const updateStaffStatus = (newStaff: StaffMember) => {
    const isOccupied = staff.some(s => s.status === 'online' && s.counter === newStaff.counter && s.id !== newStaff.id);
    if (isOccupied && newStaff.status === 'online') {
      toast({ variant: 'destructive', title: "Counter Busy", description: "Another officer is already serving at this desk." });
      return false;
    }
    setStaff(prev => {
      const filtered = prev.filter(s => s.id !== newStaff.id);
      return [...filtered, newStaff];
    });
    return true;
  };

  const logoutStaff = (id: string) => {
    setStaff(prev => prev.map(s => s.id === id ? { ...s, status: 'offline' } : s));
  };

  const currentCalling = queue.find(q => q.status === 'calling') || null;

  const getQueuePosition = (id: string) => {
    const item = queue.find(q => q.id === id);
    if (!item || item.status !== 'waiting') return -1;
    const pool = queue.filter(q => q.status === 'waiting' && (!item.preferredCounter || q.preferredCounter === item.preferredCounter));
    return pool.findIndex(q => q.id === id) + 1;
  };

  return (
    <QueueContext.Provider value={{ 
      queue, staff, addToQueue, callNext, skipCurrent, recallCurrent, markServed, 
      acknowledgeCall, currentCalling, getQueuePosition, updateStaffStatus, logoutStaff,
      avgServiceTime, trafficLevel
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
