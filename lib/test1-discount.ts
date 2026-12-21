/**
 * Server-only HMAC cookie for the Test 1 80% → R50 discount.
 *
 * The cookie is issued only after the server scores a Code 8 or Code 10
 * Test 1 submission. Checkout reads this cookie; a client cannot unlock
 * R150 by passing a price in the URL.
 *
 * Signing secret, in order:
 *   TEST1_DISCOUNT_SECRET  (optional)
 *   QUIZ_PASS_SECRET       (already used by the welcome-quiz pass)
 *   SUPABASE_SERVICE_ROLE_KEY (already required in production)
 */
import { createHmac, timingSafeEqual } from 'crypto'
import { cookies } from 'next/headers'
import { qualifiesForTest1Discount } from '@/lib/free-test'

export const TEST1_DISCOUNT_COOKIE = 'sk_test1_discount'
export const TEST1_DISCOUNT_HOURS = 7 * 24

function secret(): string {
  return process.env.TEST1_DISCOUNT_SECRET
    || process.env.QUIZ_PASS_SECRET
    || process.env.SUPABASE_SERVICE_ROLE_KEY
    || ''
}

function sign(payload: string): string {
  return createHmac('sha256', secret()).update(`test1-discount:${payload}`).digest('hex')
}

export interface Test1DiscountClaim {
  expiresAt: number
  courseId: number
  score: number
  total: number
}

export function createTest1DiscountToken(claim: Omit<Test1DiscountClaim, 'expiresAt'>): {
  value: string
  maxAgeSeconds: number
  expiresAt: number
} {
  const expiresAt = Date.now() + TEST1_DISCOUNT_HOURS * 60 * 60 * 1000
  const payload = `${expiresAt}.${claim.courseId}.${claim.score}.${claim.total}`
  return {
    value: `${payload}.${sign(payload)}`,
    maxAgeSeconds: TEST1_DISCOUNT_HOURS * 60 * 60,
    expiresAt,
  }
}

export function verifyTest1DiscountToken(token: string | undefined | null): Test1DiscountClaim | null {
  if (!token || !secret()) return null
  const parts = token.split('.')
  if (parts.length !== 5) return null
  const [expiresRaw, courseRaw, scoreRaw, totalRaw, mac] = parts
  const expiresAt = Number(expiresRaw)
  const courseId = Number(courseRaw)
  const score = Number(scoreRaw)
  const total = Number(totalRaw)
  if (!mac || ![expiresAt, courseId, score, total].every(Number.isFinite)) return null
  if (expiresAt <= Date.now()) return null
  if (!qualifiesForTest1Discount(score, total)) return null
  const payload = `${expiresRaw}.${courseRaw}.${scoreRaw}.${totalRaw}`
  const expected = Buffer.from(sign(payload), 'hex')
  const given = Buffer.from(mac, 'hex')
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null
  return { expiresAt, courseId, score, total }
}

export function readTest1DiscountClaim(): Test1DiscountClaim | null {
  try {
    return verifyTest1DiscountToken(cookies().get(TEST1_DISCOUNT_COOKIE)?.value)
  } catch {
    return null
  }
}

export function hasTest1Discount(): boolean {
  return readTest1DiscountClaim() !== null
}
