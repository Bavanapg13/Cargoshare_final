import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { Booking } from '@/lib/data';

// Simulated Mutex Lock for anti-double booking
let isProcessingBooking = false;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const traderId = searchParams.get('traderId');
  const lspId = searchParams.get('lspId');
  
  let bookings = db.bookings;
  
  if (traderId) {
    bookings = bookings.filter(b => b.traderId === traderId);
  }
  if (lspId) {
    bookings = bookings.filter(b => b.lspId === lspId);
  }
  
  return NextResponse.json({ bookings });
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const { idempotencyKey, listingId, traderId, weight, volume, totalPrice } = data;

    // 1. Idempotency Check
    if (idempotencyKey && db.idempotencyCache.has(idempotencyKey)) {
      console.log(`[Idempotency] Returning cached response for key: ${idempotencyKey}`);
      return NextResponse.json(db.idempotencyCache.get(idempotencyKey));
    }

    // 2. Concurrency Lock (Mutex)
    if (isProcessingBooking) {
      return NextResponse.json({ error: 'System busy processing another transaction. Please retry in a moment.' }, { status: 429 });
    }
    isProcessingBooking = true;

    try {
      const listing = db.listings.find(l => l.id === listingId);
      if (!listing) throw new Error('Listing not found');

      // Strict casting to float to prevent injection/manipulation
      const reqWeight = parseFloat(weight);
      const reqVolume = parseFloat(volume);

      // Logistics Validation Fail-safes
      if (reqWeight > 28000) {
        return NextResponse.json({ error: 'Payload exceeds standard legal trailer limits (28,000 kg).' }, { status: 400 });
      }

      // Explicit re-verification (Anti-Double Booking)
      if (listing.availableWeight < reqWeight || listing.availableVolume < reqVolume) {
        return NextResponse.json({ error: 'The requested container space was filled by another transaction. Please refresh.' }, { status: 409 });
      }

      const newBooking: Booking = {
        id: `b${db.bookings.length + 1}`,
        listingId: listingId,
        traderId: traderId,
        lspId: listing.lspId,
        status: 'Escrow Held', 
        weight: reqWeight,
        volume: reqVolume,
        totalPrice: parseFloat(totalPrice),
        date: new Date().toISOString().split('T')[0],
        origin: listing.origin,
        destination: listing.destination
      };
      
      // Permanently lock inventory
      listing.availableWeight -= reqWeight;
      listing.availableVolume -= reqVolume;
      
      if (listing.availableWeight <= 0 || listing.availableVolume <= 0) {
        listing.status = 'Booked Out';
      } else if (listing.availableWeight < 1000 || listing.availableVolume < 5) {
        listing.status = 'Almost Full';
      }
      
      db.bookings.push(newBooking);

      const responsePayload = { booking: newBooking };

      // Cache the response safely
      if (idempotencyKey) {
        db.idempotencyCache.set(idempotencyKey, responsePayload);
      }

      return NextResponse.json(responsePayload);
    } finally {
      // Release mutex lock
      isProcessingBooking = false;
    }
  } catch (error) {
    isProcessingBooking = false; // ensure release on hard error
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
