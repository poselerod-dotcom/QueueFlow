
"use client"

import React, { useState, useEffect } from 'react';
import { useQueue } from '@/lib/queue-context';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  Activity, 
  Accessibility, 
  Building2, 
  AlertCircle,
  LayoutDashboard,
  ShieldAlert,
  ArrowLeft,
  ChevronRight,
  Clock,
  Timer,
  MonitorCheck,
  History,
  Zap,
  UserCheck,
  Coffee,
  QrCode,
  ExternalLink,
  Utensils
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function AdminPage() {
  const { queue, staff, userRole, setUserRole } = useQueue();
  const [passkey, setPasskey] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passkey === 'admin123') {
      setUserRole('admin');
    } else {
      alert('Incorrect Passkey');
    }
  };

  const handleLogout = () => {
    setUserRole('none');
  };

  if (!mounted) return null;

  if (userRole !== 'admin') {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-slate-800 bg-slate-900 text-white shadow-2xl">
          <CardHeader className="text-center space-y-4">
            <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-primary/20">
              <ShieldAlert size={32} />
            </div>
            <CardTitle className="text-2xl font-headline font-bold">Authority Access Required</CardTitle>
            <CardDescription className="text-slate-400">Please enter the admin passkey to enter the Control Center.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <Input 
                type="password" 
                placeholder="Enter Passkey" 
                value={passkey}
                onChange={(e) => setPasskey(e.target.value)}
                className="bg-slate-800 border-slate-700 text-white h-12 rounded-xl text-center text-xl tracking-widest"
              />
              <Button type="submit" className="w-full h-12 rounded-xl font-bold bg-primary hover:bg-primary/90">
                Enter Dashboard
              </Button>
              <Button asChild variant="ghost" className="w-full text-slate-500 hover:text-white">
                <Link href="/portal"><ArrowLeft size={16} className="mr-2" /> Back to Portal</Link>
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  const activeStaff = staff.filter(s => s.status !== 'offline');
  const onlineStaffCount = staff.filter(s => s.status === 'online').length;
  const breakStaffCount = staff.filter(s => s.status === 'break' || s.status === 'lunch').length;
  
  const items = [...queue].reverse();
  const priorityWaiting = queue.filter(q => q.serviceType === 'Priority' && q.status === 'waiting').length;

  const formatDuration = (start?: Date, end?: Date) => {
    if (!start || !end) return "---";
    const diff = Math.abs(end.getTime() - start.getTime());
    const mins = Math.floor(diff / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b px-8 h-20 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="bg-slate-900 p-2 rounded-xl">
            <LayoutDashboard className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-headline font-bold text-slate-900 tracking-tight">System Tracker</h1>
            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-[0.2em]">Administrative Headquarters</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Button asChild variant="outline" size="sm" className="rounded-xl font-bold border-primary/20 text-primary">
            <Link href="/check-in" target="_blank">
              <QrCode size={16} className="mr-2" /> Open Branch Kiosk <ExternalLink size={12} className="ml-2 opacity-50" />
            </Link>
          </Button>
          <div className="h-6 w-px bg-slate-200" />
          <div className="flex gap-3">
            <Button variant="outline" size="sm" asChild className="rounded-xl font-bold">
              <Link href="/profile/Admin">My Profile</Link>
            </Button>
            <Button variant="ghost" onClick={handleLogout} className="text-destructive font-bold">Logout</Button>
          </div>
        </div>
      </nav>

      <main className="max-w-[1600px] mx-auto p-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-none shadow-sm bg-white border-l-4 border-l-primary">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="bg-blue-50 p-2.5 rounded-xl text-blue-600">
                  <Users size={20} />
                </div>
                <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-none">Total: {queue.length}</Badge>
              </div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Traffic</p>
              <h3 className="text-3xl font-headline font-black text-slate-900 mt-1">{queue.length}</h3>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-white border-l-4 border-l-orange-500">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="bg-orange-50 p-2.5 rounded-xl text-orange-600">
                  <Accessibility size={20} />
                </div>
                <Badge className="bg-orange-500 text-white border-none">{priorityWaiting} Waiting</Badge>
              </div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Priority Cases</p>
              <h3 className="text-3xl font-headline font-black text-slate-900 mt-1">{priorityWaiting}</h3>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-white border-l-4 border-l-green-500">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="bg-green-50 p-2.5 rounded-xl text-green-600">
                  <MonitorCheck size={20} />
                </div>
                <div className="flex gap-1">
                  <Badge variant="outline" className="text-green-600 border-green-200">{onlineStaffCount} On Duty</Badge>
                  {breakStaffCount > 0 && <Badge variant="outline" className="text-slate-500 border-slate-200">{breakStaffCount} Break/Lunch</Badge>}
                </div>
              </div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Counters</p>
              <h3 className="text-3xl font-headline font-black text-slate-900 mt-1">{onlineStaffCount}</h3>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-white border-l-4 border-l-purple-600">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="bg-purple-50 p-2.5 rounded-xl text-purple-600">
                  <Zap size={20} />
                </div>
              </div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">System Efficiency</p>
              <h3 className="text-3xl font-headline font-black text-slate-900 mt-1">94%</h3>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 border-none shadow-xl bg-white flex flex-col min-h-[600px]">
            <CardHeader className="border-b bg-slate-50/50">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl font-headline flex items-center gap-2">
                    <History className="text-primary" size={24} /> Transaction Aspect Tracking
                  </CardTitle>
                  <CardDescription>Real-time log of all customer activities and service history</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0 flex-1">
              <ScrollArea className="h-[600px]">
                <div className="p-6 space-y-6">
                  {items.length === 0 ? (
                    <div className="h-64 flex flex-col items-center justify-center text-slate-400 opacity-50">
                      <AlertCircle size={48} className="mb-4" />
                      <p className="font-bold">No data currently tracked.</p>
                      <p className="text-xs mt-2">Try joining the queue in another tab to see live updates.</p>
                    </div>
                  ) : (
                    items.map((item) => (
                      <div key={item.id} className="group p-5 rounded-2xl border border-slate-100 hover:border-primary/50 transition-all bg-white hover:shadow-md">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <span className="text-lg font-black text-primary font-headline">#{item.number.toString().padStart(3, '0')}</span>
                            <div className="h-4 w-px bg-slate-200" />
                            <h4 className="font-bold text-slate-900">{item.name}</h4>
                            {item.serviceType === 'Priority' ? (
                              <Badge className="bg-orange-500 border-none"><Accessibility size={12} className="mr-1" /> Priority</Badge>
                            ) : item.serviceType === 'Corporate' ? (
                              <Badge className="bg-blue-600 border-none"><Building2 size={12} className="mr-1" /> Corporate</Badge>
                            ) : (
                              <Badge variant="outline" className="border-slate-200 text-slate-500">General</Badge>
                            )}
                          </div>
                          <Badge variant={item.status === 'served' ? 'secondary' : item.status === 'calling' ? 'default' : 'outline'} className="font-bold uppercase tracking-tighter text-[10px]">
                            {item.status}
                          </Badge>
                        </div>
                        
                        <div className="grid md:grid-cols-3 gap-4">
                          <div className="bg-slate-50 p-3 rounded-xl col-span-1 md:col-span-2">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter mb-1">Customer Need</p>
                            <p className="text-sm text-slate-700 font-medium italic">"{item.situation || "Standard banking inquiry"}"</p>
                          </div>
                          <div className="bg-primary/5 p-3 rounded-xl">
                            <p className="text-[10px] font-black text-primary uppercase tracking-tighter mb-1">Transaction Timing</p>
                            <div className="space-y-1">
                              <div className="flex items-center justify-between text-[11px] text-slate-600">
                                <span className="flex items-center gap-1"><Clock size={10} /> Joined:</span>
                                <span className="font-bold">{item.joinedAt ? item.joinedAt.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '---'}</span>
                              </div>
                              <div className="flex items-center justify-between text-[11px] text-slate-600">
                                <span className="flex items-center gap-1"><Timer size={10} /> Duration:</span>
                                <span className="font-bold text-primary">{formatDuration(item.calledAt, item.servedAt)}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between pt-4 border-t border-slate-50">
                           <div className="flex items-center gap-2">
                             <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-400">
                               {item.assignedStaff ? item.assignedStaff[0] : '?'}
                             </div>
                             <p className="text-xs font-bold text-slate-500">
                               Served by: <span className="text-slate-900">{item.assignedStaff || 'Unassigned'}</span>
                               {item.assignedCounter && <span className="ml-1 text-primary">(Desk {item.assignedCounter})</span>}
                             </p>
                           </div>
                           <p className="text-[10px] text-slate-400">Joined at {item.joinedAt.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="border-none shadow-xl bg-slate-900 text-white">
              <CardHeader>
                <CardTitle className="text-lg font-headline flex items-center gap-2">
                  <UserCheck size={20} className="text-primary" /> Active Counter Tracker
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {activeStaff.length === 0 ? (
                  <p className="text-xs text-slate-500 italic text-center py-4">No staff currently online.</p>
                ) : (
                  activeStaff.map(s => {
                    const isServing = queue.some(q => q.status === 'calling' && q.assignedStaff === s.name && q.assignedCounter === s.counter);
                    const isOnBreak = s.status === 'break';
                    const isOnLunch = s.status === 'lunch';
                    return (
                      <Link key={s.id} href={`/profile/${s.name}`} className={cn(
                        "flex items-center justify-between p-3 rounded-xl border transition-all group",
                        isOnBreak || isOnLunch ? "bg-slate-800/50 border-slate-700 opacity-70" :
                        isServing ? "bg-primary/5 border-primary/30" : 
                        "bg-slate-800 border-slate-700 hover:border-primary"
                      )}>
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "w-8 h-8 rounded-full flex items-center justify-center transition-colors",
                            isOnBreak || isOnLunch ? "bg-slate-700 text-slate-400" :
                            isServing ? "bg-primary text-white" : 
                            "bg-primary/20 text-primary group-hover:bg-primary group-hover:text-white"
                          )}>
                            {isOnLunch ? <Utensils size={14} /> : isOnBreak ? <Coffee size={14} /> : isServing ? <Activity size={14} /> : <MonitorCheck size={14} />}
                          </div>
                          <div>
                            <p className="text-sm font-bold">{s.name}</p>
                            <p className="text-[10px] text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                              Desk {s.counter} 
                              <span className={cn(
                                "w-1.5 h-1.5 rounded-full",
                                isOnBreak || isOnLunch ? "bg-slate-500" : isServing ? "bg-orange-400 animate-pulse" : "bg-green-400"
                              )} />
                              <span className="text-[8px] opacity-70 uppercase">
                                {isOnLunch ? 'LUNCH' : isOnBreak ? 'ON BREAK' : isServing ? 'BUSY' : 'AVAILABLE'}
                              </span>
                            </p>
                          </div>
                        </div>
                        <ChevronRight size={16} className="text-slate-600 group-hover:text-white" />
                      </Link>
                    );
                  })
                )}
              </CardContent>
            </Card>

            <Card className="border-none shadow-xl bg-white overflow-hidden">
              <CardHeader className="bg-primary text-white">
                <CardTitle className="text-lg font-headline">Aspect Distribution</CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                {[
                  { label: 'Mobility/Disability', val: queue.filter(q => q.serviceType === 'Priority').length },
                  { label: 'Business/Corporate', val: queue.filter(q => q.serviceType === 'Corporate').length },
                  { label: 'General Banking', val: queue.filter(q => q.serviceType === 'General').length },
                ].map((stat, i) => (
                  <div key={i} className="space-y-2">
                    <div className="flex justify-between text-xs font-bold uppercase tracking-tighter">
                      <span>{stat.label}</span>
                      <span className="text-primary">{stat.val} cases</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full">
                      <div 
                        className="h-full bg-primary rounded-full transition-all duration-1000" 
                        style={{ width: `${queue.length > 0 ? (stat.val / queue.length) * 100 : 0}%` }} 
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
