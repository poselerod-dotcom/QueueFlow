
"use client"

import React, { useState, useEffect } from 'react';
import { useQueue, QueueItem, ServiceType, StaffMember } from '@/lib/queue-context';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Play, 
  SkipForward, 
  CheckCircle2, 
  RefreshCcw, 
  Users, 
  ChevronRight,
  Accessibility,
  Building2,
  User,
  AlertCircle,
  LogOut,
  Monitor,
  MessageSquareText,
  CheckCircle,
  Clock,
  Navigation,
  Coffee,
  RotateCcw,
  Timer,
  Loader2
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from '@/lib/utils';
import { Input } from "@/components/ui/input";
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { useFirestore } from '@/firebase';

const CALL_TIMEOUT_SECONDS = 180; // 3 Minutes

export const StaffDashboard: React.FC = () => {
  const db = useFirestore();
  const { 
    queue, 
    staff,
    userRole,
    setUserRole,
    callNext, 
    skipCurrent, 
    recallCurrent, 
    markServed,
    updateStaffStatus,
    logoutStaff,
    isInitialLoading
  } = useQueue();
  
  // Read session data immediately to prevent flickering
  const [staffId, setStaffId] = useState<string | null>(() => {
    if (typeof window !== 'undefined') return sessionStorage.getItem('session-staff-id');
    return null;
  });
  
  const [staffName, setStaffName] = useState(() => {
    if (typeof window !== 'undefined') return sessionStorage.getItem('session-staff-name') || '';
    return '';
  });
  
  const [counter, setCounter] = useState(() => {
    if (typeof window !== 'undefined') return sessionStorage.getItem('session-staff-counter') || '';
    return '';
  });

  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState(new Date());

  // Find current session staff
  const me = staff.find(s => s.id === staffId);

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // HEARTBEAT SYSTEM
  useEffect(() => {
    if (!staffId || userRole !== 'staff' || !mounted) return;

    const heartbeat = setInterval(() => {
      const docRef = doc(db, 'staffMembers', staffId);
      updateDoc(docRef, { updatedAt: serverTimestamp() }).catch(() => {
        // Silent catch for intermittent connectivity
      });
    }, 5000); // Pulse every 5 seconds

    return () => clearInterval(heartbeat);
  }, [staffId, userRole, mounted, db]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName || !counter) return;
    
    const existingId = sessionStorage.getItem('session-staff-id');
    const newId = existingId || Math.random().toString(36).substr(2, 9);
    
    const success = updateStaffStatus({
      id: newId,
      name: staffName,
      counter: counter.trim(),
      status: 'online'
    });

    if (success) {
      setStaffId(newId);
      setUserRole('staff');
      sessionStorage.setItem('session-staff-id', newId);
      sessionStorage.setItem('session-staff-name', staffName);
      sessionStorage.setItem('session-staff-counter', counter.trim());
    }
  };

  const handleLogout = () => {
    if (staffId) {
      logoutStaff(staffId);
    }
  };

  const toggleBreak = () => {
    if (!me) return;
    const newStatus = me.status === 'break' ? 'online' : 'break';
    updateStaffStatus({
      ...me,
      status: newStatus
    });
  };

  if (!mounted) return null;

  // SOURCE OF TRUTH: We trust the session storage role over the filtered Firestore list
  // to prevent the login form from "popping up" while the database synchronizes.
  const hasActiveSession = userRole === 'staff' && !!staffId;

  const myCurrentClient = queue.find(q => q.status === 'calling' && q.assignedCounter === counter && q.assignedStaff === staffName);
  const isOnBreak = me?.status === 'break';
  
  const getElapsedSeconds = (calledAt?: Date) => {
    if (!calledAt) return 0;
    return Math.floor((now.getTime() - calledAt.getTime()) / 1000);
  };

  const elapsed = myCurrentClient ? getElapsedSeconds(myCurrentClient.calledAt) : 0;
  const remaining = Math.max(0, CALL_TIMEOUT_SECONDS - elapsed);
  const isTimeout = remaining === 0;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // 1. Initial Loading State (Silent Restoration)
  if (isInitialLoading && hasActiveSession) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[50vh] text-slate-500 gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary opacity-50" />
        <p className="text-xs font-bold animate-pulse opacity-50">Restoring Desk Session...</p>
      </div>
    );
  }

  // 2. Login Screen (Only if no session exists)
  if (!hasActiveSession && !isInitialLoading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[70vh]">
        <Card className="w-full max-w-md border-none shadow-2xl">
          <CardHeader className="text-center">
            <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center mx-auto mb-4">
              <Monitor />
            </div>
            <CardTitle>Staff Check-in</CardTitle>
            <CardDescription>Select a counter to start serving clients.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Staff Name</label>
                <Input placeholder="e.g. Sarah" value={staffName} onChange={(e) => setStaffName(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Counter Number (1, 2, or 3)</label>
                <Input placeholder="e.g. 1" value={counter} onChange={(e) => setCounter(e.target.value)} required />
              </div>
              <Button type="submit" className="w-full h-12 rounded-xl font-bold">Open Counter</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  // 3. Waiting for Firestore Document (If session exists but 'me' hasn't synced yet)
  if (hasActiveSession && !me && !isInitialLoading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[50vh] text-slate-500 gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary opacity-50" />
        <p className="text-xs font-bold animate-pulse opacity-50">Connecting to Counter {counter}...</p>
      </div>
    );
  }

  // 4. Main Dashboard UI
  const waitingQueue = queue.filter(q => 
    q.status === 'waiting' && 
    (q.preferredCounter === counter || q.preferredCounter === "" || !q.preferredCounter)
  );

  const finishedQueue = queue.filter(q => (q.status === 'served' || q.status === 'skipped') && q.assignedCounter === counter).slice().reverse();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
      <div className="lg:col-span-2 space-y-6">
        <Card className={cn(
          "border-none shadow-lg text-white transition-all duration-500",
          isOnBreak ? "bg-slate-700" : isTimeout ? "bg-destructive" : "bg-gradient-to-br from-primary to-primary/80"
        )}>
          <CardHeader className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div>
                <CardTitle className="text-3xl font-headline">Counter {counter}</CardTitle>
                <CardDescription className="text-white/80">Officer {staffName}</CardDescription>
              </div>
              {isOnBreak && (
                <Badge variant="outline" className="bg-white/10 border-white text-white animate-pulse">
                  <Coffee size={12} className="mr-1.5" /> ON BREAK
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={toggleBreak} 
                disabled={!!myCurrentClient}
                className="bg-white/10 border-white/20 text-white hover:bg-white/20 rounded-xl h-9"
              >
                {isOnBreak ? <><RotateCcw size={16} className="mr-2" /> Resume</> : <>< Coffee size={16} className="mr-2" /> Take Break</>}
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleLogout} 
                className="bg-red-500/20 border-red-500/30 text-white hover:bg-red-500/40 rounded-xl h-9 font-bold"
              >
                <LogOut size={16} className="mr-2" /> Close Counter
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row items-center gap-8 py-4">
              <div className={cn(
                "rounded-2xl p-8 text-center min-w-[200px] border relative transition-all",
                isOnBreak ? "bg-slate-800/50 border-white/10 opacity-50" : "bg-white/20 backdrop-blur-md border-white/30"
              )}>
                {myCurrentClient?.acknowledged && (
                  <div className="absolute -bottom-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-green-500 border-white border flex gap-1 items-center">
                      <Navigation size={10} /> CLIENT EN ROUTE
                    </Badge>
                  </div>
                )}
                <p className="text-xs font-bold uppercase tracking-widest text-white/80 mb-2">Currently Serving</p>
                <h2 className="text-6xl font-headline font-black">
                  {myCurrentClient ? `#${myCurrentClient.number.toString().padStart(3, '0')}` : '---'}
                </h2>
                
                {myCurrentClient && (
                  <div className="mt-4 flex flex-col items-center gap-2">
                    <div className={cn(
                      "flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold",
                      isTimeout ? "bg-white text-destructive animate-pulse" : "bg-white/20 text-white"
                    )}>
                      <Timer size={14} /> {isTimeout ? "TIMEOUT" : `Arriving in ${formatTime(remaining)}`}
                    </div>
                  </div>
                )}
                
                <div className="mt-2 flex flex-col items-center gap-1">
                  <p className="font-medium opacity-90">{myCurrentClient ? myCurrentClient.name : isOnBreak ? 'Desk is on break' : 'Waiting for call...'}</p>
                </div>
              </div>

              <div className="flex-1 grid grid-cols-1 gap-4 w-full">
                {myCurrentClient ? (
                  <Button 
                    size="lg" 
                    onClick={() => markServed(myCurrentClient.id)}
                    className="bg-green-500 text-white hover:bg-green-600 h-20 text-xl font-bold rounded-xl shadow-xl transition-all active:scale-95"
                  >
                    <CheckCircle className="mr-2" /> Finish Transaction
                  </Button>
                ) : (
                  <Button 
                    size="lg" 
                    disabled={isOnBreak}
                    onClick={() => callNext(staffName, counter)}
                    className={cn(
                      "h-20 text-xl font-bold rounded-xl shadow-xl transition-all active:scale-95",
                      isOnBreak ? "bg-slate-600 text-slate-400 cursor-not-allowed" : "bg-white text-primary hover:bg-white/90"
                    )}
                  >
                    {isOnBreak ? <Coffee className="mr-2" /> : <Play className="mr-2 fill-current" />}
                    {isOnBreak ? "Desk on Break" : "Call Next"}
                  </Button>
                )}
                
                <div className="grid grid-cols-2 gap-3">
                  <Button 
                    variant="outline" 
                    disabled={!myCurrentClient || isOnBreak} 
                    onClick={() => myCurrentClient && skipCurrent(myCurrentClient.id)} 
                    className={cn(
                      "border-white/30 text-white h-12 rounded-xl font-bold transition-all",
                      isTimeout ? "bg-white text-destructive hover:bg-white/90 shadow-lg scale-105" : "bg-white/10 hover:bg-white/20"
                    )}
                  >
                    <SkipForward size={16} className="mr-2" /> Skip {isTimeout && "(Timeout)"}
                  </Button>
                  <Button variant="outline" disabled={!myCurrentClient || isOnBreak} onClick={() => myCurrentClient && recallCurrent(myCurrentClient.id)} className="bg-white/10 hover:bg-white/20 border-white/30 text-white h-12 rounded-xl">
                    <RefreshCcw size={16} className="mr-2" /> Recall
                  </Button>
                </div>
              </div>
            </div>

            {myCurrentClient?.situation && (
              <div className="mt-6 bg-white/10 p-4 rounded-xl border border-white/20 flex items-start gap-3">
                <MessageSquareText className="shrink-0 text-white/70" size={20} />
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest opacity-70">Client Request</p>
                  <p className="text-sm font-medium italic">"{myCurrentClient.situation}"</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-none shadow-md">
          <CardHeader>
            <CardTitle className="text-xl">Waiting Lane</CardTitle>
            <CardDescription>{waitingQueue.length} clients in line for your desk.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border overflow-hidden">
              <Table>
                <TableHeader><TableRow className="bg-muted/50"><TableHead>#</TableHead><TableHead>Client</TableHead><TableHead>Request</TableHead><TableHead className="text-right"></TableHead></TableRow></TableHeader>
                <TableBody>
                  {waitingQueue.length === 0 ? <TableRow><TableCell colSpan={4} className="h-24 text-center text-muted-foreground">Lane is clear.</TableCell></TableRow> :
                    waitingQueue.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-bold text-primary">#{item.number.toString().padStart(3, '0')}</TableCell>
                        <TableCell><span className="font-medium">{item.name}</span></TableCell>
                        <TableCell><span className="text-xs text-slate-500 italic truncate block max-w-[200px]">{item.situation || "Standard visit"}</span></TableCell>
                        <TableCell className="text-right"><ChevronRight className="w-4 h-4 text-slate-300 ml-auto" /></TableCell>
                      </TableRow>
                    ))
                  }
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card className="border-none shadow-md overflow-hidden">
          <CardHeader className="pb-2"><CardTitle className="text-lg">My Recent History</CardTitle></CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {finishedQueue.slice(0, 8).map(item => (
                <div key={item.id} className="flex items-center justify-between p-4 hover:bg-muted/30">
                  <div className="flex items-center gap-3">
                    <div className={`p-1 rounded ${item.status === 'served' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                      {item.status === 'served' ? <CheckCircle2 size={14} /> : <SkipForward size={14} />}
                    </div>
                    <div>
                      <p className="text-sm font-bold">#{item.number.toString().padStart(3, '0')}</p>
                      <p className="text-[10px] text-muted-foreground uppercase">{item.name}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-[9px] font-bold">DONE</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
