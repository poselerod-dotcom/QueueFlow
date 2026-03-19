import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, LayoutDashboard, QrCode, ArrowRight, Clock, ShieldCheck } from "lucide-react";
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';

export default function Home() {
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
          <div className="hidden md:flex gap-6">
            <Link href="#features" className="text-sm font-medium text-muted-foreground hover:text-primary">Features</Link>
            <Link href="/staff" className="text-sm font-medium text-muted-foreground hover:text-primary">Staff Portal</Link>
            <Link href="/admin" className="text-sm font-medium text-muted-foreground hover:text-primary flex items-center gap-1">
              <ShieldCheck size={14} /> Admin
            </Link>
          </div>
          <Button asChild size="sm" className="rounded-full px-6">
            <Link href="/join">Get Started</Link>
          </Button>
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
                <Link href="/join">Join a Queue <ArrowRight className="ml-2 w-5 h-5" /></Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-14 px-8 text-lg font-bold rounded-xl bg-white border-primary/20 hover:bg-slate-50">
                <Link href="/staff"><LayoutDashboard className="mr-2 w-5 h-5" /> Staff</Link>
              </Button>
              <Button asChild variant="ghost" size="lg" className="h-14 px-4 text-slate-500 hover:text-primary hover:bg-primary/5 font-bold">
                <Link href="/admin">Admin Center</Link>
              </Button>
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
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Live Queue Status</span>
                  <Badge className="bg-accent text-accent-foreground font-bold">#142 Calling</Badge>
                </div>
                <div className="space-y-4">
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-primary w-2/3"></div>
                  </div>
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-xs text-muted-foreground">Your Est. Wait</p>
                      <p className="text-2xl font-headline font-bold text-primary">12 Minutes</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Position</p>
                      <p className="text-2xl font-headline font-bold text-slate-800">#3</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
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
                  <Clock />
                </div>
                <CardTitle className="pt-4 font-headline">Real-time Estimates</CardTitle>
                <CardDescription>
                  Dynamic wait time predictions based on current service speed.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="border-none shadow-lg bg-slate-50 hover:bg-primary/5 transition-colors group">
              <CardHeader>
                <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
                  <LayoutDashboard />
                </div>
                <CardTitle className="pt-4 font-headline">Smart Dashboard</CardTitle>
                <CardDescription>
                  Powerful tools for staff to manage throughput and service flow.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}

const RefreshCcw = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width="24" height="24" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
    <path d="M3 3v5h5"/>
    <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/>
    <path d="M16 16h5v5"/>
  </svg>
);
