import { SITE_URL } from './school'

/**
 * lib/contact.ts — WhatsApp purchase contact details + headline price.
 *
 * Paid access is arranged over WhatsApp or via Yoco card payment for R139 →
 * 60 days of full access.
 */
export const WHATSAPP_NUMBER = '27631721259'           // +27 63 172 1259 (payments)
export const WHATSAPP_MESSAGE = "I'm interested in buying the learner's licence course for R180."
export const WHATSAPP_DISCOUNT_MESSAGE = "I scored 80% or higher on Test 1 and would like the R50 discount — R130 instead of R180 for the learner's licence course."
export const WHATSAPP_URL =
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`
export const WHATSAPP_DISCOUNT_URL =
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_DISCOUNT_MESSAGE)}`

/** Support line for checkout / payment queries. */
export const WHATSAPP_QUERIES_NUMBER = '27631721259'   // +27 63 172 1259 (payments)
export const WHATSAPP_QUERIES_MESSAGE = 'Hi, I have a query about my course payment / checkout.'
export const WHATSAPP_QUERIES_URL =
  `https://wa.me/${WHATSAPP_QUERIES_NUMBER}?text=${encodeURIComponent(WHATSAPP_QUERIES_MESSAGE)}`

/** Live online evening study sessions on YouTube. */
export const LIVE_SESSION_URL = `${SITE_URL}/videos`
export const LIVE_SESSION_SCHEDULE = 'Every day, 8pm–9pm'
export const LIVE_SESSION_NOTE = 'Sessions are recorded, so you can catch up if you miss one.'
/** Recording of the live session on YouTube. */
export const LIVE_SESSION_RECORDING_URL = `${SITE_URL}/videos`
export const LIVE_SESSION_RECORDING_FILE_ID = ''

/**
 * Free-access promotion window. During [FREE_PROMO_FROM, FREE_PROMO_UNTIL)
 * the entire course (practice tests, Live Notes, Road Rules, Resources,
 * Videos) is unlocked for EVERYONE — no payment required. Outside the
 * window it auto-reverts to the normal paid model.
 *
 * - FREE_PROMO_FROM  = '' → promo is open the moment the deploy lands
 * - FREE_PROMO_UNTIL = '' → promo is disabled entirely
 * - Both set        → the promo activates automatically at FROM and
 *                     shuts down at UNTIL, no code change needed.
 */
export const FREE_PROMO_FROM  = ''                            // open now
export const FREE_PROMO_UNTIL = '2026-11-07T13:11:00+02:00'  // 25-min test window from 12:46 SAST; then paid model resumes

/**
 * Card payments (Yoco Checkout) switch on by themselves once the Yoco keys
 * are set in the environment; until then customers pay via WhatsApp.
 *
 *  - NEXT_PUBLIC_YOCO_PUBLIC_KEY  pk_test_… or pk_live_… (shows the card button)
 *  - YOCO_SECRET_KEY              the matching sk_ key (server only)
 *  - YOCO_WEBHOOK_SECRET          from the Yoco webhook (server only)
 *
 * TEST keys never take payments on the production site, where anyone using
 * Yoco's public test card would otherwise get paid access for free. Put test
 * keys on Preview (and .env.local); put the live pair on Production.
 * Set NEXT_PUBLIC_PAYMENTS_PAUSED=true to switch card payments off by hand.
 */
const YOCO_PUBLIC_KEY = process.env.NEXT_PUBLIC_YOCO_PUBLIC_KEY ?? ''
const ON_PRODUCTION = process.env.NEXT_PUBLIC_VERCEL_ENV === 'production'
export const PAYMENTS_PAUSED =
  process.env.NEXT_PUBLIC_PAYMENTS_PAUSED === 'true' ||
  !YOCO_PUBLIC_KEY ||
  (ON_PRODUCTION && YOCO_PUBLIC_KEY.startsWith('pk_test_'))

export function isFreePromoActive(): boolean {
  if (!FREE_PROMO_UNTIL) return false
  const now = Date.now()
  const from = FREE_PROMO_FROM ? Date.parse(FREE_PROMO_FROM) : 0
  const until = Date.parse(FREE_PROMO_UNTIL)
  return now >= from && now < until
}

/** Standard price for full access. */
export const ACCESS_PRICE = 'R180'
export const ACCESS_PRICE_CENTS = 18000           // R180.00 in ZAR cents (Yoco)
/** Price after a verified 80%+ score on Code 8 or Code 10 Test 1. */
export const ACCESS_DISCOUNT_PRICE = 'R130'
export const ACCESS_DISCOUNT_PRICE_CENTS = 13000  // R130.00 in ZAR cents (Yoco)
/**
 * Every price we have ever charged for full access, in cents. A checkout is
 * created at the price current at that moment, but may be PAID after a price
 * change deploys (buyer opens checkout, pays a few minutes later). Verifying
 * against the current price alone rejected those genuine payments. Add the
 * old price here whenever ACCESS_PRICE_CENTS changes.
 */
export const ACCEPTED_ACCESS_PRICES_CENTS: readonly number[] = [
  ACCESS_PRICE_CENTS, ACCESS_DISCOUNT_PRICE_CENTS, 20000, 15000, 12900, 9900, 13900,
]
export const ACCESS_PRICE_ORIGINAL = 'R180'       // shown struck-through when the Test 1 discount applies
export const ACCESS_DISCOUNT_LABEL = 'Save R50'   // (R180 − R130); about 28% off
/**
 * How long one full-access purchase lasts.
 *
 * Changing this only affects checkouts created from now on. A checkout
 * carries its own durationDays in its Yoco metadata, and checkoutDurationDays()
 * in lib/payments.ts prefers that, so anyone who bought at the old length
 * still gets the length they paid for even if their payment is applied later.
 */
export const ACCESS_DURATION_DAYS = 30

/**
 * The window customers were buying before it was shortened. Anyone who had
 * already paid keeps this on every future purchase — see lib/entitlement.ts.
 */
export const LEGACY_ACCESS_DURATION_DAYS = 60

/**
 * The moment the shorter window took effect.
 *
 * SET THIS TO THE DATE THIS ACTUALLY GOES LIVE. Anyone whose first payment
 * predates it is treated as being on the old plan and keeps the longer
 * window. Because the shorter window does not exist until this ships, every
 * payment before that moment was by definition made on the old plan, so a
 * cutover equal to the deploy date classifies everyone correctly.
 *
 * Setting it EARLIER than the deploy date is the harmful mistake: customers
 * who bought the long plan in the gap would be renewed on the short one.
 *
 * ⚠️ BUMP THIS TO THE EXACT GO-LIVE DAY WHEN YOU MERGE THIS STACK TO main.
 * It is deliberately set to a forward date so that, until it ships, every
 * live purchase (still the 60-day plan in production) stays grandfathered.
 * A date slightly after deploy is safe — at worst a few brand-new buyers get
 * the longer window. A date before deploy is NOT safe: it short-changes real
 * 60-day customers, which is the mistake this guard exists to prevent.
 */
export const LEGACY_PLAN_CUTOVER = '2026-09-15T00:00:00+02:00'
