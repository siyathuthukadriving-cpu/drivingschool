import { NextResponse } from 'next/server'
import { readTest1DiscountClaim } from '@/lib/test1-discount'
import { DISCOUNT_ACCESS_PRICE_CENTS, STANDARD_ACCESS_PRICE_CENTS } from '@/lib/free-test'

export const dynamic = 'force-dynamic'

export async function GET() {
  const claim = readTest1DiscountClaim()
  return NextResponse.json({
    active: Boolean(claim),
    expiresAt: claim?.expiresAt ?? null,
    priceCents: claim ? DISCOUNT_ACCESS_PRICE_CENTS : STANDARD_ACCESS_PRICE_CENTS,
  }, {
    headers: { 'Cache-Control': 'no-store' },
  })
}
