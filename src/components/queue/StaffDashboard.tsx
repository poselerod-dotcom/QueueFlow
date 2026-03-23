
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
  Navigation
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

export const StaffDashboard: React.FC = () => {
  const { 
    queue, 
    callNext, 
    skipCurrent, 
    recallCurrent, 
    markServed,
    updateStaffStatus,
    logoutStaff
  } = useQueue();
  
  const [staffName, setStaffName] = useState('');
  const [counter, setCounter] = useState('');
  const [staffId, setStaffId] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const savedId = localStorage.getItem('active-staff-id');
    if (savedId) setStaffId(savedId);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName || !counter) return;
    
    const newId = staffId || Math.random().toString(36).substr(2, 9);
    const success = updateStaffStatus({
      id: newId,
      name: staffName,
      counter: counter,
      status: 'online'
    });

    if (success) {
      setStaffId(newId);
      setIsLoggedIn(true);
      localStorage.setItem('active-staff-id', newId);
    }
  };

  const handleLogout = () => {
    if (staffId) {
      logoutStaff(staffId);
      setIsLoggedIn(false);
      localStorage.removeItem('active-staff-id');
    }
  };

  if (!mounted) return null;

  const myCurrentClient = queue.find(q => q.status === 'calling' && q.assignedStaff === staffName);

  if (!isLoggedIn) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[70vh]">
        <Card className="w-full max-w-md border-none shadow-2xl">
          <CardHeader className="text-center">
            <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center mx-auto mb-4">
              <Monitor />
            </div>
            <CardTitle>Staff Check-in</CardTitle>
            <CardDescription>Assign yourself to a counter to begin serving.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Staff Name</label>
                <Input placeholder="e.g. Officer Sarah" value={staffName} onChange={(e) => setStaffName(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Counter Number</label>
                <Input placeholder="e.g. 01" value={counter} onChange={(e) => setCounter(e.target.value)} required />
              </div>
              <Button type="submit" className="w-full h-12 rounded-xl font-bold">Start Serving</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Filter lane for:
  // 1. People waiting for THIS specific counter
  // 2. People in the general pool (no counter selected)
  const waitingQueue = queue.filter(q => 
    q.status === 'waiting' && 
    (q.preferredCounter === counter || !q.preferredCounter)
  );

  const finishedQueue = queue.filter(q => q.status === 'served' || q.status === 'skipped').slice().reverse();

  const getServiceBadge = (type: ServiceType) => {
    switch (type) {
      case 'Priority': return <Badge className="bg-orange-500 gap-1"><Accessibility size={10} /> Priority</Badge>;
      case 'Corporate': return <Badge className="bg-blue-600 gap-1"><Building2 size={10} /> Corporate</Badge>;
      default: return <Badge variant="outline" className="gap-1"><User size={10} /> General</Badge>;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
      <div className="lg:col-span-2 space-y-6">
        <Card className="border-none shadow-lg bg-gradient-to-br from-primary to-primary/80 text-white overflow-hidden relative">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-3xl font-headline">Counter {counter}</CardTitle>
              <CardDescription className="text-primary-foreground/80">Officer: {staffName}</CardDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={handleLogout} className="text-white hover:bg-white/10">
              <LogOut size={20} />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row items-center gap-8 py-4">
              <div className="bg-white/20 backdrop-blur-md rounded-2xl p-8 text-center min-w-[200px] border border-white/30 relative">
                {myCurrentClient?.serviceType === 'Priority' && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-orange-500 animate-bounce">URGENT NEED</Badge>
                  </div>
                )}
                {myCurrentClient?.acknowledged && (
                  <div className="absolute -bottom-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-green-500 border-white border flex gap-1 items-center">
                      <Navigation size={10} /> CLIENT EN ROUTE
                    </Badge>
                  </div>
                )}
                <p className="text-xs font-bold uppercase tracking-widest text-white/80 mb-2">Active</p>
                <h2 className="text-6xl font-headline font-black">
                  {myCurrentClient ? `#${myCurrentClient.number.toString().padStart(3, '0')}` : '---'}
                </h2>
                <div className="mt-2 flex flex-col items-center gap-1">
                  <p className="font-medium opacity-90">{myCurrentClient ? myCurrentClient.name : 'Ready for Next'}</p>
                  {myCurrentClient && getServiceBadge(myCurrentClient.serviceType)}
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
                    onClick={() => callNext(staffName, counter)}
                    className="bg-white text-primary hover:bg-white/90 h-20 text-xl font-bold rounded-xl shadow-xl transition-all active:scale-95"
                  >
                    <Play className="mr-2 fill-current" /> Call Next Customer
                  </Button>
                )}
                
                <div className="grid grid-cols-2 gap-3">
                  <Button variant="outline" disabled={!myCurrentClient} onClick={() => myCurrentClient && skipCurrent(myCurrentClient.id)} className="bg-white/10 hover:bg-white/20 border-white/30 text-white h-16 rounded-xl">
                    <div className="flex flex-col items-center"><SkipForward className="mb-1" size={18} /><span className="text-[10px] uppercase font-bold tracking-widest">Skip</span></div>
                  </Button>
                  <Button variant="outline" disabled={!myCurrentClient} onClick={() => myCurrentClient && recallCurrent(myCurrentClient.id)} className="bg-white/10 hover:bg-white/20 border-white/30 text-white h-16 rounded-xl">
                    <div className="flex flex-col items-center"><RefreshCcw className="mb-1" size={18} /><span className="text-[10px] uppercase font-bold tracking-widest">Recall</span></div>
                  </Button>
                </div>
              </div>
            </div>

            {myCurrentClient?.situation && (
              <div className="mt-6 bg-white/10 p-4 rounded-xl border border-white/20 flex items-start gap-3">
                <MessageSquareText className="shrink-0 text-white/70" size={20} />
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest opacity-70">Client Reason / Needs</p>
                  <p className="text-sm font-medium italic">"{myCurrentClient.situation}"</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-none shadow-md">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-xl font-headline">Counter Lane</CardTitle>
              <CardDescription>{waitingQueue.length} eligible clients pending for Desk {counter}</CardDescription>
            </div>
            {waitingQueue.some(q => q.preferredCounter === counter) && <Badge className="bg-primary text-white">Direct Bookings</Badge>}
          </CardHeader>
          <CardContent>
            <div className="rounded-md border overflow-hidden">
              <Table>
                <TableHeader><TableRow className="bg-muted/50"><TableHead>#</TableHead><TableHead>Client</TableHead><TableHead>Reason / Aspect</TableHead><TableHead>Type</TableHead><TableHead className="text-right"></TableHead></TableRow></TableHeader>
                <TableBody>
                  {waitingQueue.length === 0 ? <TableRow><TableCell colSpan={5} className="h-24 text-center text-muted-foreground">No eligible clients for this desk.</TableCell></TableRow> :
                    waitingQueue.map((item, idx) => (
                      <TableRow key={item.id} className={cn(item.preferredCounter === counter ? "bg-primary/5" : "", idx === 0 ? "border-l-4 border-l-primary" : "")}>
                        <TableCell className="font-bold text-primary">#{item.number.toString().padStart(3, '0')}</TableCell>
                        <TableCell><div className="flex flex-col"><span className="font-medium">{item.name}</span><span className="text-[10px] uppercase text-muted-foreground font-bold">{item.serviceType}</span></div></TableCell>
                        <TableCell><span className="text-xs text-slate-500 italic truncate block max-w-[200px]">{item.situation || "No reason provided"}</span></TableCell>
                        <TableCell>
                          {item.preferredCounter ? <Badge size="sm" className="bg-primary/20 text-primary border-none text-[9px]">Direct</Badge> : <Badge size="sm" variant="outline" className="text-[9px]">General</Badge>}
                        </TableCell>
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
        <Card className="border-none shadow-md bg-slate-900 text-white">
          <CardHeader><CardTitle className="text-lg">Branch Performance</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10">
              <span className="text-sm font-medium">Service Rate</span>
              <span className="text-lg font-bold text-primary">8.2m / user</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10">
              <span className="text-sm font-medium">Satisfaction</span>
              <span className="text-lg font-bold text-green-400">92%</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-md overflow-hidden">
          <CardHeader className="pb-2"><CardTitle className="text-lg">Recent Arrivals</CardTitle></CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {finishedQueue.slice(0, 5).map(item => (
                <div key={item.id} className="flex items-center justify-between p-4 hover:bg-muted/30">
                  <div className="flex items-center gap-3">
                    <div className={`p-1 rounded ${item.status === 'served' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                      {item.status === 'served' ? <CheckCircle2 size={14} /> : <SkipForward size={14} />}
                    </div>
                    <div>
                      <p className="text-sm font-bold">#{item.number.toString().padStart(3, '0')}</p>
                      <p className="text-[10px] text-muted-foreground uppercase">{item.serviceType}</p>
                    </div>
                  </div>
                  <Badge variant="ghost" className="text-[10px] text-muted-foreground font-normal">Processed</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
