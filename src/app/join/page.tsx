"use client"

import React, { useState } from 'react';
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

export default function JoinPage() {
  const [name, setName] = useState('');
  const [situation, setSituation] = useState('');
  const [serviceType, setServiceType] = useState<ServiceType>('General');
  const { addToQueue, staff } = useQueue();
  const router = useRouter();

  const activeStaff = staff.filter(s => s.status === 'online');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const customer = addToQueue(name, serviceType, situation);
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
            
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 py-1.5 flex items-center gap-1.5">
                <MonitorCheck size={14} />
                {activeStaff.length} Active {activeStaff.length === 1 ? 'Counter' : 'Counters'}
              </Badge>
              {activeStaff.map(s => (
                <Badge key={s.id} variant="secondary" className="bg-slate-100 text-slate-600 text-[10px] font-bold">
                  DESK {s.counter}
                </Badge>
              ))}
            </div>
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
                <Label htmlFor="situation" className="text-slate-700 font-bold">Reason for Visit (Optional)</Label>
                <div className="relative">
                  <Textarea 
                    id="situation" 
                    placeholder="e.g. Lost debit card, loan inquiry, or accessibility needs" 
                    value={situation}
                    onChange={(e) => setSituation(e.target.value)}
                    className="min-h-[100px] border-primary/20 focus-visible:ring-primary rounded-xl pt-10"
                  />
                  <MessageSquare className="absolute top-3 left-3 text-primary/40 w-5 h-5" />
                </div>
                <p className="text-[10px] text-muted-foreground italic">Providing a reason helps our staff prepare for your arrival.</p>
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
              <Button type="submit" size="lg" className="w-full h-14 rounded-xl font-bold text-lg shadow-lg shadow-primary/20">
                Join Queue <CheckCircle2 className="ml-2 w-5 h-5" />
              </Button>
            </form>
          </CardContent>
          <CardFooter className="bg-slate-50 flex flex-col gap-4 text-center py-6">
            <p className="text-sm text-slate-500">
              Need assistance? Use the AI Chat bubble below to join the queue automatically.
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
