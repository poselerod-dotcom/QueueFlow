
"use client"

import React from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Monitor, ShieldCheck, ArrowRight, Building2, RefreshCcw, User, QrCode, Tv } from "lucide-react";

export default function PersonnelPortal() {
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6">
      <div className="mb-12 text-center space-y-4">
        <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto shadow-2xl shadow-primary/20 mb-6">
          <RefreshCcw size={32} className="text-white" />
        </div>
        <h1 className="text-4xl font-headline font-black text-white tracking-tight">Personnel Portal</h1>
        <p className="text-slate-400 font-medium max-w-sm">Authorized Bank of City personnel only. Please select your workspace below.</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-7xl">
        <Card className="bg-slate-800 border-slate-700 text-white hover:border-primary/50 transition-all group overflow-hidden">
          <CardHeader className="pb-4">
            <div className="w-12 h-12 bg-blue-500/10 text-blue-400 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Monitor size={24} />
            </div>
            <CardTitle className="text-2xl font-headline">Service Desk</CardTitle>
            <CardDescription className="text-slate-400">Handle customer queues, call next numbers, and manage desk flow.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full h-14 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-lg">
              <Link href="/staff" className="flex items-center justify-between">
                Enter Staff Portal <ArrowRight size={20} />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700 text-white hover:border-primary/50 transition-all group overflow-hidden">
          <CardHeader className="pb-4">
            <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <ShieldCheck size={24} />
            </div>
            <CardTitle className="text-2xl font-headline">Admin Center</CardTitle>
            <CardDescription className="text-slate-400">Access live analytics, track customer situations, and manage branch oversight.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full h-14 bg-primary hover:bg-primary/90 rounded-xl font-bold text-lg">
              <Link href="/admin" className="flex items-center justify-between">
                Enter Admin Console <ArrowRight size={20} />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700 text-white hover:border-primary/50 transition-all group overflow-hidden">
          <CardHeader className="pb-4">
            <div className="w-12 h-12 bg-green-500/10 text-green-400 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <QrCode size={24} />
            </div>
            <CardTitle className="text-2xl font-headline">Branch Kiosk</CardTitle>
            <CardDescription className="text-slate-400">Display the large QR code at the bank entrance for customer check-in.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full h-14 bg-green-600 hover:bg-green-500 rounded-xl font-bold text-lg">
              <Link href="/check-in" className="flex items-center justify-between">
                Open Kiosk Mode <ArrowRight size={20} />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700 text-white hover:border-primary/50 transition-all group overflow-hidden">
          <CardHeader className="pb-4">
            <div className="w-12 h-12 bg-purple-500/10 text-purple-400 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <User size={24} />
            </div>
            <CardTitle className="text-2xl font-headline">My Profile</CardTitle>
            <CardDescription className="text-slate-400">View your personal performance statistics and service history tracking.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" className="w-full h-14 border-slate-600 hover:bg-slate-700 text-white rounded-xl font-bold text-lg">
              <Link href="/profile/Admin" className="flex items-center justify-between">
                View Admin Profile <ArrowRight size={20} />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700 text-white border-dashed hover:border-primary/50 transition-all group overflow-hidden lg:col-span-2">
          <CardHeader className="pb-4">
            <div className="w-12 h-12 bg-orange-500/10 text-orange-400 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Tv size={24} />
            </div>
            <CardTitle className="text-2xl font-headline">Lobby TV Display</CardTitle>
            <CardDescription className="text-slate-400">Launch the public-facing board designed for branch televisions. Shows large tickets and voice calls.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" className="w-full h-14 border-orange-500/50 hover:bg-orange-500/10 text-orange-400 rounded-xl font-bold text-lg">
              <Link href="/display" target="_blank" className="flex items-center justify-between">
                Launch TV Display Mode <ArrowRight size={20} />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="mt-16 flex items-center gap-6 text-slate-500 text-sm font-bold uppercase tracking-widest">
        <div className="flex items-center gap-2"><Building2 size={16} /> Main Branch</div>
        <div className="w-1 h-1 bg-slate-700 rounded-full" />
        <div>Bank of City Digital Infrastructure</div>
      </div>
    </div>
  );
}
