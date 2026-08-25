'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Booking } from '@/lib/data';

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/bookings')
      .then(res => res.json())
      .then(data => {
        setBookings(data.bookings || []);
        setLoading(false);
      });
  }, []);

  if (loading) return <div>Loading bookings...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">All Bookings</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>Global Bookings Ledger</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-muted text-muted-foreground uppercase">
                <tr>
                  <th className="p-3">Booking ID</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Origin</th>
                  <th className="p-3">Destination</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {bookings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-muted-foreground">No bookings found</td>
                  </tr>
                ) : (
                  bookings.map(booking => (
                    <tr key={booking.id} className="hover:bg-muted/50">
                      <td className="p-3 font-medium">{booking.id}</td>
                      <td className="p-3">{booking.date}</td>
                      <td className="p-3">{booking.origin}</td>
                      <td className="p-3">{booking.destination}</td>
                      <td className="p-3">
                        <Badge variant={booking.status === 'Paid' || booking.status === 'Completed' ? 'success' : 'warning'}>
                          {booking.status}
                        </Badge>
                      </td>
                      <td className="p-3 text-right font-medium">
                        ${booking.totalPrice.toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
