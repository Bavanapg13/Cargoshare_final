import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ContainerListing } from '@/lib/data';
import { Clock, CheckCircle2, ShieldCheck, X } from 'lucide-react';

interface CheckoutModalProps {
  listing: ContainerListing;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (weight: number, volume: number, price: number, idempotencyKey: string) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ listing, isOpen, onClose, onSuccess }) => {
  const [weight, setWeight] = useState<number>(100);
  const [length, setLength] = useState<number>(1);
  const [width, setWidth] = useState<number>(1);
  const [height, setHeight] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Timer state (15 minutes = 900 seconds)
  const [timeLeft, setTimeLeft] = useState(900);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isOpen && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [isOpen, timeLeft]);

  // Reset timer when opened
  useEffect(() => {
    if (isOpen) setTimeLeft(900);
  }, [isOpen]);

  if (!isOpen) return null;

  const volume = (length * width * height).toFixed(2);
  const basePrice = weight * listing.pricePerKg;
  const portHandling = 50; // Flat fee
  const platformFee = basePrice * 0.025;
  const totalPrice = basePrice + portHandling + platformFee;

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const [idempotencyKey, setIdempotencyKey] = useState<string>('');

  useEffect(() => {
    // Generate UUIDv4 on mount for idempotency
    setIdempotencyKey(crypto.randomUUID());
  }, []);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (weight > listing.availableWeight) {
      alert('Weight exceeds available capacity!');
      return;
    }

    setIsSubmitting(true);
    // Passing control to parent to handle API request and errors
    onSuccess(weight, Number(volume), totalPrice, idempotencyKey);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
      <Card className="w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl border-primary/20 animate-in fade-in zoom-in-95 duration-200">
        {/* Timer Banner */}
        <div className="bg-warning/10 border-b border-warning/20 p-3 flex items-center justify-center text-warning-foreground font-medium sticky top-0 z-10 backdrop-blur-md">
          <Clock className="w-5 h-5 mr-2 animate-pulse" />
          Space reserved for {formatTime(timeLeft)}. Complete checkout soon!
        </div>

        <div className="flex justify-between items-center p-6 pb-2">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Complete Booking</h2>
            <p className="text-muted-foreground text-sm mt-1">{listing.origin} → {listing.destination}</p>
          </div>
          <button onClick={onClose} className="p-2 text-muted-foreground hover:bg-muted rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
            {/* Left: Inputs */}
            <div className="md:col-span-3 space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <span className="bg-primary/10 text-primary w-6 h-6 rounded-full flex items-center justify-center text-sm mr-2">1</span>
                  Cargo Dimensions
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  <Input label="Length (m)" type="number" min="0.1" step="0.1" value={length} onChange={e => setLength(Number(e.target.value))} required />
                  <Input label="Width (m)" type="number" min="0.1" step="0.1" value={width} onChange={e => setWidth(Number(e.target.value))} required />
                  <Input label="Height (m)" type="number" min="0.1" step="0.1" value={height} onChange={e => setHeight(Number(e.target.value))} required />
                </div>
                <div className="mt-2 text-sm text-muted-foreground text-right font-medium">
                  Calculated Volume: <span className="text-foreground">{volume} CBM</span>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <span className="bg-primary/10 text-primary w-6 h-6 rounded-full flex items-center justify-center text-sm mr-2">2</span>
                  Cargo Weight
                </h3>
                <Input 
                  label={`Weight (Max: ${listing.availableWeight} kg)`} 
                  type="number" 
                  min="1" 
                  max={listing.availableWeight} 
                  value={weight} 
                  onChange={e => setWeight(Number(e.target.value))} 
                  required 
                />
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <span className="bg-primary/10 text-primary w-6 h-6 rounded-full flex items-center justify-center text-sm mr-2">3</span>
                  Secure Payment
                </h3>
                <div className="space-y-4 bg-muted/30 p-4 rounded-xl border border-border">
                  <Input label="Card Number" placeholder="0000 0000 0000 0000" />
                  <div className="grid grid-cols-2 gap-4">
                    <Input label="Expiry Date" placeholder="MM/YY" />
                    <Input label="CVC" placeholder="123" type="password" maxLength={3} />
                  </div>
                  <div className="flex items-center text-xs text-muted-foreground mt-2">
                    <ShieldCheck className="w-4 h-4 mr-1 text-green-500" />
                    Payments are securely encrypted and processed by Stripe.
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Summary */}
            <div className="md:col-span-2">
              <div className="bg-muted/50 rounded-xl p-5 border border-border sticky top-20">
                <h3 className="font-semibold mb-4">Cost Breakdown</h3>
                
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Base Freight ({weight} kg)</span>
                    <span className="font-medium">${basePrice.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Port Handling</span>
                    <span className="font-medium">${portHandling.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Platform Service (2.5%)</span>
                    <span className="font-medium">${platformFee.toFixed(2)}</span>
                  </div>
                  
                  <hr className="border-border/60 my-2" />
                  
                  <div className="flex justify-between items-end">
                    <span className="font-semibold text-base">Total Cost</span>
                    <span className="text-2xl font-bold text-primary">${totalPrice.toFixed(2)}</span>
                  </div>
                </div>

                <Button 
                  size="lg" 
                  fullWidth 
                  className="mt-6 font-semibold"
                  onClick={handleBook}
                  disabled={isSubmitting || weight > listing.availableWeight}
                >
                  {isSubmitting ? (
                    <span className="flex items-center">
                      <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
                      Processing...
                    </span>
                  ) : (
                    <span className="flex items-center">
                      <CheckCircle2 className="w-5 h-5 mr-2" />
                      Complete Secure Payment
                    </span>
                  )}
                </Button>
                <p className="text-center text-xs text-muted-foreground mt-3">
                  By clicking this, you agree to CargoShare's terms of service and carrier conditions.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
