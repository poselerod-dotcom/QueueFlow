
"use client"

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useQueue, ServiceType } from '@/lib/queue-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, QrCode, ArrowLeft, Accessibility, Building2, User, MessageSquare, MonitorCheck } from "lucide-react";
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function JoinPage() {
  const [name, setName] = useState('');
  const [situation, setSituation] = useState('');
  const [serviceType, setServiceType] = useState<ServiceType>('General');
  const [preferredCounter, setPreferredCounter] = useState<string>('');
  const { addToQueue, staff, queue } = useQueue();
  const router = useRouter();

  // Unique active staff by counter to prevent duplicates in UI
  const uniqueActiveStaff = useMemo(() => {
    const activeMap = new Map();
    staff.filter(s => s.status === 'online').forEach(s => {
      activeMap.set(s.counter, s);
    });
    return Array.from(activeMap.values()).sort((a, b) => parseInt(a.counter) - parseInt(b.counter));
  }, [staff, queue]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const customer = addToQueue(name, serviceType, situation, preferredCounter);
    router.push(`/status/${customer.id}`);
  };

  const services: { id: ServiceType, label: string, icon: any, desc: string }[] = [
    { id: 'General', label: 'General', icon: User, desc: 'Standard banking' },
    { id: 'Corporate', label: 'Corporate', icon: Building2, desc: 'Business accounts' },
    { id: 'Priority', label: 'Priority', icon: Accessibility, desc: 'Assisted service' },
  ];

  return (
    <div className="min-h-screen bg-[#E6F0F8] flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-primary hover:underline mb-2">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Home
        </Link>
        <Card className="border-none shadow-2xl rounded-2xl overflow-hidden">
          <div className="h-2 bg-primary w-full" />
          <CardHeader className="text-center bg-white pb-6">
            <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <QrCode size={32} />
            </div>
            <CardTitle className="text-3xl font-headline font-bold text-slate-900">Join the Queue</CardTitle>
            <CardDescription className="text-lg">Bank of City - Main Branch</CardDescription>
          </CardHeader>
          <CardContent className="bg-white">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-slate-700 font-bold">Your Full Name</Label>
                <Input 
                  id="name" 
                  placeholder="Enter your name to join" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-12 border-primary/20 focus-visible:ring-primary rounded-xl"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label className="text-slate-700 font-bold">Select Service</Label>
                <div className="grid grid-cols-1 gap-2">
                  {services.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setServiceType(s.id)}
                      className={cn(
                        "flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left group",
                        serviceType === s.id 
                          ? "border-primary bg-primary/5 shadow-inner" 
                          : "border-slate-100 hover:border-primary/20 bg-slate-50/50"
                      )}
                    >
                      <div className={cn(
                        "w-10 h-10 rounded-lg flex items-center justify-center transition-colors",
                        serviceType === s.id ? "bg-primary text-white" : "bg-white text-slate-400 group-hover:text-primary"
                      )}>
                        <s.icon size={20} />
                      </div>
                      <div>
                        <p className={cn("font-bold text-sm", serviceType === s.id ? "text-primary" : "text-slate-700")}>{s.label}</p>
                        <p className="text-xs text-slate-500">{s.desc}</p>
                      </div>
                      {serviceType === s.id && <CheckCircle2 className="ml-auto text-primary w-5 h-5" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-slate-700 font-bold flex items-center justify-between">
                  Target a Counter (Optional)
                  <Badge variant="outline" className="text-[10px] text-green-600 border-green-200">
                    <MonitorCheck size={10} className="mr-1" /> {uniqueActiveStaff.length} Online
                  </Badge>
                </Label>
                <ScrollArea className="w-full whitespace-nowrap pb-2">
                  <div className="flex gap-2">
                    {uniqueActiveStaff.length === 0 ? (
                      <p className="text-xs text-muted-foreground italic p-2">No counters currently active.</p>
                    ) : (
                      uniqueActiveStaff.map((s) => {
                        const isBusy = queue.some(q => q.status === 'calling' && q.assignedCounter === s.counter);
                        const isSelected = preferredCounter === s.counter;
                        return (
                          <button
                            key={s.counter}
                            type="button"
                            onClick={() => setPreferredCounter(preferredCounter === s.counter ? '' : s.counter)}
                            className={cn(
                              "flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all min-w-[100px] relative",
                              isSelected 
                                ? "border-primary bg-primary text-white shadow-lg" 
                                : isBusy 
                                  ? "border-orange-100 bg-orange-50/50 hover:border-orange-200"
                                  : "border-slate-100 bg-white hover:border-primary/30"
                            )}
                          >
                            <span className={cn("text-[8px] font-black uppercase tracking-tighter opacity-70", isSelected ? "text-white" : "text-slate-500")}>Counter Desk</span>
                            <span className="text-2xl font-headline font-black leading-none my-1">{s.counter}</span>
                            <div className="flex items-center gap-1.5 mt-1">
                              <div className={cn("w-1.5 h-1.5 rounded-full", isBusy ? "bg-orange-500" : "bg-green-500")} />
                              <span className={cn("text-[9px] font-bold uppercase", isSelected ? "text-white/80" : isBusy ? "text-orange-600" : "text-green-600")}>
                                {isBusy ? 'Busy' : 'Free'}
                              </span>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </ScrollArea>
                <p className="text-[10px] text-slate-400 italic">Selecting a desk locks your ticket to that specific officer.</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="situation" className="text-slate-700 font-bold">Reason for Visit (Optional)</Label>
                <div className="relative">
                  <Textarea 
                    id="situation" 
                    placeholder="e.g. Lost debit card, loan inquiry" 
                    value={situation}
                    onChange={(e) => setSituation(e.target.value)}
                    className="min-h-[80px] border-primary/20 focus-visible:ring-primary rounded-xl pt-10"
                  />
                  <MessageSquare className="absolute top-3 left-3 text-primary/40 w-5 h-5" />
                </div>
              </div>

              <Button type="submit" size="lg" className="w-full h-14 rounded-xl font-bold text-lg shadow-lg shadow-primary/20">
                Join Queue <CheckCircle2 className="ml-2 w-5 h-5" />
              </Button>
            </form>
          </CardContent>
          <CardFooter className="bg-slate-50 flex flex-col gap-4 text-center py-6">
            <p className="text-sm text-slate-500">
              Need assistance? Use the AI Chat bubble below to join automatically.
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
