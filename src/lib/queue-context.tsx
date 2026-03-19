
"use client"

import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from '@/hooks/use-toast';

export type ServiceType = 'General' | 'Corporate' | 'Priority';

export type QueueItem = {
  id: string;
  number: number;
  name: string;
  serviceType: ServiceType;
  status: 'waiting' | 'calling' | 'served' | 'skipped';
  joinedAt: Date;
};

type QueueContextType = {
  queue: QueueItem[];
  addToQueue: (name: string, serviceType?: ServiceType) => QueueItem;
  callNext: () => void;
  skipCurrent: (id: string) => void;
  recallCurrent: (id: string) => void;
  markServed: (id: string) => void;
  currentCalling: QueueItem | null;
  getQueuePosition: (id: string) => number;
};

const QueueContext = createContext<QueueContextType | undefined>(undefined);

export const QueueProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [nextNumber, setNextNumber] = useState(1);

  // Load from local storage for demo persistence
  useEffect(() => {
    const saved = localStorage.getItem('queueflow-state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setQueue(parsed.queue.map((q: any) => ({ 
          ...q, 
          joinedAt: new Date(q.joinedAt),
          serviceType: q.serviceType || 'General' 
        })));
        setNextNumber(parsed.nextNumber);
      } catch (e) {
        console.error("Error loading queue state", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('queueflow-state', JSON.stringify({ queue, nextNumber }));
  }, [queue, nextNumber]);

  const addToQueue = (name: string, serviceType: ServiceType = 'General') => {
    const newItem: QueueItem = {
      id: Math.random().toString(36).substr(2, 9),
      number: nextNumber,
      name,
      serviceType,
      status: 'waiting',
      joinedAt: new Date(),
    };
    setQueue(prev => [...prev, newItem]);
    setNextNumber(prev => prev + 1);
    return newItem;
  };

  const callNext = () => {
    // Logic: Call Priority first, then others
    const priorityWaiting = queue.find(q => q.status === 'waiting' && q.serviceType === 'Priority');
    const nextWaiting = priorityWaiting || queue.find(q => q.status === 'waiting');

    if (!nextWaiting) {
      toast({
        title: "Queue Empty",
        description: "There are no customers waiting in the queue.",
      });
      return;
    }

    setQueue(prev => prev.map(q => {
      if (q.status === 'calling') return { ...q, status: 'served' };
      if (q.id === nextWaiting.id) return { ...q, status: 'calling' };
      return q;
    }));

    toast({
      title: "Calling Next Customer",
      description: `Now calling ${nextWaiting.serviceType} Number ${nextWaiting.number}: ${nextWaiting.name}`,
    });
  };

  const skipCurrent = (id: string) => {
    setQueue(prev => prev.map(q => q.id === id ? { ...q, status: 'skipped' } : q));
  };

  const recallCurrent = (id: string) => {
    toast({
      title: "Recalling Customer",
      description: "Paging customer to the service counter again.",
    });
  };

  const markServed = (id: string) => {
    setQueue(prev => prev.map(q => q.id === id ? { ...q, status: 'served' } : q));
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
      addToQueue, 
      callNext, 
      skipCurrent, 
      recallCurrent, 
      markServed, 
      currentCalling,
      getQueuePosition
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
