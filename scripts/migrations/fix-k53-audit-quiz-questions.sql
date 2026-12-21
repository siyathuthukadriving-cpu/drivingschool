-- ================================================================
-- K53 accuracy audit — confirmed quiz_questions fixes
-- Run in: Supabase Dashboard → SQL Editor → New Query → Run
--
-- Safe to re-run. Each statement is guarded so it only patches the
-- confirmed error state and leaves already-corrected rows unchanged.
-- ================================================================

-- ── 1. Code 8 Test 2 Q13 (id=77) ────────────────────────────────
-- Light motor vehicle roof load = half of the vehicle's height.
-- 4.3 m is the overall height limit for goods/heavy vehicles.
UPDATE public.quiz_questions
   SET correct_answer = 'C'
 WHERE id = 77
   AND option_c ILIKE '%Half of your vehicle%height%'
   AND correct_answer IS DISTINCT FROM 'C';

-- ── 2. Code 8 Test 3 Q21 (id=145) ───────────────────────────────
-- Outside an urban area: 450 mm is the urban kerb rule.
-- Apply the audit key only while the original option set is present.
UPDATE public.quiz_questions
   SET correct_answer = 'C'
 WHERE id = 145
   AND option_c ILIKE '%may not park on a public road unless in a parking bay%'
   AND correct_answer IS DISTINCT FROM 'C';

-- If the row was later rewritten so option B is the 1 m rule, keep B.
UPDATE public.quiz_questions
   SET correct_answer = 'B'
 WHERE id = 145
   AND option_b ILIKE '%1 metre%'
   AND option_b ILIKE '%parking bay%'
   AND correct_answer IS DISTINCT FROM 'B';

-- ── 3. Code 10 Test 1 Q44 (id=213) ──────────────────────────────
-- Facing oncoming traffic is the No Stopping answer.
-- Replace the pavement option so only one choice is illegal.
UPDATE public.quiz_questions
   SET correct_answer = 'A',
       option_c = 'In a demarcated stopping bay.'
 WHERE id = 213
   AND option_a ILIKE '%facing oncoming traffic%'
   AND option_c ILIKE '%pavement%';

-- ── 4. Code 10 Test 1 Q59/Q60 (id=228, id=229) ──────────────────
-- Move the heavy-vehicle controls diagram off the overriding-rule
-- question and onto the sharp-turn controls question.
UPDATE public.quiz_questions AS dest
   SET image_url = src.image_url,
       image_ref = src.image_ref
  FROM public.quiz_questions AS src
 WHERE dest.id = 229
   AND src.id = 228
   AND (
     src.image_ref ILIKE '%C10.34%'
     OR src.image_url ILIKE '%C10.34%'
   );

UPDATE public.quiz_questions
   SET image_url = NULL,
       image_ref = NULL
 WHERE id = 228
   AND (
     image_ref ILIKE '%C10.34%'
     OR image_url ILIKE '%C10.34%'
   );

-- Original option set omitted steering (4) and the accelerator (10).
UPDATE public.quiz_questions
   SET option_c = '1, 3, 4, 5, 6, 8, 9 and 10',
       correct_answer = 'C'
 WHERE id = 229
   AND option_a ILIKE '%3, 6, 5, 9 and 8%'
   AND option_c ILIKE '%1, 3, 6, 5, 9 and 10%';

-- ── 5. Code 10 Test 3 Q34 (id=367) ──────────────────────────────
UPDATE public.quiz_questions
   SET correct_answer = 'C'
 WHERE id = 367
   AND option_c ILIKE '%may not park on a public road unless in a parking bay%'
   AND correct_answer IS DISTINCT FROM 'C';

UPDATE public.quiz_questions
   SET correct_answer = 'B'
 WHERE id = 367
   AND option_b ILIKE '%1 metre%'
   AND option_b ILIKE '%parking bay%'
   AND correct_answer IS DISTINCT FROM 'B';

-- ── 6. Code 10 Test 3 Q48 (id=381) ──────────────────────────────
-- 80 km/h applies only when GCM exceeds 9 000 kg.
UPDATE public.quiz_questions
   SET question = 'What is the general speed limit for a combination of motor vehicles with a gross combination mass (GCM) exceeding 9 000 kg on a public road outside an urban area?',
       correct_answer = 'A'
 WHERE id = 381
   AND option_a ILIKE '%80 km/h%'
   AND (
     question ILIKE '%car towing a trailer%'
     OR question ILIKE '%combination of motor vehicles%'
     OR question ILIKE '%goods vehicle drawing%'
   )
   AND question IS DISTINCT FROM 'What is the general speed limit for a combination of motor vehicles with a gross combination mass (GCM) exceeding 9 000 kg on a public road outside an urban area?';

-- ── 7. Final Test Q137 / Test C Q45 (id=527) ────────────────────
-- An unobstructed view is required; both hands on the wheel is not.
UPDATE public.quiz_questions
   SET correct_answer = 'B'
 WHERE id = 527
   AND option_b ILIKE '%view of traffic to the side must be clear%'
   AND correct_answer IS DISTINCT FROM 'B';

-- ── VERIFY ──────────────────────────────────────────────────────
-- SELECT id, question, option_a, option_b, option_c, correct_answer, image_ref
--   FROM public.quiz_questions
--  WHERE id IN (77, 145, 213, 228, 229, 367, 381, 527)
--  ORDER BY id;
