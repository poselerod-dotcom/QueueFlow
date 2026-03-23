
"use client"

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQueue, ServiceType } from '@/lib/queue-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, QrCode, ArrowLeft, Accessibility, Building2, User, MessageSquare, Users, Info, Coffee, AlertCircle, Utensils } from "lucide-react";
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export default function JoinPage() {
  const [name, setName] = useState('');
  const [situation, setSituation] = useState('');
  const [serviceType, setServiceType] = useState<ServiceType>('General');
  const [preferredCounter, setPreferredCounter] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addToQueue, staff, queue, isBranchOpen, isAllStaffOnBreak } = useQueue();
  const router = useRouter();

  const desks = ['1', '2', '3'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || isSubmitting) return;
    
    setIsSubmitting(true);
    try {
      const customer = await addToQueue(name, serviceType, situation, preferredCounter);
      if (customer && customer.id) {
        router.push(`/status/${customer.id}`);
      }
    } catch (error) {
      console.error("Error joining queue:", error);
      setIsSubmitting(false);
    }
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
            {!isBranchOpen ? (
              <div className="py-12 px-6 text-center space-y-6">
                <div className="w-20 h-20 bg-destructive/10 text-destructive rounded-full flex items-center justify-center mx-auto">
                  <AlertCircle size={40} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-headline font-black text-slate-900">Branch Offline</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">
                    No service desks are currently available. Please visit us during our standard business hours (9 AM - 5 PM).
                  </p>
                </div>
                <Button asChild variant="outline" className="w-full h-12 rounded-xl">
                  <Link href="/">Return to Homepage</Link>
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {isAllStaffOnBreak && (
                  <div className="bg-orange-50 border border-orange-200 p-4 rounded-xl flex items-start gap-3">
                    <Coffee className="text-orange-600 shrink-0" size={20} />
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-orange-900 uppercase tracking-tighter">Staff Break in Progress</p>
                      <p className="text-[10px] text-orange-700 leading-tight">
                        You can still join! Please note that estimated wait times are currently increased by 15 minutes due to staff lunch/breaks.
                      </p>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="name" className="text-slate-700 font-bold">Your Full Name</Label>
                  <Input 
                    id="name" 
                    placeholder="Enter your name to join" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-12 border-primary/20 focus-visible:ring-primary rounded-xl"
                    required
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-slate-700 font-bold">Select Service</Label>
                  <div className="grid grid-cols-1 gap-2">
                    {services.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        disabled={isSubmitting}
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
                      const officer = staff.find(s => s.counter === deskId && s.status !== 'offline');
                      const activeClient = queue.find(q => 
                        q.status === 'calling' && 
                        q.assignedCounter === deskId && 
                        officer && q.assignedStaff === officer.name
                      );
                      const waitingCount = queue.filter(q => q.status === 'waiting' && q.preferredCounter === deskId).length;
                      
                      const isStaffOnline = !!officer && officer.status === 'online';
                      const isStaffOnBreak = !!officer && (officer.status === 'break' || officer.status === 'lunch');
                      const isBusy = !!activeClient;
                      const isSelected = preferredCounter === deskId;

                      return (
                        <button
                          key={deskId}
                          type="button"
                          onClick={() => !isStaffOnBreak && setPreferredCounter(preferredCounter === deskId ? '' : deskId)}
                          className={cn(
                            "flex items-center justify-between p-4 rounded-xl border-2 transition-all group relative overflow-hidden",
                            isSelected 
                              ? "border-primary bg-primary text-white shadow-xl ring-2 ring-primary/20" 
                              : isStaffOnBreak
                                ? "border-slate-200 bg-slate-100 cursor-not-allowed"
                                : !officer
                                  ? "border-slate-100 bg-slate-50 opacity-60 cursor-not-allowed"
                                  : "border-slate-100 bg-white hover:border-primary/30"
                          )}
                          disabled={!officer || isStaffOnBreak || isSubmitting}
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
                              <p className={cn("font-bold text-sm", isSelected ? "text-white" : "text-slate-900")}>
                                {!officer ? 'Desk Offline' : isStaffOnBreak ? `Counter ${deskId} (${officer.status})` : `Counter ${deskId}`}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="outline" className={cn(
                                  "text-[9px] px-2 py-0 border-none font-black",
                                  !officer ? "bg-slate-200 text-slate-500" : isStaffOnBreak ? "bg-slate-300 text-slate-600" : isBusy ? "bg-orange-100 text-orange-700" : "bg-green-100 text-green-700"
                                )}>
                                  {!officer ? 'OFFLINE' : isStaffOnBreak ? officer.status.toUpperCase() : isBusy ? 'BUSY' : 'FREE'}
                                </Badge>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-1">
                            {isStaffOnBreak ? (
                              officer.status === 'lunch' ? <Utensils size={18} className="text-slate-400" /> : <Coffee size={18} className="text-slate-400" />
                            ) : (
                              <div className={cn("flex items-center gap-1.5 px-2 py-1 rounded-lg", isSelected ? "bg-white/20" : "bg-slate-100")}>
                                <Users size={12} className={isSelected ? "text-white" : "text-primary"} />
                                <span className={cn("text-xs font-black", isSelected ? "text-white" : "text-slate-700")}>{waitingCount} in line</span>
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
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
                      disabled={isSubmitting}
                    />
                    <MessageSquare className="absolute top-3 left-3 text-primary/40 w-5 h-5" />
                  </div>
                </div>

                <Button type="submit" size="lg" disabled={isSubmitting} className="w-full h-14 rounded-xl font-bold text-lg shadow-lg shadow-primary/20">
                  {isSubmitting ? "Joining..." : "Join Queue"} <CheckCircle2 className="ml-2 w-5 h-5" />
                </Button>
              </form>
            )}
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
