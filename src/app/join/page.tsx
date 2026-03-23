
"use client"

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useQueue, ServiceType, QueueItem } from '@/lib/queue-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, QrCode, ArrowLeft, Accessibility, Building2, User, MessageSquare, MonitorCheck, Users, Info } from "lucide-react";
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export default function JoinPage() {
  const [name, setName] = useState('');
  const [situation, setSituation] = useState('');
  const [serviceType, setServiceType] = useState<ServiceType>('General');
  const [preferredCounter, setPreferredCounter] = useState<string>('');
  const { addToQueue, staff, queue } = useQueue();
  const router = useRouter();

  const desks = ['01', '02', '03'];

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
                <div className="flex items-center justify-between">
                  <Label className="text-slate-700 font-bold">Select Service Desk</Label>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info size={14} className="text-slate-400 cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-[200px] text-[10px]">
                        Choose a specific desk or leave unselected for the first available officer.
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                
                <div className="grid grid-cols-1 gap-2">
                  {desks.map((deskId) => {
                    const isStaffOnline = staff.some(s => s.counter === deskId && s.status === 'online');
                    const activeClient = queue.find(q => q.status === 'calling' && q.assignedCounter === deskId);
                    const waitingCount = queue.filter(q => q.status === 'waiting' && q.preferredCounter === deskId).length;
                    
                    // "Almost Finish" logic: If transaction started > 3 minutes ago
                    const isAlmostFinish = activeClient?.calledAt && (new Date().getTime() - activeClient.calledAt.getTime() > 180000);
                    const isBusy = !!activeClient;
                    const isSelected = preferredCounter === deskId;

                    return (
                      <button
                        key={deskId}
                        type="button"
                        onClick={() => setPreferredCounter(preferredCounter === deskId ? '' : deskId)}
                        className={cn(
                          "flex items-center justify-between p-4 rounded-xl border-2 transition-all group relative overflow-hidden",
                          isSelected 
                            ? "border-primary bg-primary text-white shadow-xl ring-2 ring-primary/20" 
                            : !isStaffOnline
                              ? "border-slate-100 bg-slate-50 opacity-60 cursor-not-allowed"
                              : "border-slate-100 bg-white hover:border-primary/30"
                        )}
                        disabled={!isStaffOnline}
                      >
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "w-12 h-12 rounded-full flex flex-col items-center justify-center border-2",
                            isSelected ? "bg-white text-primary border-white" : "bg-slate-50 text-slate-400 border-slate-100"
                          )}>
                            <span className="text-[8px] font-black uppercase leading-none">Desk</span>
                            <span className="text-xl font-headline font-black leading-none">{deskId}</span>
                          </div>
                          
                          <div className="text-left">
                            <div className="flex items-center gap-2">
                              <p className={cn("font-bold text-sm", isSelected ? "text-white" : "text-slate-900")}>
                                {!isStaffOnline ? 'Desk Offline' : `Counter ${deskId}`}
                              </p>
                              {isStaffOnline && (
                                <div className={cn(
                                  "w-2 h-2 rounded-full",
                                  isAlmostFinish ? "bg-blue-400 animate-pulse" : isBusy ? "bg-orange-500" : "bg-green-500"
                                )} />
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className={cn(
                                "text-[9px] px-1.5 py-0 border-none",
                                isSelected ? "bg-white/20 text-white" : isAlmostFinish ? "bg-blue-100 text-blue-700" : isBusy ? "bg-orange-100 text-orange-700" : "bg-green-100 text-green-700"
                              )}>
                                {!isStaffOnline ? 'UNAVAILABLE' : isAlmostFinish ? 'FINISHING SOON' : isBusy ? 'ON TRANSACTION' : 'FREE'}
                              </Badge>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1">
                          <div className={cn("flex items-center gap-1.5 px-2 py-1 rounded-lg", isSelected ? "bg-white/20" : "bg-slate-100")}>
                            <Users size={12} className={isSelected ? "text-white" : "text-primary"} />
                            <span className={cn("text-xs font-black", isSelected ? "text-white" : "text-slate-700")}>{waitingCount} in line</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[10px] text-slate-400 italic text-center mt-2">Selecting a desk locks your ticket to that specific officer.</p>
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
