
"use client"

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Smartphone, UserPlus, CheckCircle2, RefreshCcw, ArrowLeft, Monitor, Loader2 } from "lucide-react";
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import Image from 'next/image';

export default function CheckInKiosk() {
  const [origin, setOrigin] = useState('');
  const [qrLoaded, setQrLoaded] = useState(false);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const joinUrl = `${origin}/join`;
  const qrCodeApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(joinUrl)}&margin=10`;

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-white overflow-hidden relative">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[120px] -z-10" />
      
      <div className="max-w-5xl w-full grid lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-8 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 bg-primary/20 px-4 py-2 rounded-full text-primary font-bold text-sm uppercase tracking-widest border border-primary/30">
            <RefreshCcw className="animate-spin-slow w-4 h-4" />
            Live Branch Kiosk
          </div>
          <h1 className="text-5xl lg:text-7xl font-headline font-black leading-tight">
            Skip the Wait. <br />
            <span className="text-primary">Join Digitally.</span>
          </h1>
          <p className="text-xl text-slate-400 font-medium max-w-md mx-auto lg:mx-0">
            Scan the QR code to your right to get your digital ticket and track your position in real-time.
          </p>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
            {[
              { icon: Smartphone, label: "Scan QR" },
              { icon: UserPlus, label: "Enter Name" },
              { icon: CheckCircle2, label: "Get Ticket" }
            ].map((step, i) => (
              <div key={i} className="flex flex-col items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/10">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                  <step.icon size={20} />
                </div>
                <span className="text-xs font-bold uppercase tracking-tighter opacity-70">{step.label}</span>
              </div>
            ))}
          </div>

          <Button asChild variant="ghost" className="text-slate-500 hover:text-white mt-8">
            <Link href="/portal"><ArrowLeft className="mr-2 w-4 h-4" /> Exit Kiosk Mode</Link>
          </Button>
        </div>

        <Card className="bg-white p-8 rounded-[3rem] shadow-[0_0_60px_rgba(59,130,246,0.4)] border-none">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-2xl font-headline font-black text-slate-900">QR Check-In</CardTitle>
            <CardDescription className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Bank of City - Main Branch</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-8">
            <div className="p-4 bg-white rounded-3xl border-2 border-slate-100 relative group overflow-hidden w-[280px] h-[280px] flex items-center justify-center">
              {!qrLoaded && (
                <div className="absolute inset-0 flex items-center justify-center bg-white z-10">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              )}
              {origin && (
                <img 
                  src={qrCodeApiUrl} 
                  alt="Join Queue QR Code"
                  className={`w-full h-full transition-opacity duration-500 ${qrLoaded ? 'opacity-100' : 'opacity-0'}`}
                  onLoad={() => setQrLoaded(true)}
                />
              )}
              
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-white/95 rounded-3xl p-4 text-center">
                <div className="space-y-2">
                  <p className="text-slate-900 text-xs font-bold leading-relaxed">
                    Direct Link:
                  </p>
                  <span className="text-primary text-[10px] font-mono break-all bg-slate-50 p-2 rounded block">
                    {joinUrl}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="text-center space-y-2">
              <p className="text-slate-500 font-medium text-sm">Please point your camera at the code above.</p>
              <div className="flex items-center justify-center gap-4 pt-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400">
                  <Monitor size={14} /> Screen #01
                </div>
                <div className="w-1 h-1 bg-slate-300 rounded-full" />
                <div className="text-xs font-bold text-green-500 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" /> Live Status: Online
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <footer className="mt-20 text-slate-500 text-[10px] font-black uppercase tracking-[0.3em]">
        Bank of City Digital Experience Portal
      </footer>
    </div>
  );
}
