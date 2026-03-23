
"use client"

import React, { createContext, useContext, useState, useEffect } from 'react';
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
};

const QueueContext = createContext<QueueContextType | undefined>(undefined);

export const QueueProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [nextNumber, setNextNumber] = useState(1);

  // Sync state from LocalStorage on mount and on storage events
  useEffect(() => {
    const syncState = () => {
      const saved = localStorage.getItem('queueflow-state');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setQueue(parsed.queue.map((q: any) => ({ 
            ...q, 
            joinedAt: new Date(q.joinedAt),
            calledAt: q.calledAt ? new Date(q.calledAt) : undefined,
            servedAt: q.servedAt ? new Date(q.servedAt) : undefined
          })));
          setStaff(parsed.staff || []);
          setNextNumber(parsed.nextNumber);
        } catch (e) {
          console.error("Error loading queue state", e);
        }
      }
    };

    syncState();

    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'queueflow-state') {
        syncState();
      }
    };
    
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Update LocalStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('queueflow-state', JSON.stringify({ queue, staff, nextNumber }));
  }, [queue, staff, nextNumber]);

  const addToQueue = (name: string, serviceType: ServiceType = 'General', situation?: string, preferredCounter?: string) => {
    const newItem: QueueItem = {
      id: Math.random().toString(36).substr(2, 9),
      number: nextNumber,
      name,
      serviceType,
      situation,
      status: 'waiting',
      joinedAt: new Date(),
      preferredCounter: preferredCounter === '' ? undefined : preferredCounter
    };
    setQueue(prev => [...prev, newItem]);
    setNextNumber(prev => prev + 1);
    return newItem;
  };

  const callNext = (staffName: string, counter: string) => {
    // 1. Direct bookings for this desk
    const specificMatch = queue.find(q => q.status === 'waiting' && q.preferredCounter === counter);
    
    // 2. Priority check for general pool
    const generalPriority = queue.find(q => q.status === 'waiting' && !q.preferredCounter && q.serviceType === 'Priority');
    
    // 3. Normal general pool
    const generalNormal = queue.find(q => q.status === 'waiting' && !q.preferredCounter);

    const nextWaiting = specificMatch || generalPriority || generalNormal;

    if (!nextWaiting) {
      toast({ title: "Queue Empty", description: `No customers waiting for Desk ${counter}.` });
      return;
    }

    setQueue(prev => prev.map(q => {
      if (q.id === nextWaiting.id) return { 
        ...q, 
        status: 'calling', 
        assignedStaff: staffName, 
        assignedCounter: counter,
        calledAt: new Date(),
        acknowledged: false
      };
      return q;
    }));

    toast({
      title: "Calling Customer",
      description: `Ticket #${nextWaiting.number.toString().padStart(3, '0')} proceed to Counter ${counter}`,
    });
  };

  const acknowledgeCall = (id: string) => {
    setQueue(prev => prev.map(q => q.id === id ? { ...q, acknowledged: true } : q));
  };

  const skipCurrent = (id: string) => {
    setQueue(prev => prev.map(q => q.id === id ? { ...q, status: 'skipped', servedAt: new Date() } : q));
  };

  const recallCurrent = (id: string) => {
    toast({ title: "Recalling...", description: "Customer paged again." });
  };

  const markServed = (id: string) => {
    setQueue(prev => prev.map(q => q.id === id ? { ...q, status: 'served', servedAt: new Date() } : q));
    toast({ title: "Success", description: "Transaction finalized." });
  };

  const updateStaffStatus = (newStaff: StaffMember) => {
    // Prevent same counter duplication
    const isOccupied = staff.some(s => s.status === 'online' && s.counter === newStaff.counter && s.id !== newStaff.id);
    if (isOccupied && newStaff.status === 'online') {
      toast({ variant: 'destructive', title: "Counter Busy", description: "Another officer is already at this desk." });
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
    
    // Position within the pool (Direct or General)
    const pool = queue.filter(q => 
      q.status === 'waiting' && 
      (item.preferredCounter ? q.preferredCounter === item.preferredCounter : !q.preferredCounter)
    );
    
    return pool.findIndex(q => q.id === id) + 1;
  };

  return (
    <QueueContext.Provider value={{ 
      queue, 
      staff,
      addToQueue, 
      callNext, 
      skipCurrent, 
      recallCurrent, 
      markServed, 
      acknowledgeCall,
      currentCalling,
      getQueuePosition,
      updateStaffStatus,
      logoutStaff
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
