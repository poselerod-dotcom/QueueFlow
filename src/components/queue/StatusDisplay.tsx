
"use client"

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Users, ArrowRight, Bell, Sparkles, User, MapPin, MonitorCheck, Info, CheckCircle2, Home } from "lucide-react";
import { useQueue } from '@/lib/queue-context';
import { Progress } from "@/components/ui/progress";
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import Link from 'next/link';

export const StatusDisplay: React.FC<{ customerId: string }> = ({ customerId }) => {
  const { queue, staff, getQueuePosition, currentCalling, acknowledgeCall } = useQueue();
  const [mounted, setMounted] = useState(false);
  const { toast } = useToast();
  const [hasNotifiedCall, setHasNotifiedCall] = useState(false);
  const [hasNotifiedNext, setHasNotifiedNext] = useState(false);
  
  const customer = queue.find(q => q.id === customerId);
  const position = getQueuePosition(customerId);
  const desks = ['01', '02', '03'];

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (customer?.status === 'calling' && !hasNotifiedCall) {
      setHasNotifiedCall(true);
      toast({
        title: "🔔 IT'S YOUR TURN!",
        description: `Please proceed to Counter ${customer.assignedCounter}. Officer ${customer.assignedStaff} is waiting.`,
        duration: 10000,
      });
      if ('vibrate' in navigator) navigator.vibrate([200, 100, 200, 100, 200]);
    }

    if (position === 1 && !hasNotifiedNext && customer?.status === 'waiting') {
      setHasNotifiedNext(true);
      toast({
        title: "🚀 You're Next!",
        description: "Please approach the service desks. You'll be called momentarily.",
      });
    }
  }, [customer?.status, hasNotifiedCall, customer?.assignedCounter, customer?.assignedStaff, toast, position, hasNotifiedNext]);

  if (!mounted || !customer) return null;

  const isCalling = customer.status === 'calling';
  const isServed = customer.status === 'served';
  const isSkipped = customer.status === 'skipped';
  const isAcknowledged = customer.acknowledged;
  const estTime = position > 0 ? position * 5 : 0;

  return (
    <div className="space-y-6 w-full max-w-md mx-auto">
      {isCalling && (
        <div className="bg-primary text-white p-4 rounded-2xl flex items-center justify-between shadow-2xl animate-pulse border-4 border-white">
          <div className="flex items-center gap-3">
            <Bell className="animate-bounce" />
            <span className="font-bold">Now Serving Your Ticket!</span>
          </div>
          <Sparkles size={20} />
        </div>
      )}

      {position === 1 && (
        <div className="bg-orange-500 text-white p-3 rounded-xl flex items-center gap-3 shadow-lg animate-in fade-in slide-in-from-top-2">
          <MapPin size={20} className="shrink-0" />
          <p className="text-sm font-bold">You are next in line. Please move towards the desks.</p>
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
          {customer.preferredCounter && !isCalling && (
            <div className="mt-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Targeting Counter {customer.preferredCounter}
            </div>
          )}
        </CardHeader>
        <CardContent className="pt-8 space-y-6">
          {isCalling ? (
            <div className="space-y-4">
              <div className="bg-accent/10 border-2 border-accent border-dashed rounded-2xl p-8 text-center relative overflow-hidden">
                <p className="text-xs font-bold uppercase tracking-widest text-accent mb-2">Proceed To</p>
                <h3 className="text-5xl font-headline font-black text-accent-foreground">COUNTER {customer.assignedCounter}</h3>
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
                  <p className="text-3xl font-headline font-bold text-primary">{estTime}m</p>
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
                    const isStaffOnline = staff.some(s => s.counter === deskId && s.status === 'online');
                    const activeClient = queue.find(q => q.status === 'calling' && q.assignedCounter === deskId);
                    const waitingCount = queue.filter(q => q.status === 'waiting' && q.preferredCounter === deskId).length;
                    
                    // "Almost Finish" logic: If transaction started > 3 minutes ago
                    const isAlmostFinish = activeClient?.calledAt && (new Date().getTime() - activeClient.calledAt.getTime() > 180000);
                    const isBusy = !!activeClient;
                    const isAssignedToMe = customer.assignedCounter === deskId && isCalling;
                    
                    return (
                      <div
                        key={deskId}
                        className={cn(
                          "flex flex-col items-center justify-center p-3 rounded-xl border transition-all",
                          isAssignedToMe 
                            ? "bg-accent text-accent-foreground border-accent shadow-lg shadow-accent/20" 
                            : !isStaffOnline
                              ? "bg-slate-50 border-slate-100 opacity-40"
                              : isAlmostFinish 
                                ? "bg-blue-50 border-blue-200"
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
                              !isStaffOnline ? "bg-slate-300" : isAlmostFinish ? "bg-blue-500 animate-pulse" : isBusy ? "bg-orange-500" : "bg-green-500"
                            )} />
                            <span className={cn("text-[8px] font-bold uppercase", isAssignedToMe ? "text-white" : !isStaffOnline ? "text-slate-400" : isAlmostFinish ? "text-blue-600" : isBusy ? "text-orange-600" : "text-green-600")}>
                              {!isStaffOnline ? 'Off' : isAlmostFinish ? 'Soon' : isBusy ? 'Busy' : 'Free'}
                            </span>
                          </div>
                          <div className={cn("text-[8px] font-black opacity-60", isAssignedToMe ? "text-white" : "text-slate-400")}>
                            {waitingCount} wait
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
                <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Now Serving</p>
                <span className="font-bold text-slate-800">Ticket #{currentCalling.number.toString().padStart(3, '0')}</span>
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
          Live Tracking Enabled
        </div>
      )}
    </div>
  );
};
