
"use client"

import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { QrCode, ArrowRight, Clock, RefreshCcw, UserPlus, BellRing, CheckCircle2, TrendingDown, Smartphone } from "lucide-react";
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { useQueue } from '@/lib/queue-context';
import { cn } from '@/lib/utils';

export default function Home() {
  const { trafficLevel, queue } = useQueue();

  const steps = [
    {
      icon: UserPlus,
      title: "1. Join the Queue",
      description: "Select your service (General, Corporate, or Priority) and pick a specific desk if you have a preference.",
      color: "bg-blue-500"
    },
    {
      icon: Clock,
      title: "2. Live Tracking",
      description: "Get your digital ticket instantly. Track your position and estimated wait time in real-time from your phone.",
      color: "bg-orange-500"
    },
    {
      icon: BellRing,
      title: "3. Get Notified",
      description: "We'll alert you with voice announcements and notifications when your number is called to the counter.",
      color: "bg-accent"
    },
    {
      icon: CheckCircle2,
      title: "4. Complete Visit",
      description: "Finish your transaction with our officer and you're done! No more standing in long, physical lines.",
      color: "bg-green-500"
    }
  ];

  return (
    <div className="min-h-screen bg-[#E6F0F8]">
      {/* Navbar */}
      <nav className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <RefreshCcw className="text-white w-5 h-5" />
            </div>
            <span className="font-headline font-bold text-xl tracking-tighter text-primary">QueueFlow</span>
          </div>
          <div className="hidden md:flex gap-6 items-center">
             <div className="flex items-center gap-2 px-3 py-1 bg-slate-100 rounded-full">
               <span className={cn(
                 "w-2 h-2 rounded-full animate-pulse",
                 trafficLevel === 'Quiet' ? 'bg-green-500' : trafficLevel === 'Moderate' ? 'bg-orange-500' : 'bg-red-500'
               )} />
               <span className="text-[10px] font-bold uppercase text-slate-500">Live Traffic: {trafficLevel}</span>
             </div>
          </div>
          <div className="flex items-center gap-3">
            <Button asChild variant="ghost" size="sm" className="hidden sm:flex rounded-full text-slate-600 font-bold">
              <Link href="/check-in"><QrCode className="mr-2 w-4 h-4" /> Kiosk QR</Link>
            </Button>
            <Button asChild size="sm" className="rounded-full px-6">
              <Link href="/join">Join the Queue</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 bg-primary/10 px-3 py-1 rounded-full text-primary font-bold text-xs uppercase tracking-widest">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Now Serving: Bank of City
            </div>
            <h1 className="text-5xl lg:text-7xl font-headline font-black text-slate-900 leading-[1.1]">
              Skip the line, <br />
              <span className="text-primary">not the service.</span>
            </h1>
            <p className="text-xl text-slate-600 max-w-lg leading-relaxed">
              QueueFlow transforms waiting from a chore into a seamless digital experience. Join queues remotely, track your position, and arrive just in time.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button asChild size="lg" className="h-14 px-8 text-lg font-bold rounded-xl shadow-xl shadow-primary/20">
                <Link href="/join">Join the Queue Now <ArrowRight className="ml-2 w-5 h-5" /></Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-14 px-8 text-lg font-bold rounded-xl border-primary/20 hover:bg-primary/5 text-primary">
                <Link href="/check-in"><Smartphone className="mr-2 w-5 h-5" /> Digital Check-In QR</Link>
              </Button>
            </div>
            
            <div className="flex items-center gap-4 bg-white/50 px-6 py-4 rounded-xl border border-white max-w-sm">
               <div className="text-center">
                 <p className="text-[10px] font-black text-slate-400 uppercase">Currently Waiting</p>
                 <p className="text-xl font-headline font-bold text-primary">{queue.filter(q => q.status === 'waiting').length}</p>
               </div>
               <div className="w-px h-8 bg-slate-200" />
               <div className="text-center">
                 <p className="text-[10px] font-black text-slate-400 uppercase">Avg. Service</p>
                 <p className="text-xl font-headline font-bold text-primary">4m</p>
               </div>
               <div className="w-px h-8 bg-slate-200" />
               <div className="text-center">
                 <p className="text-[10px] font-black text-slate-400 uppercase">Status</p>
                 <p className="text-xl font-headline font-bold text-green-500">Live</p>
               </div>
            </div>
          </div>
          <div className="relative h-[500px] w-full hidden lg:block">
            <div className="absolute inset-0 bg-primary/10 rounded-[3rem] -rotate-3 transform -z-10"></div>
            <div className="bg-white rounded-[2.5rem] shadow-2xl p-4 h-full relative overflow-hidden border border-primary/10">
              <Image 
                src="https://picsum.photos/seed/queue1/1200/800"
                alt="QueueFlow Interface"
                fill
                className="object-cover rounded-[2rem]"
                data-ai-hint="organized efficiency"
              />
              <div className="absolute bottom-10 left-10 right-10 bg-white/90 backdrop-blur-md p-6 rounded-2xl shadow-xl border border-white">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Smart Queue Status</span>
                  <Badge className="bg-accent text-accent-foreground font-bold">Live Tracking Active</Badge>
                </div>
                <div className="space-y-4">
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-primary w-2/3"></div>
                  </div>
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-xs text-muted-foreground">Traffic Density</p>
                      <p className={cn(
                        "text-xl font-headline font-bold",
                        trafficLevel === 'Quiet' ? 'text-green-500' : 'text-orange-500'
                      )}>{trafficLevel}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Branch Status</p>
                      <p className="text-xl font-headline font-bold text-slate-800">Operational</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 bg-slate-900 text-white overflow-hidden" id="how-it-works">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-20 space-y-4">
            <h2 className="text-4xl lg:text-6xl font-headline font-black">How it Works</h2>
            <p className="text-slate-400 text-xl max-w-2xl mx-auto font-medium">
              Our digital system ensures a smooth, transparent, and efficient visit every single time.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
            {/* Connection Line (Hidden on Mobile) */}
            <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-primary/50 via-accent/50 to-green-500/50 hidden lg:block -translate-y-12 opacity-20" />
            
            {steps.map((step, index) => (
              <div key={index} className="relative group z-10">
                <div className="bg-slate-800 border border-slate-700 p-8 rounded-[2rem] h-full flex flex-col items-center text-center hover:border-primary transition-all duration-500 hover:shadow-2xl hover:shadow-primary/10">
                  <div className={`${step.color} w-20 h-20 rounded-2xl flex items-center justify-center mb-8 shadow-lg group-hover:scale-110 transition-transform duration-500`}>
                    <step.icon size={36} className="text-white" />
                  </div>
                  <h3 className="text-2xl font-headline font-bold mb-4">{step.title}</h3>
                  <p className="text-slate-400 leading-relaxed font-medium">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-16 text-center">
            <Button asChild size="lg" className="h-14 px-10 text-lg font-bold rounded-xl bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20">
              <Link href="/join">Try it Now <ArrowRight className="ml-2 w-5 h-5" /></Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="py-20 bg-white" id="features">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl lg:text-5xl font-headline font-bold text-slate-900">Built for Modern Businesses</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Everything you need to eliminate physical lines and improve operational efficiency.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-none shadow-lg bg-slate-50 hover:bg-primary/5 transition-colors group">
              <CardHeader>
                <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
                  <QrCode />
                </div>
                <CardTitle className="pt-4 font-headline">Contactless Join</CardTitle>
                <CardDescription>
                  Customers join by scanning a simple QR code. No app download required.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="border-none shadow-lg bg-slate-50 hover:bg-primary/5 transition-colors group">
              <CardHeader>
                <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
                  <TrendingDown />
                </div>
                <CardTitle className="pt-4 font-headline">Smart Estimates</CardTitle>
                <CardDescription>
                  Dynamic wait time predictions based on real-time officer service speed.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="border-none shadow-lg bg-slate-50 hover:bg-primary/5 transition-colors group">
              <CardHeader>
                <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
                  <RefreshCcw />
                </div>
                <CardTitle className="pt-4 font-headline">Live Voice Sync</CardTitle>
                <CardDescription>
                  Audio announcements ensure customers never miss their turn, even if they aren't looking.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      <footer className="py-12 bg-slate-50 border-t">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-primary rounded flex items-center justify-center">
              <RefreshCcw className="text-white w-3 h-3" />
            </div>
            <span className="font-headline font-bold text-lg tracking-tighter text-primary">QueueFlow</span>
          </div>
          <p className="text-slate-400 text-sm font-medium">&copy; 2024 QueueFlow Smart Management System. Authorized personnel only.</p>
          <div className="flex gap-4">
             <Button asChild variant="ghost" size="sm" className="font-bold text-slate-500 hover:text-primary">
               <Link href="/portal">Personnel Portal</Link>
             </Button>
          </div>
        </div>
      </footer>
    </div>
  );
}
