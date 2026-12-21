import Link from 'next/link'
import BuyAccessButton from '@/components/BuyAccessButton'
import FreeTest1Ctas from '@/components/FreeTest1Ctas'
import { createClient } from '@/lib/supabase-server'
import { createAdminClient } from '@/lib/supabase-admin'
import { accessDurationDaysFor } from '@/lib/entitlement'
import {
  WHATSAPP_URL, WHATSAPP_DISCOUNT_URL, WHATSAPP_QUERIES_URL, PAYMENTS_PAUSED, ACCESS_PRICE, ACCESS_PRICE_ORIGINAL,
  ACCESS_DISCOUNT_PRICE, ACCESS_DISCOUNT_LABEL, ACCESS_DURATION_DAYS,
} from '@/lib/contact'
import { hasTest1Discount } from '@/lib/test1-discount'
import { SITE_URL } from '@/lib/school'

export const metadata = {
  title: 'Get Full Access — K53 Learner\'s',
  description: 'Unlock unlimited K53 practice tests, Live Notes, resources and videos.',
  alternates: { canonical: `${SITE_URL}/pricing` },
}

export const dynamic = 'force-dynamic'

const FEATURES = [
  'Unlimited timed practice tests (Code 8 & Code 10, 11 & 14)',
  'Full Live Notes — Road Signs Manual + Rules of the Road',
  'All study resources & PDFs',
  'All study videos',
  'Full answer explanations',
]

const productSchema = {
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: 'Sathuthuka K53 Full Access',
  description: `Unlimited K53 practice tests, study notes, resources and videos for ${ACCESS_DURATION_DAYS} days.`,
  brand: { '@type': 'Brand', name: 'Sathuthuka' },
  url: `${SITE_URL}/pricing`,
  offers: {
    '@type': 'Offer',
    url: `${SITE_URL}/pricing`,
    priceCurrency: 'ZAR',
    price: '180.00',
    availability: 'https://schema.org/InStock',
  },
}

/**
 * Resolved per visitor, because a customer grandfathered onto the old plan
 * buys a longer window than the current standard one and must see the window
 * they will actually get. Anonymous visitors, and anyone whose lookup fails,
 * see the standard offer.
 *
 * The product schema above deliberately keeps the standard window: that is
 * the public offer, and it must not vary by who is reading the page.
 */
async function resolveDurationDays(): Promise<number> {
  try {
    const { data: { user } } = await createClient().auth.getUser()
    if (!user) return ACCESS_DURATION_DAYS
    return await accessDurationDaysFor(createAdminClient(), user.id)
  } catch {
    return ACCESS_DURATION_DAYS
  }
}

export default async function PricingPage({
  searchParams,
}: {
  searchParams?: { account?: string }
}) {
  const isPrequalified = searchParams?.account === 'prequalified'
  const durationDays = await resolveDurationDays()
  const discountActive = hasTest1Discount()
  const payablePrice = discountActive ? ACCESS_DISCOUNT_PRICE : ACCESS_PRICE
  const whatsappHref = discountActive ? WHATSAPP_DISCOUNT_URL : WHATSAPP_URL

  return (
    <main className="bg-gray-50 min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
      <div className="bg-brand-700 text-white py-14 px-4 text-center">
        <span className="text-xs font-bold tracking-widest uppercase text-brand-200 block mb-3">Sathuthuka</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold mb-3 leading-tight">Prepare to Pass Your K53 the First Time</h1>
        <p className="text-brand-100 text-base sm:text-lg max-w-xl mx-auto">
          Code 8 Test 1 and Code 10, 11 &amp; 14 Test 1 are free. Unlock everything for{' '}
          {discountActive && <span className="line-through opacity-60 mr-1">{ACCESS_PRICE_ORIGINAL}</span>}
          <span className="font-extrabold text-white">{payablePrice}</span>.
        </p>
        {discountActive && (
          <span className="inline-block mt-3 bg-yellow-300 text-brand-900 text-xs font-extrabold tracking-wide uppercase px-3 py-1 rounded-full">
            Test 1 reward · {ACCESS_DISCOUNT_LABEL}
          </span>
        )}
      </div>

      <div className="max-w-md mx-auto px-4 py-10">
        <div className="mb-6">
          <FreeTest1Ctas />
        </div>
        {isPrequalified && (
          <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm text-amber-900">
            <p className="font-bold">Your pre-qualified account is ready.</p>
            <p className="mt-1">Complete payment below to activate premium access. Signing in alone does not unlock paid features.</p>
          </div>
        )}
        <div className="relative bg-white rounded-2xl border-2 border-brand-600 shadow-lg p-7">
          {discountActive && (
            <span className="absolute -top-3 right-5 bg-red-600 text-white text-xs font-extrabold tracking-wider uppercase px-3 py-1 rounded-full shadow">
              {ACCESS_DISCOUNT_LABEL}
            </span>
          )}

          <div className="text-center mb-5">
            <div className="text-xs font-bold text-brand-600 uppercase tracking-widest mb-1">Full Access</div>
            <div className="flex items-end justify-center gap-2">
              {discountActive && <span className="text-2xl font-semibold text-gray-400 line-through mb-1">{ACCESS_PRICE_ORIGINAL}</span>}
              <span className="text-4xl font-extrabold text-brand-700">{payablePrice}</span>
              <span className="text-sm text-gray-400 mb-1">/ {durationDays} days</span>
            </div>
            <p className="text-xs font-semibold text-red-600 mt-1">
              {discountActive
                ? `Your Test 1 score unlocked ${ACCESS_DISCOUNT_PRICE} — down from ${ACCESS_PRICE_ORIGINAL}`
                : `Score 80% on free Test 1 to unlock ${ACCESS_DISCOUNT_PRICE}`}
            </p>
          </div>

          <ul className="space-y-2 mb-6">
            {FEATURES.map(f => (
              <li key={f} className="flex items-start gap-2 text-sm text-gray-700">
                <span className="text-green-500 mt-0.5 font-bold shrink-0">✓</span> {f}
              </li>
            ))}
          </ul>

          {/* Primary: pay online with card */}
          <BuyAccessButton durationDays={durationDays} discountActive={discountActive} />

          {/* Alternative: WhatsApp */}
          <div className="flex items-center gap-3 my-4">
            <span className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400 uppercase tracking-wide">or</span>
            <span className="flex-1 h-px bg-gray-200" />
          </div>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full border-2 border-green-600 text-green-700 font-semibold py-3 rounded-xl hover:bg-green-50 transition-colors"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M17.47 14.38c-.3-.15-1.74-.86-2-.95-.27-.1-.47-.15-.66.15-.2.3-.77.95-.94 1.15-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.64-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.35.44-.53.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.66-1.6-.9-2.18-.24-.57-.48-.5-.66-.5l-.57-.01c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.08 1.74-.71 1.98-1.4.24-.68.24-1.27.17-1.4-.07-.13-.27-.2-.57-.35zM12.05 21.5h-.01a9.5 9.5 0 01-4.84-1.33l-.35-.2-3.6.94.96-3.5-.23-.36a9.46 9.46 0 01-1.45-5.05c0-5.24 4.27-9.5 9.52-9.5 2.54 0 4.93.99 6.73 2.79a9.45 9.45 0 012.79 6.72c0 5.24-4.27 9.5-9.52 9.5zm5.55-15.05A11.43 11.43 0 0012.05 3C5.8 3 .72 8.08.72 14.33c0 2 .53 3.96 1.53 5.69L.64 26l6.13-1.61a11.4 11.4 0 005.28 1.34h.01c6.25 0 11.33-5.08 11.33-11.33 0-3.03-1.18-5.87-3.32-8.01z"/>
            </svg>
            Pay via WhatsApp instead
          </a>

          <Link href="/login?next=/pricing%3Fpay%3D1" className="block text-center text-brand-700 font-semibold py-3 mt-1 hover:underline text-sm">
            Already have an account? Log in
          </Link>

          <p className="text-xs text-gray-400 text-center mt-2">
            {PAYMENTS_PAUSED
              ? 'Pay via WhatsApp and send your proof of payment. Premium access is activated once your payment is confirmed.'
              : 'First create your pre-qualified account, then pay securely by card with Yoco. Premium access activates only after payment is verified. Or message us on WhatsApp for help.'}
          </p>

          <p className="text-xs text-center mt-3 pt-3 border-t border-gray-100 text-gray-500">
            Trouble checking out or paid but not unlocked?{' '}
            <a href={WHATSAPP_QUERIES_URL} target="_blank" rel="noopener noreferrer" className="text-green-600 font-semibold hover:underline">
              WhatsApp our support
            </a>
          </p>
        </div>
      </div>
    </main>
  )
}
