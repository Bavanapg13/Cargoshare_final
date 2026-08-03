import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { ContainerListing } from '@/lib/data';

export async function POST() {
  try {
    const mockRoutes: Partial<ContainerListing>[] = [
      { origin: 'Port of Shanghai (CN)', destination: 'Port of Rotterdam (NL)', mode: 'ship', containerType: 'Standard', containerSize: '40ft High Cube', totalVolume: 40, availableVolume: 8, totalWeight: 25000, availableWeight: 5000, pricePerKg: 1.2 },
      { origin: 'Chhatrapati Shivaji Hub (IN)', destination: 'Frankfurt Airport (DE)', mode: 'air', containerType: 'Air Pallet', containerSize: 'LD3', totalVolume: 4.5, availableVolume: 1.2, totalWeight: 1588, availableWeight: 400, pricePerKg: 12.5 },
      { origin: 'Los Angeles (US)', destination: 'Tokyo (JP)', mode: 'ship', containerType: 'Refrigerated', containerSize: '20ft', totalVolume: 33, availableVolume: 18, totalWeight: 20000, availableWeight: 10000, pricePerKg: 3.0 },
      { origin: 'Berlin Rail Terminal (DE)', destination: 'Warsaw Hub (PL)', mode: 'rail', containerType: 'Standard', containerSize: '40ft', totalVolume: 40, availableVolume: 5, totalWeight: 25000, availableWeight: 3000, pricePerKg: 0.8 },
      { origin: 'Dubai (AE)', destination: 'London Heathrow (UK)', mode: 'air', containerType: 'Air Container', containerSize: 'LD6', totalVolume: 8.9, availableVolume: 4.0, totalWeight: 3175, availableWeight: 1500, pricePerKg: 15.0 },
      { origin: 'Singapore (SG)', destination: 'Sydney (AU)', mode: 'ship', containerType: 'Standard', containerSize: '40ft High Cube', totalVolume: 40, availableVolume: 30, totalWeight: 25000, availableWeight: 20000, pricePerKg: 1.5 },
      { origin: 'Hamburg (DE)', destination: 'Paris (FR)', mode: 'road', containerType: 'Dry Van', containerSize: '53ft', totalVolume: 50, availableVolume: 25, totalWeight: 20000, availableWeight: 10000, pricePerKg: 0.5 },
      { origin: 'Shenzhen (CN)', destination: 'New York (US)', mode: 'ship', containerType: 'Refrigerated', containerSize: '40ft High Cube', totalVolume: 40, availableVolume: 12, totalWeight: 25000, availableWeight: 8000, pricePerKg: 2.8 }
    ];

    // Use the first approved LSP as the dummy owner
    const approvedLsp = db.users.find(u => u.role === 'lsp' && u.status === 'approved') || db.users[1];

    const lspNames = ["Maersk Logistics", "DHL Global Forwarding", "Kuehne+Nagel"];

    const newSeedListings = mockRoutes.map((route, index) => {
      // Random date between 3 and 10 days in the future
      const futureDays = Math.floor(Math.random() * 8) + 3;
      const departureDate = new Date();
      departureDate.setDate(departureDate.getDate() + futureDays);
      
      const randomLspName = lspNames[index % lspNames.length];

      return {
        ...route,
        id: `CS-MSK-${Math.floor(1000 + Math.random() * 9000)}`,
        lspId: approvedLsp?.id || 'u2',
        lspName: randomLspName,
        lspVerified: true,
        departureDate: departureDate.toISOString().split('T')[0],
        estimatedTransitTime: 'TBD',
        status: 'Available'
      };
    }) as ContainerListing[];

    db.listings.push(...newSeedListings);

    return NextResponse.json({ success: true, seededCount: newSeedListings.length });
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
