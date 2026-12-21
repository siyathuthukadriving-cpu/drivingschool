'use client'

import Link from 'next/link'
import BuyAccessButton from '@/components/BuyAccessButton'
import {
  DISCOUNT_ACCESS_PRICE,
  DISCOUNT_SAVE_LABEL,
  STANDARD_ACCESS_PRICE,
} from '@/lib/free-test'

export default function Test1DiscountOffer({
  qualified,
  courseId,
  testNumber,
}: {
  qualified: boolean
  courseId: number
  testNumber: number
}) {
  if (qualified) {
    return (
      <div className="rounded-2xl border-2 border-yellow-300 bg-gradient-to-br from-yellow-50 to-amber-50 p-6 mb-6 shadow-sm">
        <p className="text-xs font-extrabold uppercase tracking-widest text-amber-700 mb-2">You unlocked R50 off</p>
        <h2 className="text-2xl font-extrabold text-gray-900 mb-2">Well done — your R50 discount is ready</h2>
        <p className="text-sm leading-relaxed text-gray-700 mb-4">
          This learner&apos;s licence test and course have helped over 5,000 people pass their learner&apos;s licence.
          Because you scored 80% or higher, you can enrol for{' '}
          <span className="line-through text-gray-400">{STANDARD_ACCESS_PRICE}</span>{' '}
          <strong className="text-brand-700">{DISCOUNT_ACCESS_PRICE}</strong>
          {' '}and save {DISCOUNT_SAVE_LABEL}.
        </p>
        <div className="flex items-end gap-2 mb-4">
          <span className="text-xl font-semibold text-gray-400 line-through">{STANDARD_ACCESS_PRICE}</span>
          <span className="text-4xl font-extrabold text-brand-700">{DISCOUNT_ACCESS_PRICE}</span>
          <span className="text-sm font-bold text-emerald-700 mb-1">Save {DISCOUNT_SAVE_LABEL}</span>
        </div>
        <BuyAccessButton discountActive />
        <Link href="/pricing" className="mt-3 block text-center text-sm font-semibold text-brand-700 hover:underline">
          View the discounted checkout
        </Link>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 mb-6">
      <h2 className="text-lg font-extrabold text-gray-900 mb-2">Retry Test 1 to unlock R50 off</h2>
      <p className="text-sm leading-relaxed text-gray-600 mb-4">
        Answer at least 20 questions and score 80% or higher on them in this free Test 1 to unlock {DISCOUNT_ACCESS_PRICE} instead of {STANDARD_ACCESS_PRICE}.
        You can also enrol now at the standard {STANDARD_ACCESS_PRICE} price.
      </p>
      <div className="flex flex-col sm:flex-row gap-3">
        <Link
          href={`/quiz/${courseId}?test=${testNumber}`}
          className="flex-1 text-center bg-brand-600 text-white font-semibold py-3 rounded-xl hover:bg-brand-700"
        >
          Retry Test 1
        </Link>
        <Link
          href="/pricing"
          className="flex-1 text-center bg-white text-gray-700 font-semibold py-3 rounded-xl border border-gray-200 hover:bg-gray-50"
        >
          Enrol for {STANDARD_ACCESS_PRICE}
        </Link>
      </div>
    </div>
  )
}
