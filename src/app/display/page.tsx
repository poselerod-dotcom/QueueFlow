
"use client"

import React, { useEffect, useState, useCallback } from 'react';
import { useQueue, QueueItem } from '@/lib/queue-context';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  Volume2, 
  Monitor, 
  ArrowRight, 
  Clock, 
  TrendingUp, 
  RefreshCcw,
  Maximize2
} from "lucide-react";
import { cn } from '@/lib/utils';

export default function TVDisplayPage() {
  const { queue, staff, trafficLevel, isBranchOpen, avgServiceTime } = useQueue();
  const [mounted, setMounted] = useState(false);
  const [lastCalledId, setLastCalledId] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fix: Only show "Now Serving" for tickets where the assigned officer is currently Online
  const nowServing = queue.filter(q => 
    q.status === 'calling' && 
    staff.some(s => s.name === q.assignedStaff && s.counter === q.assignedCounter && s.status === 'online')
  );
  
  const waiting = queue.filter(q => q.status === 'waiting').slice(0, 6);

  const speakAnnouncement = useCallback((ticket: number, counter: string) => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      const msg = new SpeechSynthesisUtterance();
      msg.text = `Ticket number ${ticket}, please proceed to Counter ${counter}.`;
      msg.rate = 0.85;
      msg.pitch = 1.0;
      window.speechSynthesis.speak(msg);
    }
  }, []);

  useEffect(() => {
    if (nowServing.length > 0) {
      const mostRecent = nowServing[nowServing.length - 1];
      if (mostRecent.id !== lastCalledId) {
        setLastCalledId(mostRecent.id);
        speakAnnouncement(mostRecent.number, mostRecent.assignedCounter || "?");
      }
    }
  }, [nowServing, lastCalledId, speakAnnouncement]);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-slate-900 text-white overflow-hidden flex flex-col p-8">
      {/* Header */}
      <header className="flex justify-between items-center mb-12 border-b border-white/10 pb-8">
        <div className="flex items-center gap-4">
          <div className="bg-primary p-3 rounded-2xl shadow-xl shadow-primary/20">
            <RefreshCcw size={40} className="text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-headline font-black tracking-tighter">Bank of City</h1>
            <p className="text-sm font-bold text-primary uppercase tracking-[0.3em]">Smart Queue System</p>
          </div>
        </div>
        
        <div className="flex items-center gap-12">
          <div className="text-right">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Branch Status</p>
            <div className="flex items-center gap-2 justify-end">
              <span className={cn("w-3 h-3 rounded-full animate-pulse", isBranchOpen ? "bg-green-500" : "bg-red-500")} />
              <span className="text-2xl font-headline font-bold">{isBranchOpen ? 'OPERATIONAL' : 'OFFLINE'}</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Current Time</p>
            <span className="text-2xl font-headline font-bold">
              {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <div className="grid grid-cols-12 gap-12 flex-1">
        
        {/* Now Serving (Left) */}
        <div className="col-span-8 space-y-8">
          <div className="flex items-center gap-3 mb-4">
            <Volume2 className="text-primary animate-pulse" size={32} />
            <h2 className="text-2xl font-headline font-black uppercase tracking-widest text-slate-400">Now Serving</h2>
          </div>
          
          <div className="grid grid-cols-2 gap-8">
            {nowServing.length === 0 ? (
              <Card className="col-span-2 bg-slate-800/50 border-white/5 border-dashed border-4 p-24 flex items-center justify-center">
                <div className="text-center space-y-4 opacity-30">
                  <Users size={80} className="mx-auto" />
                  <p className="text-2xl font-headline font-bold">Waiting for next client...</p>
                </div>
              </Card>
            ) : (
              nowServing.map((item) => (
                <Card key={item.id} className="bg-primary text-white border-none shadow-[0_0_80px_rgba(59,130,246,0.3)] overflow-hidden animate-in zoom-in-95 duration-500">
                  <div className="p-12 text-center relative">
                    <div className="absolute top-6 left-6 flex items-center gap-2 bg-white/10 px-4 py-1.5 rounded-full border border-white/20">
                      <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
                      <span className="text-xs font-black uppercase tracking-widest">Live Call</span>
                    </div>
                    
                    <p className="text-2xl font-bold uppercase tracking-widest mb-4 opacity-80">Ticket Number</p>
                    <h3 className="text-[12rem] font-headline font-black leading-none mb-8">
                      {item.number.toString().padStart(3, '0')}
                    </h3>
                    
                    <div className="h-px bg-white/20 w-full mb-8" />
                    
                    <div className="flex flex-col items-center">
                      <p className="text-3xl font-bold uppercase tracking-[0.2em] mb-2 opacity-80">Proceed to</p>
                      <h4 className="text-7xl font-headline font-black">COUNTER {item.assignedCounter}</h4>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>

        {/* Queue List (Right) */}
        <div className="col-span-4 flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <TrendingUp className="text-accent" size={32} />
              <h2 className="text-2xl font-headline font-black uppercase tracking-widest text-slate-400">Up Next</h2>
            </div>
            <Badge className="bg-slate-800 text-slate-400 border-white/10 px-4 py-1 text-lg font-black">
              {queue.filter(q => q.status === 'waiting').length} WAITING
            </Badge>
          </div>

          <div className="flex-1 space-y-4">
            {waiting.length === 0 ? (
              <div className="h-full border-2 border-dashed border-white/10 rounded-3xl flex items-center justify-center p-12 opacity-20">
                <p className="text-xl font-headline font-bold text-center">No one is currently in line.</p>
              </div>
            ) : (
              waiting.map((item, i) => (
                <div 
                  key={item.id} 
                  className={cn(
                    "p-8 rounded-3xl flex items-center justify-between border-2 transition-all duration-500",
                    i === 0 ? "bg-white/10 border-primary shadow-lg scale-105" : "bg-slate-800/50 border-white/5"
                  )}
                >
                  <div className="flex items-center gap-6">
                    <span className={cn(
                      "text-5xl font-headline font-black",
                      i === 0 ? "text-primary" : "text-white"
                    )}>
                      #{item.number.toString().padStart(3, '0')}
                    </span>
                    <div className="h-10 w-px bg-white/10" />
                    <div>
                      <p className="text-2xl font-bold text-slate-300">{item.name}</p>
                      <p className="text-xs font-black uppercase tracking-widest text-slate-500">{item.serviceType} Service</p>
                    </div>
                  </div>
                  {i === 0 && (
                    <div className="flex flex-col items-end">
                      <span className="text-[10px] font-black text-primary uppercase tracking-widest mb-1">Coming Next</span>
                      <ArrowRight className="text-primary" size={24} />
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <footer className="mt-12 bg-slate-800/30 p-8 rounded-3xl border border-white/5">
            <div className="flex items-center justify-between text-center">
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Average Wait</p>
                <p className="text-3xl font-headline font-black text-primary">~{avgServiceTime} MINS</p>
              </div>
              <div className="h-10 w-px bg-white/10" />
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Traffic Density</p>
                <p className={cn(
                  "text-3xl font-headline font-black uppercase",
                  trafficLevel === 'Quiet' ? 'text-green-500' : 'text-orange-500'
                )}>{trafficLevel}</p>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
