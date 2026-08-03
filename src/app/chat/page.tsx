'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Paperclip, Send, FileText, Package, Ship, Plane, Truck, Train, Info } from 'lucide-react';

// Mock active threads based on bookings
const MOCK_THREADS = [
  {
    id: 'b1',
    bookingRef: 'BKG-7829-X',
    containerRef: 'CTN-40HC-01',
    partnerName: 'Global Freight Logistics',
    route: 'Mumbai → Rotterdam',
    mode: 'ship',
    departure: '2026-06-01',
    availableCbm: '51.5 CBM',
    unread: 2,
    lastMessage: 'Are you interested in booking?'
  },
  {
    id: 'b2',
    bookingRef: 'BKG-3411-Y',
    containerRef: 'CTN-LD3-02',
    partnerName: 'Aero Cargo Services',
    route: 'Delhi → London',
    mode: 'air',
    departure: '2026-05-20',
    availableCbm: '1.3 CBM',
    unread: 0,
    lastMessage: 'Customs declaration received.'
  }
];

function ChatContent() {
  const searchParams = useSearchParams();
  const bookingRefParam = searchParams.get('bookingRef');
  const containerRefParam = searchParams.get('containerRef');
  
  // If we have URL parameters that don't match our mocks, inject a new dynamic thread
  const dynamicThreads = [...MOCK_THREADS];
  if (bookingRefParam && !dynamicThreads.find(t => t.bookingRef === bookingRefParam)) {
    dynamicThreads.unshift({
      id: 'dynamic-1',
      bookingRef: bookingRefParam,
      containerRef: containerRefParam || 'Unknown Container',
      partnerName: 'Platform User',
      route: 'Route details loading...',
      mode: 'ship',
      departure: new Date().toISOString(),
      availableCbm: 'TBD',
      unread: 0,
      lastMessage: 'New inquiry started.'
    });
  }

  const initialThreadId = searchParams.get('thread') || dynamicThreads[0].id;
  const [activeThreadId, setActiveThreadId] = useState(initialThreadId);
  const activeThread = dynamicThreads.find(t => t.id === activeThreadId) || dynamicThreads[0];

  const [messages, setMessages] = useState([
    { id: 1, text: 'Hello, I saw your listing for space from Mumbai to London.', sender: 'them', time: '10:00 AM', attachment: null },
    { id: 2, text: 'Hi! Yes, we have about 800kg of space left on that flight. Are you interested in booking?', sender: 'me', time: '10:05 AM', attachment: null },
    { id: 3, text: 'Yes, I have some electronics. Do you provide temperature controlled storage?', sender: 'them', time: '10:12 AM', attachment: null },
    { id: 4, text: 'Here is the packing list for the electronics.', sender: 'them', time: '10:15 AM', attachment: { name: 'Packing_List.pdf', size: '1.2 MB' } },
  ]);
  const [newMessage, setNewMessage] = useState('');
  const [hasNewAttachment, setHasNewAttachment] = useState(false);

  // XSS Sanitization Mock
  const sanitizeText = (text: string) => {
    return text.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '[Removed Script]');
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() && !hasNewAttachment) return;
    
    setMessages([...messages, {
      id: Date.now(),
      text: sanitizeText(newMessage) || 'Attached document',
      sender: 'me',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      attachment: hasNewAttachment ? { name: 'Customs_Declaration.pdf', size: '2.4 MB' } : null
    }]);
    setNewMessage('');
    setHasNewAttachment(false);
  };

  const getModeIcon = (mode: string) => {
    switch (mode) {
      case 'ship': return <Ship className="w-5 h-5" />;
      case 'air': return <Plane className="w-5 h-5" />;
      case 'road': return <Truck className="w-5 h-5" />;
      case 'rail': return <Train className="w-5 h-5" />;
      default: return <Truck className="w-5 h-5" />;
    }
  };

  return (
    <div className="flex h-[calc(100vh-5rem)] bg-muted/10 overflow-hidden -mx-4 -mb-4 md:-mx-8 md:-mb-8 mt-2 border-t border-border">
      
      {/* 1. Left Panel: Open Conversation Threads */}
      <div className="w-full md:w-80 border-r border-border bg-card flex flex-col shrink-0 hidden md:flex">
        <div className="p-4 border-b border-border bg-muted/20">
          <h2 className="font-bold text-lg tracking-tight">Active Negotiations</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          {MOCK_THREADS.map(thread => (
            <div 
              key={thread.id} 
              onClick={() => setActiveThreadId(thread.id)}
              className={`p-4 border-b border-border cursor-pointer transition-colors ${
                activeThreadId === thread.id ? 'bg-primary/5 border-l-4 border-l-primary' : 'hover:bg-muted/50 border-l-4 border-l-transparent'
              }`}
            >
              <div className="flex justify-between items-start mb-1">
                <span className="font-bold text-sm text-foreground">{thread.bookingRef}</span>
                {thread.unread > 0 && (
                  <span className="bg-primary text-primary-foreground text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {thread.unread}
                  </span>
                )}
              </div>
              <div className="text-xs text-primary font-medium mb-1">{thread.containerRef}</div>
              <div className="text-xs text-muted-foreground truncate">{thread.lastMessage}</div>
            </div>
          ))}
        </div>
      </div>
      
      {/* 2. Center Chat Panel */}
      <div className="flex-1 flex flex-col bg-background/50 relative">
        <div className="p-4 border-b border-border bg-card flex justify-between items-center shadow-sm z-10">
          <div>
            <div className="font-bold text-lg flex items-center">
              {activeThread.bookingRef} <span className="mx-2 text-muted-foreground">|</span> {activeThread.partnerName}
            </div>
            <div className="text-xs text-green-500 font-medium flex items-center mt-1">
              <span className="w-2 h-2 rounded-full bg-green-500 mr-1.5"></span> Partner is Online
            </div>
          </div>
          {/* Mobile toggle for right panel would go here */}
        </div>
        
        <div className="flex-1 p-6 overflow-y-auto space-y-6 scroll-smooth">
          <div className="text-center text-xs text-muted-foreground my-4 bg-muted/30 py-1 px-3 rounded-full w-max mx-auto">
            Today, 10:00 AM
          </div>
          
          {messages.map(msg => (
            <div key={msg.id} className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[70%] xl:max-w-[60%] flex flex-col ${msg.sender === 'me' ? 'items-end' : 'items-start'}`}>
                
                <div className={`rounded-2xl p-3.5 shadow-sm ${
                  msg.sender === 'me' 
                    ? 'bg-primary text-primary-foreground rounded-br-sm' 
                    : 'bg-card border border-border rounded-bl-sm text-foreground'
                }`}>
                  {msg.attachment && (
                    <div className={`flex items-center p-2.5 rounded-lg mb-2 ${msg.sender === 'me' ? 'bg-primary-foreground/20' : 'bg-muted/50 border border-border/50'}`}>
                      <FileText className="w-8 h-8 mr-3 opacity-80" />
                      <div>
                        <div className="font-semibold text-sm truncate">{msg.attachment.name}</div>
                        <div className={`text-xs ${msg.sender === 'me' ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>{msg.attachment.size} • PDF</div>
                      </div>
                    </div>
                  )}
                  <div className="text-[15px] leading-relaxed">{msg.text}</div>
                </div>
                
                <div className="text-[11px] mt-1.5 text-muted-foreground font-medium px-1">
                  {msg.time}
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Attachment preview banner */}
        {hasNewAttachment && (
          <div className="bg-muted/40 p-3 border-t border-border flex items-center justify-between animate-in slide-in-from-bottom-2">
            <div className="flex items-center text-sm font-medium">
              <FileText className="w-4 h-4 mr-2 text-primary" />
              Customs_Declaration.pdf attached
            </div>
            <button onClick={() => setHasNewAttachment(false)} className="text-muted-foreground hover:text-foreground text-xs font-medium">Remove</button>
          </div>
        )}

        {/* Input Bar */}
        <div className="p-4 bg-card border-t border-border">
          <form onSubmit={handleSend} className="flex gap-3 items-end">
            <button 
              type="button" 
              onClick={() => setHasNewAttachment(!hasNewAttachment)}
              className={`p-3 rounded-full transition-colors ${hasNewAttachment ? 'bg-primary/10 text-primary' : 'bg-muted hover:bg-muted/80 text-muted-foreground'}`}
              title="Attach Document"
            >
              <Paperclip className="w-5 h-5" />
            </button>
            <div className="flex-1 relative">
              <input 
                type="text" 
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type your message..."
                className="w-full rounded-full border border-border bg-background py-3 pl-5 pr-12 focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
              />
              <Button type="submit" size="icon" className="absolute right-1.5 top-1.5 rounded-full w-9 h-9">
                <Send className="w-4 h-4 ml-0.5" />
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* 3. Sticky Right Context Panel */}
      <div className="w-80 border-l border-border bg-card hidden xl:block shrink-0 overflow-y-auto">
        <div className="p-6">
          <h3 className="font-bold text-lg mb-6 flex items-center border-b border-border pb-4">
            <Info className="w-5 h-5 mr-2 text-primary" />
            Shipment Context
          </h3>
          
          <div className="space-y-6">
            <div>
              <div className="text-xs text-muted-foreground uppercase font-semibold mb-2">Transport Route</div>
              <Card className="border border-border/50 shadow-sm bg-muted/10">
                <CardContent className="p-4">
                  <div className="flex items-center mb-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center mr-3">
                      {getModeIcon(activeThread.mode)}
                    </div>
                    <span className="font-semibold capitalize">{activeThread.mode} Freight</span>
                  </div>
                  <div className="font-medium text-sm text-foreground">{activeThread.route.split(' → ')[0]}</div>
                  <div className="text-muted-foreground text-xs my-1 pl-1 border-l-2 border-border ml-1">↓</div>
                  <div className="font-medium text-sm text-foreground">{activeThread.route.split(' → ')[1]}</div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-muted/30 p-3 rounded-lg border border-border/50">
                <div className="text-xs text-muted-foreground mb-1">Departure</div>
                <div className="font-semibold text-sm">{new Date(activeThread.departure).toLocaleDateString()}</div>
              </div>
              <div className="bg-muted/30 p-3 rounded-lg border border-border/50">
                <div className="text-xs text-muted-foreground mb-1">Capacity Left</div>
                <div className="font-bold text-sm text-primary">{activeThread.availableCbm}</div>
              </div>
            </div>

            <div>
              <div className="text-xs text-muted-foreground uppercase font-semibold mb-2">Container Details</div>
              <ul className="space-y-2 text-sm bg-muted/30 p-4 rounded-lg border border-border/50">
                <li className="flex justify-between">
                  <span className="text-muted-foreground">Reference</span>
                  <span className="font-medium">{activeThread.containerRef}</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-muted-foreground">Booking ID</span>
                  <span className="font-medium">{activeThread.bookingRef}</span>
                </li>
              </ul>
            </div>

            <Button fullWidth variant="outline" className="border-primary/50 text-primary hover:bg-primary/5">
              <Package className="w-4 h-4 mr-2" />
              Update Cargo Manifest
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <DashboardLayout>
      <Suspense fallback={<div className="flex items-center justify-center h-full"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div></div>}>
        <ChatContent />
      </Suspense>
    </DashboardLayout>
  );
}
