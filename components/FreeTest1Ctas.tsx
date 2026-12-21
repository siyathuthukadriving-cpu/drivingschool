import Link from 'next/link'
import { FREE_TEST1_COURSES } from '@/lib/free-test'

export default function FreeTest1Ctas({
  tone = 'light',
}: {
  tone?: 'light' | 'dark'
}) {
  const dark = tone === 'dark'
  return (
    <div className={`rounded-2xl border p-5 sm:p-6 ${dark ? 'border-white/15 bg-white/10' : 'border-emerald-200 bg-emerald-50'}`}>
      <div className="flex flex-wrap items-center gap-2 mb-2">
        <span className={`text-xs font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full ${dark ? 'bg-emerald-400 text-emerald-950' : 'bg-emerald-600 text-white'}`}>
          Free Test 1
        </span>
        <span className={`text-xs font-semibold ${dark ? 'text-white/80' : 'text-emerald-800'}`}>
          20-minute timed tests · no payment needed
        </span>
      </div>
      <h2 className={`text-lg sm:text-xl font-extrabold ${dark ? 'text-white' : 'text-gray-900'}`}>
        Try Code 8 or Code 10, 11 &amp; 14 Test 1 free
      </h2>
      <p className={`mt-2 text-sm leading-relaxed ${dark ? 'text-white/80' : 'text-gray-600'}`}>
        Answer at least 20 questions in 20 minutes and score 80% or higher on them to unlock R50 off the full learner&apos;s licence course — R130 instead of R180.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {FREE_TEST1_COURSES.map(course => (
          <Link
            key={course.id}
            href={course.href}
            className={`flex items-center justify-between rounded-xl px-4 py-3 font-bold text-sm transition-colors ${
              dark
                ? 'bg-white text-brand-800 hover:bg-brand-50'
                : 'bg-white text-brand-800 border border-emerald-200 hover:border-brand-500'
            }`}
          >
            <span>{course.code === 'code10' ? 'Code 10, 11 & 14' : course.label} Test 1</span>
            <span>Start free →</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
