import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const pendingLSPs = db.users.filter(u => u.role === 'lsp' && u.status === 'pending');
    const approvedLSPsCount = db.users.filter(u => u.role === 'lsp' && u.status === 'approved').length;
    const tradersCount = db.users.filter(u => u.role === 'trader').length;

    const totalEscrow = db.bookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
    
    const grossCBM = db.listings.reduce((sum, l) => sum + (l.totalVolume || 0), 0);
    const availableCBM = db.listings.reduce((sum, l) => sum + (l.availableVolume || 0), 0);
    const occupiedCBM = grossCBM - availableCBM;
    const utilizationRate = grossCBM > 0 ? (occupiedCBM / grossCBM) * 100 : 0;

    return NextResponse.json({
      pendingLSPs,
      stats: {
        totalEscrow,
        utilizationRate: utilizationRate.toFixed(1),
        approvedLSPsCount,
        tradersCount
      }
    });
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
