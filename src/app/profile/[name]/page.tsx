
"use client"

import React, { useMemo, useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQueue, QueueItem } from '@/lib/queue-context';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  User, 
  ArrowLeft, 
  Clock, 
  CheckCircle2, 
  TrendingUp, 
  Award,
  Calendar,
  Zap,
  ShieldCheck,
  Timer,
  ExternalLink,
  MessageSquare,
  Edit,
  Camera,
  Save,
  X
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { doc, updateDoc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';

export default function ProfilePage() {
  const params = useParams();
  const router = useRouter();
  const db = useFirestore();
  const nameFromParams = decodeURIComponent(params.name as string);
  const { queue, staff, avgServiceTime, userRole } = useQueue();
  const [mounted, setMounted] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  // Find current session staff - tied to sessionStorage or context
  const savedId = typeof window !== 'undefined' ? sessionStorage.getItem('session-staff-id') : null;
  const currentStaff = staff.find(s => s.id === savedId);
  const isMyProfile = currentStaff && currentStaff.name.toLowerCase() === nameFromParams.toLowerCase();

  const [editName, setEditName] = useState('');
  const [editPhotoUrl, setEditPhotoUrl] = useState('');

  useEffect(() => {
    setMounted(true);
    if (currentStaff) {
      setEditName(currentStaff.name);
      setEditPhotoUrl(currentStaff.photoUrl || '');
    }
  }, [currentStaff]);

  const name = isEditing ? editName : nameFromParams;
  const isStaff = nameFromParams !== 'Admin';
  
  const myHistory = useMemo(() => {
    if (!isStaff) {
      return queue.filter(q => q.status === 'served' || q.status === 'calling').reverse();
    }
    return queue.filter(q => 
      q.assignedStaff?.toLowerCase() === nameFromParams.toLowerCase() && 
      (q.status === 'served' || q.status === 'calling')
    ).reverse();
  }, [queue, nameFromParams, isStaff]);

  const stats = useMemo(() => {
    if (!isStaff) {
      return {
        totalServed: queue.filter(q => q.status === 'served').length,
        priorityHandled: queue.filter(q => q.serviceType === 'Priority' && q.status === 'served').length,
        systemEfficiency: 94,
        role: 'System Administrator',
        avgServiceTime: `${avgServiceTime}m`
      };
    }

    const myServed = queue.filter(q => 
      q.assignedStaff?.toLowerCase() === nameFromParams.toLowerCase() && 
      q.status === 'served'
    );
    
    let avgMins = 0;
    if (myServed.length > 0) {
      const totalDiff = myServed.reduce((acc, q) => {
        if (q.calledAt && q.servedAt) return acc + (q.servedAt.getTime() - q.calledAt.getTime());
        return acc;
      }, 0);
      avgMins = Math.floor(totalDiff / myServed.length / 60000);
    }

    return {
      totalServed: myServed.length,
      priorityHandled: myServed.filter(q => q.serviceType === 'Priority').length,
      efficiency: myServed.length > 5 ? 98 : 85,
      avgServiceTime: avgMins > 0 ? `${avgMins}m` : '---',
      role: 'Service Officer',
      lastActive: new Date().toLocaleDateString()
    };
  }, [queue, nameFromParams, isStaff, avgServiceTime]);

  const activityData = [
    { name: 'Mon', served: Math.round(stats.totalServed * 0.4) },
    { name: 'Tue', served: Math.round(stats.totalServed * 0.6) },
    { name: 'Wed', served: Math.round(stats.totalServed * 0.5) },
    { name: 'Thu', served: Math.round(stats.totalServed * 0.8) },
    { name: 'Fri', served: stats.totalServed },
  ];

  const formatTime = (date?: Date) => {
    if (!date) return '---';
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const calculateDuration = (start?: Date, end?: Date) => {
    if (!start || !end) return '---';
    const diff = Math.abs(end.getTime() - start.getTime());
    const mins = Math.floor(diff / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    return `${mins}m ${secs}s`;
  };

  const handleSaveProfile = async () => {
    if (!currentStaff) return;
    try {
      const docRef = doc(db, 'staffMembers', currentStaff.id);
      await updateDoc(docRef, {
        name: editName,
        photoUrl: editPhotoUrl
      });
      sessionStorage.setItem('session-staff-name', editName);
      setIsEditing(false);
      // If name changed, we need to redirect to the new name path
      if (editName.toLowerCase() !== nameFromParams.toLowerCase()) {
        router.replace(`/profile/${encodeURIComponent(editName)}`);
      }
    } catch (error) {
      console.error("Error saving profile:", error);
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => router.back()} className="rounded-xl font-bold">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </Button>
          {!isStaff && <Badge className="bg-primary px-4 py-1 text-xs text-white">ROOT AUTHORITY</Badge>}
          {isMyProfile && !isEditing && (
            <Button onClick={() => setIsEditing(true)} size="sm" className="rounded-xl font-bold">
              <Edit size={16} className="mr-2" /> Edit Profile
            </Button>
          )}
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          <Card className="border-none shadow-xl overflow-hidden bg-white h-fit col-span-1">
            <div className={`h-24 ${isStaff ? 'bg-primary' : 'bg-slate-900'}`} />
            <CardContent className="pt-0 -mt-12 text-center pb-8">
              <div className="inline-flex p-1 bg-white rounded-full mb-4 shadow-lg relative group">
                <div className={`w-24 h-24 rounded-full flex items-center justify-center overflow-hidden ${isStaff ? 'bg-blue-50 text-primary' : 'bg-slate-800 text-white'}`}>
                  {isEditing ? (
                    <div className="relative w-full h-full flex items-center justify-center bg-slate-100">
                      {editPhotoUrl ? (
                        <img src={editPhotoUrl} className="w-full h-full object-cover" alt="Preview" />
                      ) : (
                        <Camera size={32} className="text-slate-400" />
                      )}
                    </div>
                  ) : (
                    currentStaff?.photoUrl ? (
                      <img src={currentStaff.photoUrl} className="w-full h-full object-cover" alt={name} />
                    ) : (
                      isStaff ? <User size={48} /> : <ShieldCheck size={48} />
                    )
                  )}
                </div>
              </div>

              {isEditing ? (
                <div className="space-y-4 text-left">
                  <div className="space-y-1">
                    <Label className="text-[10px] font-bold uppercase text-slate-400">Display Name</Label>
                    <Input 
                      value={editName} 
                      onChange={(e) => setEditName(e.target.value)} 
                      className="h-10 text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[10px] font-bold uppercase text-slate-400">Photo URL</Label>
                    <Input 
                      value={editPhotoUrl} 
                      onChange={(e) => setEditPhotoUrl(e.target.value)} 
                      placeholder="https://..."
                      className="h-10 text-sm"
                    />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button onClick={handleSaveProfile} className="flex-1 rounded-xl h-10 font-bold bg-green-600 hover:bg-green-700">
                      <Save size={16} className="mr-2" /> Save
                    </Button>
                    <Button variant="ghost" onClick={() => setIsEditing(false)} className="flex-1 rounded-xl h-10">
                      <X size={16} /> Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <h1 className="text-2xl font-headline font-black text-slate-900">{name}</h1>
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mt-1">{stats.role}</p>
                </>
              )}
              
              <div className="mt-8 space-y-3">
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                  <span className="text-xs font-bold text-slate-500 uppercase">Avg Time</span>
                  <span className="text-sm font-bold text-primary">{stats.avgServiceTime}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                  <span className="text-xs font-bold text-slate-500 uppercase">Satisfaction</span>
                  <Badge variant="outline" className="bg-green-100 text-green-700 border-none">92%</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="lg:col-span-3 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="border-none shadow-md bg-white">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 text-primary mb-2">
                    <CheckCircle2 size={20} />
                    <span className="text-xs font-bold uppercase tracking-widest">Total Served</span>
                  </div>
                  <p className="text-3xl font-black font-headline text-slate-900">{stats.totalServed}</p>
                </CardContent>
              </Card>
              <Card className="border-none shadow-md bg-white">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 text-orange-500 mb-2">
                    <Zap size={20} />
                    <span className="text-xs font-bold uppercase tracking-widest">Priority Handled</span>
                  </div>
                  <p className="text-3xl font-black font-headline text-slate-900">{stats.priorityHandled}</p>
                </CardContent>
              </Card>
              <Card className="border-none shadow-md bg-slate-900 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 text-primary mb-2">
                    <Award size={20} />
                    <span className="text-xs font-bold uppercase tracking-widest text-slate-400">System Grade</span>
                  </div>
                  <p className="text-3xl font-black font-headline text-white">A+</p>
                </CardContent>
              </Card>
            </div>

            <Card className="border-none shadow-md bg-white overflow-hidden">
              <CardHeader className="bg-slate-50 border-b flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-headline flex items-center gap-2">
                    <Calendar size={18} className="text-primary" /> {isStaff ? `${name}'s Service History` : 'Global Transaction Log'}
                  </CardTitle>
                  <CardDescription>Detailed audit of all desk activities and service durations</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[400px]">
                  <Table>
                    <TableHeader className="bg-slate-50/50">
                      <TableRow>
                        <TableHead className="w-[80px]">Case #</TableHead>
                        <TableHead>Customer</TableHead>
                        {!isStaff && <TableHead>Officer</TableHead>}
                        <TableHead>Reason / Need</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Duration</TableHead>
                        <TableHead className="text-right">Time</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {myHistory.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={isStaff ? 6 : 7} className="h-32 text-center text-slate-400 font-medium">
                            No service history available yet.
                          </TableCell>
                        </TableRow>
                      ) : (
                        myHistory.map((item) => (
                          <TableRow key={item.id} className="hover:bg-slate-50 transition-colors">
                            <TableCell className="font-black text-primary">#{item.number.toString().padStart(3, '0')}</TableCell>
                            <TableCell className="font-bold text-slate-900">{item.name}</TableCell>
                            {!isStaff && <TableCell className="text-xs font-bold">{item.assignedStaff || '---'}</TableCell>}
                            <TableCell>
                              <div className="flex items-start gap-2 max-w-[200px]">
                                <MessageSquare size={12} className="mt-1 text-slate-400 shrink-0" />
                                <span className="text-xs text-slate-600 italic line-clamp-2">{item.situation || "Standard banking visit"}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              {item.serviceType === 'Priority' ? (
                                <Badge className="bg-orange-500 text-[10px] h-5 text-white">Priority</Badge>
                              ) : item.serviceType === 'Corporate' ? (
                                <Badge className="bg-blue-600 text-[10px] h-5 text-white">Corporate</Badge>
                              ) : (
                                <Badge variant="outline" className="text-[10px] h-5">General</Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black">
                                <Timer size={10} /> {calculateDuration(item.calledAt, item.servedAt)}
                              </span>
                            </TableCell>
                            <TableCell className="text-right text-[10px] text-slate-500 font-medium whitespace-nowrap">
                              {formatTime(item.calledAt)} - {formatTime(item.servedAt)}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>

            <div className="h-[250px] w-full bg-white p-6 rounded-2xl shadow-md">
              <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
                <TrendingUp size={16} /> Volume Analytics
              </h3>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activityData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    cursor={{ fill: '#f8fafc' }}
                  />
                  <Bar dataKey="served" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
