
"use client"

import React, { useState, useRef, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bot, Send, X, MessageCircle, User, Loader2, Sparkles } from "lucide-react";
import { askAssistant } from '@/ai/flows/assistant-flow';
import { useQueue, ServiceType } from '@/lib/queue-context';
import { useRouter } from 'next/navigation';

type Message = {
  role: 'user' | 'model';
  content: string;
};

export function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', content: "Hello! I'm your Branch Concierge. How can I assist you today? If you need priority seating or have difficulty walking, please let me know." }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { addToQueue } = useQueue();
  const router = useRouter();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    const newMessages: Message[] = [...messages, { role: 'user', content: userMsg }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const result = await askAssistant({
        message: userMsg,
        history: messages
      });

      setMessages(prev => [...prev, { role: 'model', content: result.reply }]);

      if (result.shouldJoinQueue) {
        const serviceType = (result.suggestedService as ServiceType) || 'General';
        const situation = result.situationSummary || "Customer from AI Chat";
        
        setTimeout(async () => {
          setMessages(prev => [...prev, { 
            role: 'model', 
            content: `I've added you to our ${serviceType} queue. I've also notified our staff: "${situation}".` 
          }]);
          
          setTimeout(async () => {
            const userName = messages.find(m => m.role === 'user')?.content.substring(0, 20) || "AI Customer";
            const customer = await addToQueue(userName, serviceType, situation);
            if (customer && customer.id) {
              router.push(`/status/${customer.id}`);
              setIsOpen(false);
            }
          }, 2500);
        }, 1000);
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', content: "I'm sorry, I'm having trouble connecting. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100]">
      {!isOpen ? (
        <Button 
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 rounded-full shadow-2xl bg-primary hover:bg-primary/90 transition-all hover:scale-110 group"
        >
          <MessageCircle className="w-7 h-7 group-hover:rotate-12 transition-transform" />
        </Button>
      ) : (
        <Card className="w-[350px] sm:w-[400px] h-[550px] flex flex-col shadow-2xl border-primary/20 animate-in slide-in-from-bottom-4 duration-300">
          <CardHeader className="bg-primary text-white p-4 flex flex-row items-center justify-between rounded-t-xl">
            <div className="flex items-center gap-2">
              <div className="bg-white/20 p-1.5 rounded-lg">
                <Bot size={20} />
              </div>
              <div>
                <CardTitle className="text-sm font-bold">QueueFlow Concierge</CardTitle>
                <div className="flex items-center gap-1 text-[10px] opacity-80">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                  Real-time Situation Tracker
                </div>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="text-white hover:bg-white/10 h-8 w-8">
              <X size={18} />
            </Button>
          </CardHeader>
          
          <CardContent className="flex-1 p-0 overflow-hidden bg-slate-50">
            <ScrollArea className="h-full p-4">
              <div className="space-y-4">
                {messages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] rounded-2xl p-3 text-sm shadow-sm ${
                      msg.role === 'user' 
                        ? 'bg-primary text-white rounded-tr-none' 
                        : 'bg-white text-slate-800 rounded-tl-none border border-slate-100'
                    }`}>
                      <div className="flex items-center gap-1.5 mb-1 opacity-70">
                        {msg.role === 'user' ? <User size={12} /> : <Sparkles size={12} />}
                        <span className="text-[10px] font-bold uppercase tracking-tight">
                          {msg.role === 'user' ? 'You' : 'Concierge'}
                        </span>
                      </div>
                      {msg.content}
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-slate-100 rounded-2xl p-3 shadow-sm rounded-tl-none flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-primary" />
                      <span className="text-xs text-slate-500">Processing situation...</span>
                    </div>
                  </div>
                )}
                <div ref={scrollRef} />
              </div>
            </ScrollArea>
          </CardContent>

          <CardFooter className="p-3 border-t bg-white rounded-b-xl">
            <div className="flex w-full gap-2">
              <Input 
                placeholder="How can we help you today?" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                className="rounded-xl border-slate-200 focus-visible:ring-primary"
              />
              <Button size="icon" onClick={handleSend} disabled={isLoading || !input.trim()} className="rounded-xl shrink-0">
                <Send size={18} />
              </Button>
            </div>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
