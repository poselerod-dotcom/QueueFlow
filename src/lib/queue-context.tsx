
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
  updateStaffStatus: (staff: StaffMember) => boolean; // Returns true if successful
  logoutStaff: (id: string) => void;
};

const QueueContext = createContext<QueueContextType | undefined>(undefined);

export const QueueProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [nextNumber, setNextNumber] = useState(1);

  useEffect(() => {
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

    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'queueflow-state' && e.newValue) {
        const parsed = JSON.parse(e.newValue);
        setQueue(parsed.queue.map((q: any) => ({ 
          ...q, 
          joinedAt: new Date(q.joinedAt),
          calledAt: q.calledAt ? new Date(q.calledAt) : undefined,
          servedAt: q.servedAt ? new Date(q.servedAt) : undefined
        })));
        setStaff(parsed.staff || []);
        setNextNumber(parsed.nextNumber);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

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
      preferredCounter
    };
    setQueue(prev => [...prev, newItem]);
    setNextNumber(prev => prev + 1);
    return newItem;
  };

  const callNext = (staffName: string, counter: string) => {
    const preferredMatch = queue.find(q => q.status === 'waiting' && q.preferredCounter === counter);
    const priorityWaiting = queue.find(q => q.status === 'waiting' && q.serviceType === 'Priority');
    const nextWaiting = preferredMatch || priorityWaiting || queue.find(q => q.status === 'waiting');

    if (!nextWaiting) {
      toast({ title: "Queue Empty", description: "There are no customers waiting." });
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
      title: "Calling Next Customer",
      description: `Now calling ${nextWaiting.serviceType} #${nextWaiting.number.toString().padStart(3, '0')} to Counter ${counter}`,
    });
  };

  const acknowledgeCall = (id: string) => {
    setQueue(prev => prev.map(q => q.id === id ? { ...q, acknowledged: true } : q));
  };

  const skipCurrent = (id: string) => {
    setQueue(prev => prev.map(q => q.id === id ? { ...q, status: 'skipped', servedAt: new Date() } : q));
    toast({ title: "Customer Skipped", description: "This ticket has been marked as skipped." });
  };

  const recallCurrent = (id: string) => {
    toast({ title: "Recalling Customer", description: "Paging customer to the service counter again." });
  };

  const markServed = (id: string) => {
    setQueue(prev => prev.map(q => q.id === id ? { ...q, status: 'served', servedAt: new Date() } : q));
    toast({ title: "Transaction Complete", description: "Customer has been served successfully." });
  };

  const updateStaffStatus = (newStaff: StaffMember) => {
    // If going online, deactivate any other sessions for this specific counter
    if (newStaff.status === 'online') {
      setStaff(prev => {
        const filtered = prev.map(s => 
          (s.counter === newStaff.counter && s.id !== newStaff.id) 
            ? { ...s, status: 'offline' } 
            : s
        );
        
        const existing = filtered.find(s => s.id === newStaff.id);
        if (existing) {
          return filtered.map(s => s.id === newStaff.id ? newStaff : s);
        }
        return [...filtered, newStaff];
      });
      return true;
    }

    setStaff(prev => prev.map(s => s.id === newStaff.id ? newStaff : s));
    return true;
  };

  const logoutStaff = (id: string) => {
    setStaff(prev => prev.map(s => s.id === id ? { ...s, status: 'offline' } : s));
  };

  const currentCalling = queue.find(q => q.status === 'calling') || null;

  const getQueuePosition = (id: string) => {
    const item = queue.find(q => q.id === id);
    if (!item || item.status !== 'waiting') return -1;
    const waitingItems = queue.filter(q => q.status === 'waiting');
    return waitingItems.findIndex(q => q.id === id) + 1;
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
