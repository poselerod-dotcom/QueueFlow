
"use client"

import React, { useEffect, useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Users, ArrowRight, Bell, Sparkles, User, MapPin, MonitorCheck, CheckCircle2, Home, Volume2, Coffee, Timer, AlertTriangle, Utensils } from "lucide-react";
import { useQueue } from '@/lib/queue-context';
import { Progress } from "@/components/ui/progress";
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import Link from 'next/link';

const CALL_TIMEOUT_SECONDS = 180; // 3 Minutes

export const StatusDisplay: React.FC<{ customerId: string }> = ({ customerId }) => {
  const { queue, staff, getQueuePosition, currentCalling, acknowledgeCall, avgServiceTime, isAllStaffOnBreak } = useQueue();
  const [mounted, setMounted] = useState(false);
  const { toast } = useToast();
  const [hasNotifiedCall, setHasNotifiedCall] = useState(false);
  const [hasNotifiedNext, setHasNotifiedNext] = useState(false);
  const [now, setNow] = useState(new Date());
  
  const customer = queue.find(q => q.id === customerId);
  const position = getQueuePosition(customerId);
  const desks = ['1', '2', '3'];

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const speakAnnouncement = useCallback((ticket: number, counter: string) => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      const msg = new SpeechSynthesisUtterance();
      msg.text = `Ticket number ${ticket}, please proceed to Counter ${counter}.`;
      msg.rate = 0.9;
      msg.pitch = 1.1;
      window.speechSynthesis.speak(msg);
    }
  }, []);

  useEffect(() => {
    if (customer?.status === 'calling' && !hasNotifiedCall) {
      setHasNotifiedCall(true);
      
      toast({
        title: "🔔 IT'S YOUR TURN!",
        description: `Please proceed to Counter ${customer.assignedCounter}. Officer ${customer.assignedStaff} is waiting.`,
        duration: 10000,
      });

      speakAnnouncement(customer.number, customer.assignedCounter || "?");

      if ('vibrate' in navigator) navigator.vibrate([200, 100, 200, 100, 200]);
    }

    if (position === 1 && !hasNotifiedNext && customer?.status === 'waiting') {
      setHasNotifiedNext(true);
      toast({
        title: "🚀 You're Next!",
        description: "Please approach the service desks. You'll be called momentarily.",
      });
    }
  }, [customer?.status, hasNotifiedCall, customer?.assignedCounter, customer?.assignedStaff, customer?.number, toast, position, hasNotifiedNext, speakAnnouncement]);

  if (!mounted || !customer) return null;

  const isCalling = customer.status === 'calling';
  const isServed = customer.status === 'served';
  const isSkipped = customer.status === 'skipped';
  const isAcknowledged = customer.acknowledged;
  
  const breakPenalty = isAllStaffOnBreak ? 15 : 0;
  const estTime = position > 0 ? (position * avgServiceTime) + breakPenalty : 0;

  const elapsed = isCalling && customer.calledAt ? Math.floor((now.getTime() - customer.calledAt.getTime()) / 1000) : 0;
  // Dynamic timer "shutdown" to 60 seconds if acknowledged
  const initialTimeLimit = isAcknowledged ? 60 : CALL_TIMEOUT_SECONDS;
  const remaining = Math.max(0, initialTimeLimit - elapsed);
  const isTimeout = remaining === 0;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6 w-full max-w-md mx-auto">
      {isCalling && (
        <div className={cn(
          "p-4 rounded-2xl flex items-center justify-between shadow-2xl border-4 border-white transition-colors duration-500",
          isTimeout ? "bg-destructive text-white" : "bg-primary text-white animate-pulse"
        )}>
          <div className="flex items-center gap-3">
            {isTimeout ? <AlertTriangle className="animate-bounce" /> : <Bell className="animate-bounce" />}
            <span className="font-bold">{isTimeout ? "Call Timeout - Please Hurry!" : "Now Serving Your Ticket!"}</span>
          </div>
          <div className="flex flex-col items-end">
             <span className="text-[10px] font-black uppercase opacity-70">Remaining</span>
             <span className="text-xl font-headline font-black">{formatTime(remaining)}</span>
          </div>
        </div>
      )}

      {position === 1 && (
        <div className="bg-orange-500 text-white p-3 rounded-xl flex items-center gap-3 shadow-lg animate-in fade-in slide-in-from-top-2">
          <MapPin size={20} className="shrink-0" />
          <p className="text-sm font-bold">You are next in line. Please move towards the desks.</p>
        </div>
      )}

      {isAllStaffOnBreak && !isCalling && !isServed && !isSkipped && (
        <div className="bg-white border-2 border-orange-200 p-4 rounded-2xl shadow-xl flex items-start gap-3">
          <div className="bg-orange-500 text-white p-2 rounded-xl">
            <Utensils size={18} />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-black text-slate-900 uppercase">Staff on Break</p>
            <p className="text-xs text-slate-500 font-medium">Estimated wait includes a 15-minute break penalty.</p>
          </div>
        </div>
      )}

      <Card className={`border-2 shadow-xl overflow-hidden transition-all duration-500 ${isCalling ? 'border-accent scale-105 shadow-accent/20' : 'border-primary/20'}`}>
        <div className={`h-2 w-full ${isCalling ? 'bg-accent animate-pulse' : 'bg-primary'}`} />
        <CardHeader className={`text-center pb-8 ${isCalling ? 'bg-accent/5' : 'bg-primary/5'}`}>
          <CardTitle className={`text-5xl font-headline font-bold mb-2 ${isCalling ? 'text-accent' : 'text-primary'}`}>
            #{customer.number.toString().padStart(3, '0')}
          </CardTitle>
          <CardDescription className="text-lg font-medium text-slate-900">
            {customer.name}
          </CardDescription>
          <div className="mt-4">
            <Badge 
              variant={isCalling ? "default" : isServed ? "secondary" : "outline"} 
              className={`px-4 py-1.5 text-sm uppercase tracking-wider border-none font-black ${
                isCalling ? "bg-accent text-accent-foreground" : 
                isServed ? "bg-green-100 text-green-700" : 
                isSkipped ? "bg-red-100 text-red-700" :
                "bg-slate-100 text-slate-500"
              }`}
            >
              {isCalling ? "Active Call" : 
               isServed ? "Service Complete" : 
               isSkipped ? "Missed Call" :
               `Waiting - Position ${position}`}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-8 space-y-6">
          {isCalling ? (
            <div className="space-y-4">
              <div className="bg-accent/10 border-2 border-accent border-dashed rounded-2xl p-8 text-center relative overflow-hidden">
                <p className="text-xs font-bold uppercase tracking-widest text-accent mb-2">Proceed To</p>
                <h3 className="text-5xl font-headline font-black text-accent-foreground">COUNTER {customer.assignedCounter}</h3>
                
                <div className="mt-4 flex flex-col items-center gap-1">
                   <div className={cn(
                     "flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold",
                     isTimeout ? "bg-destructive text-white" : "bg-accent/20 text-accent"
                   )}>
                     <Timer size={14} /> {isTimeout ? "TIMER EXPIRED" : `Please arrive within ${formatTime(remaining)}`}
                   </div>
                   {isTimeout && <p className="text-[10px] text-destructive font-bold mt-1">Ticket may be skipped shortly</p>}
                </div>

                <div className="mt-6 flex items-center justify-center gap-2 text-slate-600">
                  <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                    <User size={16} />
                  </div>
                  <span className="font-bold">Officer {customer.assignedStaff}</span>
                </div>
              </div>
              
              {!isAcknowledged ? (
                <Button 
                  onClick={() => acknowledgeCall(customerId)}
                  className="w-full h-14 bg-accent hover:bg-accent/90 text-accent-foreground font-black text-lg rounded-xl shadow-lg"
                >
                  I'm Coming! <CheckCircle2 className="ml-2" />
                </Button>
              ) : (
                <div className="bg-green-500/10 text-green-600 p-4 rounded-xl text-center font-bold flex items-center justify-center gap-2 border border-green-200">
                  <CheckCircle2 size={18} /> Staff notified that you are on your way.
                </div>
              )}
            </div>
          ) : isServed ? (
            <div className="space-y-6">
              <div className="bg-green-50 border border-green-200 rounded-2xl p-8 text-center">
                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 size={32} />
                </div>
                <CardTitle className="text-green-800 font-headline mb-2">Visit Complete</CardTitle>
                <p className="text-green-600 text-sm font-medium">Thank you for choosing Bank of City.</p>
              </div>
              <Button asChild variant="outline" className="w-full h-14 rounded-xl font-bold border-slate-200 hover:bg-slate-50">
                <Link href="/">
                  <Home className="mr-2 w-5 h-5" /> Done
                </Link>
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-secondary/30 p-4 rounded-xl text-center border border-slate-100">
                  <Users className="w-5 h-5 text-primary mx-auto mb-2" />
                  <p className="text-[10px] text-muted-foreground uppercase font-black tracking-tighter">People Ahead</p>
                  <p className="text-3xl font-headline font-bold text-primary">{position - 1}</p>
                </div>
                <div className="bg-secondary/30 p-4 rounded-xl text-center border border-slate-100">
                  <Clock className="w-5 h-5 text-primary mx-auto mb-2" />
                  <p className="text-[10px] text-muted-foreground uppercase font-black tracking-tighter">Est. Wait</p>
                  <div className="flex flex-col items-center">
                    <p className="text-3xl font-headline font-bold text-primary">{estTime}m</p>
                    {isAllStaffOnBreak && <p className="text-[8px] font-bold text-orange-600 uppercase tracking-tighter mt-1">+15m Break</p>}
                    {!isAllStaffOnBreak && <p className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter mt-1">Smart Estimate</p>}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                    <MonitorCheck size={14} /> Live Branch Activity
                  </h4>
                  <Badge variant="outline" className="text-[8px] opacity-70">LIVE UPDATES</Badge>
                </div>
                
                <div className="grid grid-cols-3 gap-2">
                  {desks.map((deskId) => {
                    const officer = staff.find(s => s.counter === deskId && s.status !== 'offline');
                    const activeClient = queue.find(q => 
                      q.status === 'calling' && 
                      q.assignedCounter === deskId && 
                      officer && q.assignedStaff === officer.name
                    );
                    
                    const isStaffOnline = !!officer && officer.status === 'online';
                    const isStaffOnBreak = !!officer && (officer.status === 'break' || officer.status === 'lunch');
                    const isBusy = !!activeClient;
                    const isAssignedToMe = customer.assignedCounter === deskId && isCalling;
                    
                    return (
                      <div
                        key={deskId}
                        className={cn(
                          "flex flex-col items-center justify-center p-3 rounded-xl border transition-all",
                          isAssignedToMe 
                            ? "bg-accent text-accent-foreground border-accent shadow-lg shadow-accent/20" 
                            : !officer
                              ? "bg-slate-50 border-slate-100 opacity-40"
                              : isStaffOnBreak
                                ? (officer.status === 'lunch' ? "bg-indigo-50 border-indigo-100" : "bg-slate-200 border-slate-300")
                                : isBusy 
                                  ? "bg-orange-50 border-orange-100" 
                                  : "bg-white border-slate-100 shadow-sm"
                        )}
                      >
                        <span className={cn("text-[8px] font-black uppercase opacity-70", isAssignedToMe ? "text-white" : "text-slate-500")}>Desk</span>
                        <span className="text-xl font-headline font-black leading-none my-1">{deskId}</span>
                        <div className="flex flex-col items-center gap-1 mt-1">
                          <div className="flex items-center gap-1">
                            <div className={cn(
                              "w-1.5 h-1.5 rounded-full",
                              !officer ? "bg-slate-300" : isStaffOnBreak ? (officer.status === 'lunch' ? "bg-indigo-500" : "bg-slate-500") : isBusy ? "bg-orange-500" : "bg-green-500"
                            )} />
                            <span className={cn("text-[7px] font-black uppercase", isAssignedToMe ? "text-white" : !officer ? "text-slate-400" : isStaffOnBreak ? (officer.status === 'lunch' ? "text-indigo-600" : "text-slate-600") : isBusy ? "text-orange-600" : "text-green-600")}>
                              {!officer ? 'OFF' : isStaffOnBreak ? officer.status.toUpperCase() : isBusy ? 'BUSY' : 'FREE'}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold uppercase tracking-tight">
                  <span className="text-muted-foreground">Queue Progress</span>
                  <span className="text-primary">{Math.max(0, Math.min(100, Math.round((1 - (position / Math.max(1, queue.length))) * 100)))}%</span>
                </div>
                <Progress value={Math.max(0, Math.min(100, Math.round((1 - (position / Math.max(1, queue.length))) * 100)))} className="h-2.5 bg-slate-100" />
              </div>
            </>
          )}

          {currentCalling && !isCalling && !isServed && !isSkipped && (
            <div className="flex items-center gap-3 p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm">
              <div className="bg-primary text-white p-2 rounded-xl shadow-md">
                <ArrowRight className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Current Action</p>
                <span className="font-bold text-slate-800">Serving #{currentCalling.number.toString().padStart(3, '0')}</span>
                <span className="mx-2 text-slate-300">|</span>
                <span className="text-xs font-medium text-slate-500">Counter {currentCalling.assignedCounter}</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      
      {!isCalling && !isServed && !isSkipped && (
        <div className="bg-white/50 border border-dashed border-primary/30 p-4 rounded-xl text-center text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center justify-center gap-2">
          <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
          Live Branch Sync Active
        </div>
      )}
    </div>
  );
};
