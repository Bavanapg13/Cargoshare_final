'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ContainerListing } from '@/lib/data';
import { useAuth } from '@/lib/store';
import { CheckoutModal } from '@/components/ui/CheckoutModal';
import { Search, Ship, Plane, Truck, Train, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default function MarketplacePage() {
  const [listings, setListings] = useState<ContainerListing[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  
  // Filters state
  const [originFilter, setOriginFilter] = useState('');
  const [destinationFilter, setDestinationFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [modeFilter, setModeFilter] = useState('');

  // Checkout Modal State
  const [selectedListing, setSelectedListing] = useState<ContainerListing | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  useEffect(() => {
    fetch('/api/listings')
      .then(res => res.json())
      .then(data => {
        setListings(data.listings || []);
        setLoading(false);
      });
  }, []);

  const filteredListings = listings.filter(l => {
    const matchesOrigin = l.origin.toLowerCase().includes(originFilter.toLowerCase());
    const matchesDestination = l.destination.toLowerCase().includes(destinationFilter.toLowerCase());
    const matchesDate = dateFilter ? l.departureDate >= dateFilter : true;
    const matchesMode = modeFilter ? l.mode === modeFilter : true;
    return matchesOrigin && matchesDestination && matchesDate && matchesMode;
  });

  const getModeIcon = (mode: string) => {
    switch (mode) {
      case 'ship': return <Ship className="w-6 h-6" />;
      case 'air': return <Plane className="w-6 h-6" />;
      case 'road': return <Truck className="w-6 h-6" />;
      case 'rail': return <Train className="w-6 h-6" />;
      default: return <Truck className="w-6 h-6" />;
    }
  };

  const handleBookSpace = (listing: ContainerListing) => {
    if (!user || user.role !== 'trader') {
      // Redirect to login or show alert
      alert("Please login as a Trader to book space.");
      return;
    }
    setSelectedListing(listing);
    setIsCheckoutOpen(true);
  };

  const handleCheckoutSuccess = async (weight: number, volume: number, price: number, idempotencyKey: string) => {
    if (!selectedListing || !user) return;
    
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          listingId: selectedListing.id,
          traderId: user.id,
          weight,
          volume,
          totalPrice: price,
          idempotencyKey
        }),
      });

      if (res.ok) {
        setIsCheckoutOpen(false);
        setBookingSuccess(true);
        // Remove booked amount from local state for immediate feedback
        setListings(listings.map(l => 
          l.id === selectedListing.id 
            ? { ...l, availableWeight: l.availableWeight - weight, availableVolume: l.availableVolume - volume } 
            : l
        ));
      } else if (res.status === 409) {
        const errorData = await res.json();
        alert(errorData.error || 'The requested container space was filled by another transaction. Please refresh.');
        setIsCheckoutOpen(false);
        // Reload to sync latest capacity state
        window.location.reload();
      } else {
        const errorData = await res.json();
        alert(errorData.error || 'Booking failed to save on server');
        setIsCheckoutOpen(false);
      }
    } catch (error) {
      console.error(error);
      alert('Network error during checkout. Please try again.');
    }
  };

  if (loading) return <div className="p-12 text-center flex flex-col items-center justify-center h-full"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mb-4"></div> Loading marketplace...</div>;

  if (bookingSuccess) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-4 bg-muted/20">
        <Card className="w-full max-w-md text-center p-8 shadow-xl animate-in fade-in zoom-in-95">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">✓</div>
          <h2 className="text-2xl font-bold mb-2">Booking Confirmed!</h2>
          <p className="text-muted-foreground mb-6">
            Your space has been successfully booked. An invoice has been generated.
          </p>
          <div className="flex space-x-4">
            <Link href="/trader/dashboard" className="flex-1">
              <Button fullWidth>Go to Dashboard</Button>
            </Link>
            <Button variant="outline" className="flex-1" onClick={() => setBookingSuccess(false)}>Book More</Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-muted/10 overflow-y-auto">
      {selectedListing && (
        <CheckoutModal 
          isOpen={isCheckoutOpen} 
          listing={selectedListing} 
          onClose={() => setIsCheckoutOpen(false)} 
          onSuccess={handleCheckoutSuccess} 
        />
      )}

      {/* Top Search Filter Bar */}
      <div className="bg-card border-b border-border p-4 md:px-8 shadow-sm z-10 sticky top-0">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full relative">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 block">Origin Hub</label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input 
                placeholder="City or Port" 
                className="w-full h-10 pl-9 pr-3 rounded-md border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                value={originFilter}
                onChange={(e) => setOriginFilter(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex-1 w-full relative">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 block">Destination Port</label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input 
                placeholder="City or Port" 
                className="w-full h-10 pl-9 pr-3 rounded-md border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                value={destinationFilter}
                onChange={(e) => setDestinationFilter(e.target.value)}
              />
            </div>
          </div>

          <div className="flex-1 w-full">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 block">Shipping Window</label>
            <input 
              type="date"
              className="w-full h-10 px-3 rounded-md border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
          </div>

          <div className="flex-1 w-full">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 block">Transport Mode</label>
            <select 
              className="w-full h-10 px-3 rounded-md border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value)}
            >
              <option value="">All Modes</option>
              <option value="ship">Sea</option>
              <option value="air">Air</option>
              <option value="road">Road</option>
              <option value="rail">Rail</option>
            </select>
          </div>

          <Button variant="outline" className="h-10 px-6 shrink-0" onClick={() => { setOriginFilter(''); setDestinationFilter(''); setDateFilter(''); setModeFilter(''); }}>
            Reset
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto w-full p-4 md:p-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight">Available Container Space</h1>
          <p className="text-muted-foreground mt-1">Showing {filteredListings.length} matching routes</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredListings.map(listing => {
            const cbmPercentage = Math.round(((listing.totalVolume - listing.availableVolume) / listing.totalVolume) * 100);
            
            return (
              <Card key={listing.id} className="hover:shadow-lg transition-all hover:border-primary/50 group overflow-hidden bg-card flex flex-col h-full">
                <CardContent className="p-0 flex flex-col h-full">
                  {/* Top Header */}
                  <div className="p-5 border-b border-border bg-muted/20 flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                      <div className="bg-primary/10 text-primary p-2 rounded-lg">
                        {getModeIcon(listing.mode)}
                      </div>
                      <div>
                        <div className="font-bold text-lg flex items-center">
                          {listing.lspName}
                          {listing.lspVerified && <span title="Verified Provider"><ShieldCheck className="w-4 h-4 text-green-500 ml-1.5" /></span>}
                        </div>
                        <div className="text-sm text-muted-foreground">{listing.containerType} ({listing.containerSize})</div>
                      </div>
                    </div>
                    <Badge variant={listing.status === 'Available' ? 'success' : 'warning'}>
                      {listing.status}
                    </Badge>
                  </div>

                  {/* Route & Details */}
                  <div className="p-5 flex-1">
                    <div className="flex justify-between items-center mb-6">
                      <div className="flex-1">
                        <div className="text-xs text-muted-foreground uppercase font-semibold mb-1">Origin</div>
                        <div className="font-medium text-lg leading-tight">{listing.origin}</div>
                      </div>
                      <div className="px-4 text-muted-foreground">→</div>
                      <div className="flex-1 text-right">
                        <div className="text-xs text-muted-foreground uppercase font-semibold mb-1">Destination</div>
                        <div className="font-medium text-lg leading-tight">{listing.destination}</div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm mb-6 bg-muted/10 rounded-lg p-4">
                      <div>
                        <span className="text-muted-foreground block text-xs uppercase">Departure</span>
                        <span className="font-medium">{new Date(listing.departureDate).toLocaleDateString()}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-xs uppercase">Transit Time</span>
                        <span className="font-medium">{listing.estimatedTransitTime}</span>
                      </div>
                    </div>

                    {/* Capacity Progress Bar */}
                    <div className="mb-2">
                      <div className="flex justify-between text-sm mb-1.5">
                        <span className="font-medium">Remaining Capacity</span>
                        <span className="text-muted-foreground">{listing.availableVolume.toFixed(1)} CBM / {listing.totalVolume.toFixed(1)} CBM Available</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2.5 overflow-hidden">
                        <div 
                          className={`h-2.5 rounded-full ${cbmPercentage > 85 ? 'bg-red-500' : cbmPercentage > 60 ? 'bg-warning' : 'bg-green-500'}`} 
                          style={{ width: `${cbmPercentage}%` }}
                        ></div>
                      </div>
                      <div className="text-xs text-muted-foreground mt-1.5 text-right">
                        {cbmPercentage}% Filled
                      </div>
                    </div>
                  </div>
                  
                  {/* Bottom Action Bar */}
                  <div className="p-5 pt-0 mt-auto flex items-center justify-between border-t border-border bg-muted/10 rounded-b-xl">
                    <div className="py-4">
                      <div className="text-2xl font-bold text-primary">${listing.pricePerKg}</div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wider">per kg</div>
                    </div>
                    <Button size="lg" className="px-8 shadow-md" onClick={() => handleBookSpace(listing)}>
                      Book Space
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
          
          {filteredListings.length === 0 && (
            <div className="col-span-full py-16 text-center text-muted-foreground bg-card border border-border rounded-xl">
              <Search className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <h3 className="text-xl font-semibold text-foreground mb-2">No matching space found</h3>
              <p>Try adjusting your filters or checking back later.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
