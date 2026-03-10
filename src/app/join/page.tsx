
"use client"

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { QueueProvider, useQueue } from '@/lib/queue-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle2, QrCode, ArrowLeft } from "lucide-react";
import Link from 'next/link';

function JoinPageContent() {
  const [name, setName] = useState('');
  const { addToQueue } = useQueue();
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const customer = addToQueue(name);
    router.push(`/status/${customer.id}`);
  };

  return (
    <div className="min-h-screen bg-[#E6F0F8] flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-primary hover:underline mb-2">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Home
        </Link>
        <Card className="border-none shadow-2xl rounded-2xl overflow-hidden">
          <div className="h-2 bg-primary w-full" />
          <CardHeader className="text-center bg-white pb-8">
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
                <Label className="text-slate-700 font-bold">Service Type</Label>
                <div className="grid grid-cols-2 gap-3">
                  <Button type="button" variant="outline" className="border-primary/20 bg-primary/5 border-primary text-primary font-bold rounded-xl h-14">
                    General Service
                  </Button>
                  <Button type="button" variant="outline" className="border-slate-200 rounded-xl h-14 opacity-50 cursor-not-allowed">
                    Corporate Banking
                  </Button>
                </div>
              </div>
              <Button type="submit" size="lg" className="w-full h-14 rounded-xl font-bold text-lg shadow-lg shadow-primary/20">
                Join Now <CheckCircle2 className="ml-2 w-5 h-5" />
              </Button>
            </form>
          </CardContent>
          <CardFooter className="bg-slate-50 flex flex-col gap-4 text-center py-6">
            <p className="text-sm text-slate-500">
              By joining, you agree to receive browser notifications about your queue status.
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

export default function JoinPage() {
  return (
    <QueueProvider>
      <JoinPageContent />
    </QueueProvider>
  );
}
