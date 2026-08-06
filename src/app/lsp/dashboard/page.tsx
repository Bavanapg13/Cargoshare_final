'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ContainerListing, Booking } from '@/lib/data';
import { useAuth } from '@/lib/store';
import Link from 'next/link';
import { Package, Activity, Boxes, Clock, Plus, X, BoxSelect, CheckSquare } from 'lucide-react';

export default function LspDashboardPage() {
  const { user } = useAuth();
  const [listings, setListings] = useState<ContainerListing[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Sidebar State
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [newListing, setNewListing] = useState({
    origin: '', destination: '', departureDate: '', mode: 'ship', containerType: 'Standard', containerSize: '20ft', totalVolume: 33, totalWeight: 20000, pricePerKg: 1.5
  });

  useEffect(() => {
    if (user) {
      Promise.all([
        fetch(`/api/listings?lspId=${user.id}`).then(res => res.json()),
        fetch(`/api/bookings?lspId=${user.id}`).then(res => res.json())
      ]).then(([listingsData, bookingsData]) => {
        setListings(listingsData.listings || []);
        setBookings(bookingsData.bookings || []);
        setLoading(false);
      });
    }
  }, [user]);

  const handleToggleStatus = (bookingId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'Confirmed' ? 'Received at Hub' : 
                       currentStatus === 'Received at Hub' ? 'Inspected' : 
                       currentStatus === 'Inspected' ? 'Completed' : 'Confirmed';
    
    setBookings(bookings.map(b => b.id === bookingId ? { ...b, status: nextStatus as any } : b));
  };

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    const payload = {
      ...newListing,
      lspId: user.id,
      lspName: user.companyName,
      availableVolume: newListing.totalVolume,
      availableWeight: newListing.totalWeight,
      estimatedTransitTime: 'TBD'
    };

    const res = await fetch('/api/listings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      const { listing } = await res.json();
      setListings([...listings, listing]);
      setIsSidebarOpen(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-full"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mb-4"></div></div>;

  if (user?.status === 'pending') {
    return (
      <div className="flex-1 flex items-center justify-center p-4 bg-muted/10 h-[calc(100vh-4rem)]">
        <Card className="w-full max-w-lg text-center p-10 shadow-2xl animate-in fade-in duration-500">
          <div className="w-24 h-24 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <Clock className="w-12 h-12" />
          </div>
          <h1 className="text-3xl font-bold mb-3 tracking-tight">Application Received</h1>
          <p className="text-muted-foreground mb-8 text-lg">
            Your data is undergoing automated quality checks. Your dashboard will remain locked pending a physical facility and asset yard inspection by a local field agent.
          </p>
          <div className="inline-flex items-center bg-warning/20 text-warning-foreground px-4 py-2 rounded-full font-medium mb-8 border border-warning/30 shadow-sm">
            <Clock className="w-4 h-4 mr-2" />
            Status: Pending Physical Inspection
          </div>

          <div className="pt-6 border-t border-border mt-2">
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-3">Developer Tools</p>
            <Button 
              variant="outline" 
              className="border-dashed border-primary/50 text-primary hover:bg-primary/5"
              onClick={async () => {
                // In a real app, this would be an admin-only endpoint
                // For this prototype, we'll update the mock user state and reload
                try {
                  await fetch(`/api/auth/approve?id=${user.id}`, { method: 'POST' });
                  window.location.reload();
                } catch (e) {
                  console.error(e);
                }
              }}
            >
              Simulate Passed Admin Inspection & Data Verification
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const totalCBM = listings.reduce((sum, l) => sum + l.totalVolume, 0);
  const pendingShipments = bookings.filter(b => b.status === 'Confirmed' || b.status === 'Requested').length;

  return (
    <div className="flex h-[calc(100vh-4rem)] relative overflow-hidden">
      
      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">LSP Command Center</h1>
            <p className="text-muted-foreground text-sm">{user?.companyName} - Manage your active fleets, allocations, and manifests.</p>
          </div>
          <Button onClick={() => setIsSidebarOpen(true)} className="shadow-md">
            <Plus className="w-4 h-4 mr-2" />
            List New Container Space
          </Button>
        </div>

        {/* Modern Analytic Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg border-0">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-blue-100 font-medium mb-1">Active Containers</div>
                  <div className="text-4xl font-bold">{listings.length}</div>
                </div>
                <div className="bg-white/20 p-3 rounded-xl">
                  <Package className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-indigo-500 to-indigo-600 text-white shadow-lg border-0">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-indigo-100 font-medium mb-1">Total Allocated CBM</div>
                  <div className="text-4xl font-bold">{totalCBM.toFixed(0)}</div>
                </div>
                <div className="bg-white/20 p-3 rounded-xl">
                  <Boxes className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-amber-500 to-amber-600 text-white shadow-lg border-0">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-amber-100 font-medium mb-1">Pending Shipments</div>
                  <div className="text-4xl font-bold">{pendingShipments}</div>
                </div>
                <div className="bg-white/20 p-3 rounded-xl">
                  <Activity className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Live Manifest Table */}
        <Card className="shadow-md border-border/50">
          <CardHeader className="border-b border-border bg-muted/10 pb-4">
            <CardTitle className="text-xl flex items-center">
              <BoxSelect className="w-5 h-5 mr-2 text-primary" />
              Live Cargo Manifest
            </CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/30">
                <tr>
                  <th className="px-6 py-4 font-semibold">Booking Ref</th>
                  <th className="px-6 py-4 font-semibold">Route</th>
                  <th className="px-6 py-4 font-semibold">Allocation</th>
                  <th className="px-6 py-4 font-semibold">Current Status</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                      No active cargo manifests found.
                    </td>
                  </tr>
                ) : (
                  bookings.map(booking => (
                    <tr key={booking.id} className="border-b border-border hover:bg-muted/10 transition-colors">
                      <td className="px-6 py-4 font-medium">#{booking.id.toUpperCase()}</td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-foreground">{booking.origin}</div>
                        <div className="text-xs text-muted-foreground">to {booking.destination}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold">{booking.volume} CBM</div>
                        <div className="text-xs text-muted-foreground">{booking.weight} kg</div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={
                          booking.status === 'Completed' ? 'success' : 
                          booking.status === 'Paid' ? 'default' : 
                          booking.status === 'Confirmed' ? 'info' : 'warning'
                        }>
                          {booking.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end space-x-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleToggleStatus(booking.id, booking.status)}
                            disabled={booking.status === 'Completed'}
                          >
                            <CheckSquare className="w-4 h-4 mr-1.5" />
                            Update Status
                          </Button>
                          <Link href={`/chat?bookingRef=BKG-${booking.id.toUpperCase()}&containerRef=CS-CTN-MOCK`}>
                            <Button variant="secondary" size="sm">
                              Chat
                            </Button>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Sidebar Form Overlay */}
      {isSidebarOpen && (
        <div className="absolute inset-y-0 right-0 w-full md:w-[450px] bg-card border-l border-border shadow-2xl z-40 animate-in slide-in-from-right-full duration-300 flex flex-col">
          <div className="p-6 border-b border-border bg-muted/10 flex justify-between items-center">
            <h2 className="text-xl font-bold tracking-tight">List New Container</h2>
            <button onClick={() => setIsSidebarOpen(false)} className="p-2 hover:bg-muted rounded-full transition-colors text-muted-foreground">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6">
            <form id="listing-form" onSubmit={handleCreateListing} className="space-y-5">
              <div className="space-y-4 bg-muted/10 p-4 rounded-xl border border-border">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">Route Details</h3>
                <Input label="Origin Hub" value={newListing.origin} onChange={e => setNewListing({...newListing, origin: e.target.value})} required />
                <Input label="Destination Port" value={newListing.destination} onChange={e => setNewListing({...newListing, destination: e.target.value})} required />
                <Input label="Departure Date" type="date" value={newListing.departureDate} onChange={e => setNewListing({...newListing, departureDate: e.target.value})} required />
              </div>

              <div className="space-y-4 bg-muted/10 p-4 rounded-xl border border-border">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">Container Specs</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium mb-1 block">Mode</label>
                    <select className="w-full h-10 px-3 rounded-md border border-border bg-background text-sm" value={newListing.mode} onChange={e => setNewListing({...newListing, mode: e.target.value})}>
                      <option value="ship">Sea Freight</option>
                      <option value="air">Air Freight</option>
                      <option value="road">Road Freight</option>
                      <option value="rail">Rail Freight</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium mb-1 block">Type</label>
                    <select className="w-full h-10 px-3 rounded-md border border-border bg-background text-sm" value={newListing.containerType} onChange={e => setNewListing({...newListing, containerType: e.target.value})}>
                      <option value="Standard">Standard</option>
                      <option value="High Cube">High Cube</option>
                      <option value="Refrigerated">Refrigerated</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Input label="Total Volume (CBM)" type="number" value={newListing.totalVolume} onChange={e => setNewListing({...newListing, totalVolume: Number(e.target.value)})} required />
                  <Input label="Total Weight (kg)" type="number" value={newListing.totalWeight} onChange={e => setNewListing({...newListing, totalWeight: Number(e.target.value)})} required />
                </div>
              </div>

              <div className="space-y-4 bg-muted/10 p-4 rounded-xl border border-border">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">Pricing</h3>
                <Input label="Price per kg (USD)" type="number" step="0.1" value={newListing.pricePerKg} onChange={e => setNewListing({...newListing, pricePerKg: Number(e.target.value)})} required />
              </div>
            </form>
          </div>

          <div className="p-6 border-t border-border bg-card">
            <Button type="submit" form="listing-form" fullWidth size="lg" className="shadow-md">
              Publish Listing
            </Button>
          </div>
        </div>
      )}
      
      {/* Backdrop for sidebar */}
      {isSidebarOpen && (
        <div className="absolute inset-0 bg-background/50 backdrop-blur-sm z-30" onClick={() => setIsSidebarOpen(false)}></div>
      )}
    </div>
  );
}
