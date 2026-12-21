/**
 * Free Code 8 / Code 10 Test 1 — shared constants and helpers.
 *
 * Course ids were verified against the live `courses` table:
 *   2 = code8, 3 = code10. Identification still prefers `code` so a
 *   future id shuffle cannot accidentally open a paid test.
 */

export const FREE_TEST1_SECONDS = 20 * 60
export const FREE_TEST1_WARN_SECONDS = 2 * 60
export const TEST1_DISCOUNT_PASS_FRACTION = 0.8
/** Fewest answered questions that can earn the discount (stops "answer one and stop"). */
export const TEST1_DISCOUNT_MIN_ANSWERED = 20

export const STANDARD_ACCESS_PRICE = 'R180'
export const STANDARD_ACCESS_PRICE_CENTS = 18000
export const DISCOUNT_ACCESS_PRICE = 'R130'
export const DISCOUNT_ACCESS_PRICE_CENTS = 13000
export const DISCOUNT_SAVE_LABEL = 'R50'

export const FREE_TEST1_COURSES = [
  { id: 2, code: 'code8', label: 'Code 8', href: '/quiz/2?test=1' },
  { id: 3, code: 'code10', label: 'Code 10, 11 & 14', href: '/quiz/3?test=1' },
] as const

export function isFreeLearnersTest1(code: string | null | undefined, testNumber: number): boolean {
  return testNumber === 1 && (code === 'code8' || code === 'code10')
}

export function isFreeLearnersTest1CourseId(courseId: number, testNumber: number): boolean {
  return testNumber === 1 && FREE_TEST1_COURSES.some(course => course.id === courseId)
}

export function scorePercent(score: number, total: number): number {
  if (total <= 0) return 0
  return Math.round((score / total) * 100)
}

/**
 * True when at least 20 questions were answered and the raw fraction of those
 * is at least 80% (not the rounded display percent).
 */
export function qualifiesForTest1Discount(score: number, total: number): boolean {
  if (total < TEST1_DISCOUNT_MIN_ANSWERED) return false
  return score / total >= TEST1_DISCOUNT_PASS_FRACTION
}
