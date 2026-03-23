
"use client"

import React, { useState, useEffect, useMemo } from 'react';
import { useQueue } from '@/lib/queue-context';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  Activity, 
  Accessibility, 
  Building2, 
  AlertCircle,
  LayoutDashboard,
  ShieldAlert,
  ArrowLeft,
  ChevronRight,
  Clock,
  Timer,
  MonitorCheck,
  History,
  Zap,
  QrCode,
  ExternalLink,
  BarChart3,
  PieChart as PieChartIcon,
  TrendingUp,
  Award,
  Medal,
  Target
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

export default function AdminPage() {
  const { queue, staff, allStaff, userRole, setUserRole, avgServiceTime } = useQueue();
  const [passkey, setPasskey] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passkey === 'admin123') {
      setUserRole('admin');
    } else {
      alert('Incorrect Passkey');
    }
  };

  const handleLogout = () => {
    setUserRole('none');
  };

  // --- Analytics Data Preparation ---
  
  const serviceTypeData = useMemo(() => {
    const counts = {
      General: queue.filter(q => q.serviceType === 'General').length,
      Corporate: queue.filter(q => q.serviceType === 'Corporate').length,
      Priority: queue.filter(q => q.serviceType === 'Priority').length,
    };
    return [
      { name: 'General', value: counts.General, fill: 'hsl(var(--primary))' },
      { name: 'Corporate', value: counts.Corporate, fill: 'hsl(var(--chart-3))' },
      { name: 'Priority', value: counts.Priority, fill: 'hsl(var(--accent))' },
    ];
  }, [queue]);

  const volumeTrendData = useMemo(() => {
    const now = new Date();
    const hourlyData = [];
    for (let i = 7; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 60 * 60 * 1000);
      const hourLabel = d.getHours() + ":00";
      const count = queue.filter(q => {
        const joinDate = new Date(q.joinedAt);
        return joinDate.getHours() === d.getHours() && joinDate.getDate() === d.getDate();
      }).length;
      hourlyData.push({ hour: hourLabel, count });
    }
    return hourlyData;
  }, [queue]);

  const staffPerformance = useMemo(() => {
    return allStaff.map(s => {
      const served = queue.filter(q => q.assignedStaff === s.name && q.status === 'served');
      let avgTime = 0;
      if (served.length > 0) {
        const total = served.reduce((acc, q) => {
          if (q.calledAt && q.servedAt) return acc + (q.servedAt.getTime() - q.calledAt.getTime());
          return acc;
        }, 0);
        avgTime = Math.floor(total / served.length / 60000);
      }
      return { 
        name: s.name, 
        served: served.length, 
        avgTime: avgTime || 0,
        photoUrl: s.photoUrl
      };
    }).sort((a, b) => b.served - a.served);
  }, [allStaff, queue]);

  const chartConfig = {
    count: { label: "Volume", color: "hsl(var(--primary))" },
    served: { label: "Served", color: "hsl(var(--primary))" },
    avgTime: { label: "Avg Mins", color: "hsl(var(--accent))" },
    General: { label: "General", color: "hsl(var(--primary))" },
    Corporate: { label: "Corporate", color: "hsl(var(--chart-3))" },
    Priority: { label: "Priority", color: "hsl(var(--accent))" },
    value: { label: "Tickets" }
  };

  if (!mounted) return null;

  if (userRole !== 'admin') {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-slate-800 bg-slate-900 text-white shadow-2xl">
          <CardHeader className="text-center space-y-4">
            <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-primary/20">
              <ShieldAlert size={32} />
            </div>
            <CardTitle className="text-2xl font-headline font-bold">Authority Access Required</CardTitle>
            <CardDescription className="text-slate-400">Please enter the admin passkey to enter the Control Center.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <Input 
                type="password" 
                placeholder="Enter Passkey" 
                value={passkey}
                onChange={(e) => setPasskey(e.target.value)}
                className="bg-slate-800 border-slate-700 text-white h-12 rounded-xl text-center text-xl tracking-widest"
              />
              <Button type="submit" className="w-full h-12 rounded-xl font-bold bg-primary hover:bg-primary/90">
                Enter Dashboard
              </Button>
              <Button asChild variant="ghost" className="w-full text-slate-500 hover:text-white">
                <Link href="/portal"><ArrowLeft size={16} className="mr-2" /> Back to Portal</Link>
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  const onlineStaffCount = staff.filter(s => s.status === 'online').length;
  const breakStaffCount = staff.filter(s => s.status === 'break' || s.status === 'lunch').length;
  
  const items = [...queue].reverse();
  const priorityWaiting = queue.filter(q => q.serviceType === 'Priority' && q.status === 'waiting').length;

  const formatDuration = (start?: Date, end?: Date) => {
    if (!start || !end) return "---";
    const diff = Math.abs(end.getTime() - start.getTime());
    const mins = Math.floor(diff / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    return `${mins}m ${secs}s`;
  };

  const desks = ['1', '2', '3'];

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b px-8 h-20 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="bg-slate-900 p-2 rounded-xl">
            <LayoutDashboard className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-headline font-bold text-slate-900 tracking-tight">System Tracker</h1>
            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-[0.2em]">Administrative Headquarters</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Button asChild variant="outline" size="sm" className="rounded-xl font-bold border-primary/20 text-primary">
            <Link href="/display" target="_blank">
              Launch Lobby TV Mode <ExternalLink size={12} className="ml-2 opacity-50" />
            </Link>
          </Button>
          <div className="h-6 w-px bg-slate-200" />
          <div className="flex gap-3">
            <Button variant="outline" size="sm" asChild className="rounded-xl font-bold">
              <Link href="/profile/Admin">My Profile</Link>
            </Button>
            <Button variant="ghost" onClick={handleLogout} className="text-destructive font-bold">Logout</Button>
          </div>
        </div>
      </nav>

      <main className="max-w-[1600px] mx-auto p-8 space-y-8">
        {/* Top Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-none shadow-sm bg-white border-l-4 border-l-primary">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="bg-blue-50 p-2.5 rounded-xl text-blue-600">
                  <Users size={20} />
                </div>
                <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-none">Total: {queue.length}</Badge>
              </div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Traffic</p>
              <h3 className="text-3xl font-headline font-black text-slate-900 mt-1">{queue.length}</h3>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-white border-l-4 border-l-orange-500">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="bg-orange-50 p-2.5 rounded-xl text-orange-600">
                  <Accessibility size={20} />
                </div>
                <Badge className="bg-orange-500 text-white border-none">{priorityWaiting} Waiting</Badge>
              </div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Priority Cases</p>
              <h3 className="text-3xl font-headline font-black text-slate-900 mt-1">{priorityWaiting}</h3>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-white border-l-4 border-l-green-500">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="bg-green-50 p-2.5 rounded-xl text-green-600">
                  <MonitorCheck size={20} />
                </div>
                <div className="flex gap-1">
                  <Badge variant="outline" className="text-green-600 border-green-200">{onlineStaffCount} On Duty</Badge>
                </div>
              </div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Counters</p>
              <h3 className="text-3xl font-headline font-black text-slate-900 mt-1">{onlineStaffCount}</h3>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-white border-l-4 border-l-purple-600">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="bg-purple-50 p-2.5 rounded-xl text-purple-600">
                  <Zap size={20} />
                </div>
              </div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Avg. Wait Time</p>
              <h3 className="text-3xl font-headline font-black text-slate-900 mt-1">{avgServiceTime}m</h3>
            </CardContent>
          </Card>
        </div>

        {/* Analytics Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 border-none shadow-xl bg-white overflow-hidden">
            <CardHeader className="bg-slate-50/50 border-b">
              <div className="flex items-center gap-2">
                <TrendingUp className="text-primary" size={20} />
                <div>
                  <CardTitle className="text-lg">Service Volume Trend</CardTitle>
                  <CardDescription>Traffic density over the last 8 hours</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <ChartContainer config={chartConfig} className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={volumeTrendData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="hour" 
                      fontSize={12} 
                      tickLine={false} 
                      axisLine={false} 
                    />
                    <YAxis 
                      fontSize={12} 
                      tickLine={false} 
                      axisLine={false} 
                      tickFormatter={(value) => `${value}`}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line 
                      type="monotone" 
                      dataKey="count" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={3} 
                      dot={{ fill: "hsl(var(--primary))", r: 4 }}
                      activeDot={{ r: 6, strokeWidth: 0 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl bg-white overflow-hidden">
            <CardHeader className="bg-slate-50/50 border-b">
              <div className="flex items-center gap-2">
                <Medal className="text-orange-500" size={20} />
                <div>
                  <CardTitle className="text-lg">Staff Performance</CardTitle>
                  <CardDescription>Customer volume by officer</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                {staffPerformance.slice(0, 5).map((s, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-white border-2 border-slate-200 overflow-hidden">
                        <img 
                          src={s.photoUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${s.name}`} 
                          alt={s.name} 
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{s.name}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{s.served} Clients Served</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-black text-primary">{s.avgTime}m</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Avg Time</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
           <Card className="border-none shadow-xl bg-white overflow-hidden">
            <CardHeader className="bg-slate-50/50 border-b">
              <div className="flex items-center gap-2">
                <PieChartIcon className="text-accent" size={20} />
                <div>
                  <CardTitle className="text-lg">Service Distribution</CardTitle>
                  <CardDescription>Breakdown by transaction type</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6 flex items-center gap-8">
              <div className="h-[200px] w-1/2">
                <ChartContainer config={chartConfig} className="h-full w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={serviceTypeData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {serviceTypeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </div>
              <div className="w-1/2 space-y-4">
                {serviceTypeData.map((item, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.fill }} />
                      <span className="text-xs font-bold text-slate-600">{item.name}</span>
                    </div>
                    <span className="text-sm font-black text-slate-900">{item.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl bg-slate-900 text-white">
            <CardHeader>
              <CardTitle className="text-lg font-headline flex items-center gap-2">
                <MonitorCheck size={20} className="text-primary" /> Counter Status Monitor
              </CardTitle>
              <CardDescription className="text-slate-400 text-[10px] uppercase tracking-widest font-bold">Real-time Desk Overview</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-3 gap-4">
              {desks.map(deskId => {
                const officer = staff.find(s => s.counter === deskId);
                const isServing = officer && queue.some(q => q.status === 'calling' && q.assignedStaff === officer.name && q.assignedCounter === deskId);
                const status = !officer ? 'OFFLINE' : officer.status;
                
                return (
                  <div key={deskId} className={cn(
                    "p-4 rounded-xl border flex flex-col items-center text-center gap-3",
                    !officer ? "bg-slate-800/30 border-slate-700/50 opacity-50" :
                    status === 'lunch' ? "bg-indigo-500/10 border-indigo-500/30" :
                    status === 'break' ? "bg-orange-500/10 border-orange-500/30" :
                    isServing ? "bg-primary/10 border-primary/30" : "bg-green-500/10 border-green-500/30"
                  )}>
                    <div className={cn(
                      "w-12 h-12 rounded-full flex items-center justify-center border-2 overflow-hidden",
                      !officer ? "border-slate-700" : 
                      status === 'lunch' ? "border-indigo-400" :
                      status === 'break' ? "border-orange-400" :
                      isServing ? "border-primary animate-pulse" : "border-green-400"
                    )}>
                      {officer?.photoUrl ? (
                        <img src={officer.photoUrl} alt={officer.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-xl font-headline font-black">{deskId}</span>
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-bold truncate max-w-[80px]">{officer ? officer.name : 'Closed'}</p>
                      <Badge variant="outline" className={cn(
                        "text-[8px] border-none font-black px-1 py-0",
                        !officer ? "text-slate-600" : isServing ? "text-primary" : "text-green-400"
                      )}>
                        {isServing ? 'BUSY' : status.toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>

        <Card className="border-none shadow-xl bg-white flex flex-col min-h-[600px]">
          <CardHeader className="border-b bg-slate-50/50">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl font-headline flex items-center gap-2">
                  <History className="text-primary" size={24} /> Transaction Tracking
                </CardTitle>
                <CardDescription>Real-time log of all customer activities</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0 flex-1">
            <ScrollArea className="h-[600px]">
              <div className="p-6 space-y-4">
                {items.length === 0 ? (
                  <div className="h-64 flex flex-col items-center justify-center text-slate-400 opacity-50">
                    <AlertCircle size={48} className="mb-4" />
                    <p className="font-bold">No data currently tracked.</p>
                  </div>
                ) : (
                  items.map((item) => {
                    const assignedOfficer = allStaff.find(s => s.name === item.assignedStaff);
                    return (
                      <div key={item.id} className="p-4 rounded-2xl border border-slate-100 bg-white hover:border-primary/50 transition-all">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-lg font-black text-primary font-headline">#{item.number.toString().padStart(3, '0')}</span>
                            <div>
                              <h4 className="font-bold text-slate-900">{item.name}</h4>
                              <p className="text-[10px] text-slate-400 italic">"{item.situation || "Standard visit"}"</p>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                             <Badge variant={item.status === 'served' ? 'secondary' : 'outline'} className="text-[9px] uppercase font-bold">
                               {item.status}
                             </Badge>
                             <p className="text-[10px] text-slate-400 font-medium">
                               {item.joinedAt.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                             </p>
                          </div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between">
                           <div className="flex items-center gap-2">
                             <div className="w-6 h-6 rounded-full bg-slate-100 overflow-hidden border">
                               <img 
                                 src={assignedOfficer?.photoUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${item.assignedStaff}`} 
                                 className="w-full h-full object-cover" 
                               />
                             </div>
                             <span className="text-[10px] font-bold text-slate-600">Officer: {item.assignedStaff || '---'}</span>
                           </div>
                           <span className="text-[10px] font-bold text-primary">
                             {formatDuration(item.calledAt, item.servedAt)}
                           </span>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
