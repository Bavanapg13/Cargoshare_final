import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) return NextResponse.json({ error: 'Missing ID' }, { status: 400 });

  const userIndex = db.users.findIndex(u => u.id === id);
  if (userIndex > -1) {
    db.users[userIndex].status = 'approved';
    return NextResponse.json({ success: true, user: db.users[userIndex] });
  }

  return NextResponse.json({ error: 'User not found' }, { status: 404 });
}
