
"use client"

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { QrCode, Smartphone, UserPlus, CheckCircle2, RefreshCcw, ArrowLeft, Monitor } from "lucide-react";
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function CheckInKiosk() {
  const [origin, setOrigin] = useState('');

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const joinUrl = `${origin}/join`;

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-white overflow-hidden relative">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[120px] -z-10" />
      
      <div className="max-w-4xl w-full grid lg:grid-cols-2 gap-12 items-center">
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

        <Card className="bg-white p-8 rounded-[3rem] shadow-[0_0_50px_rgba(59,130,246,0.3)] border-none">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-2xl font-headline font-black text-slate-900">QR Check-In</CardTitle>
            <CardDescription className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Bank of City - Main Branch</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-8">
            <div className="p-6 bg-slate-50 rounded-3xl border-2 border-slate-100 relative group">
              {/* This is a visual representation of a QR code using SVG */}
              <svg 
                width="240" 
                height="240" 
                viewBox="0 0 240 240" 
                fill="none" 
                xmlns="http://www.w3.org/2000/svg"
                className="text-slate-900"
              >
                <path d="M0 0H70V20H20V70H0V0ZM170 0H240V70H220V20H170V0ZM0 170H20V220H70V240H0V170ZM220 170H240V240H170V220H220V170Z" fill="currentColor"/>
                <rect x="40" y="40" width="40" height="40" fill="currentColor"/>
                <rect x="160" y="40" width="40" height="40" fill="currentColor"/>
                <rect x="40" y="160" width="40" height="40" fill="currentColor"/>
                <rect x="100" y="100" width="40" height="40" fill="currentColor"/>
                <rect x="160" y="160" width="20" height="20" fill="currentColor"/>
                <rect x="100" y="40" width="20" height="20" fill="currentColor"/>
                <rect x="40" y="100" width="20" height="20" fill="currentColor"/>
                <rect x="160" y="100" width="20" height="20" fill="currentColor"/>
                <rect x="100" y="160" width="20" height="20" fill="currentColor"/>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 rounded-3xl p-4 text-center">
                <p className="text-slate-900 text-xs font-bold leading-relaxed">
                  Join the queue at <br />
                  <span className="text-primary break-all">{joinUrl}</span>
                </p>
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
