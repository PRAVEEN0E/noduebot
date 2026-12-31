# Risk Scoring Model — NoDueNest Dashboard

## Scope

The dashboard risk level (`riskLevel: LOW | MEDIUM | HIGH`) summarizes a
student's academic standing. It is computed server-side from DB-1
(NoDueNest) data only, per authenticated student, and shipped alongside a
per-subject `riskEvidence` array so the UI can show *why*.

## Current model (no arbitrary weights)

Risk is derived from **rule-based thresholds** — no magic weights. Each
subject with an Evaluation record contributes its attendance and internal
marks. Missing data is **never treated as zero** (see "Missing data").

Rules (per-subject worst case wins):

| Condition (any subject)               | Level  |
|---------------------------------------|--------|
| attendance < 65%  OR  internal marks < 50/100 | HIGH |
| attendance < 75%  OR  internal marks < 60/100 | MEDIUM |
| otherwise                                      | LOW   |

The rule `computeRiskLevel` in `apps/api/src/routes/dashboard.ts`.

## Assignment signal

Assignments are **available to the AI context** and are shown as evidence,
but they are deliberately **not** forced into the numeric level yet:

- There is no calibrated weight tying "n pending assignments" to a risk
  band, so inventing one would be fabrication.
- Instead `riskEvidence` reports `assignmentStatus` (`SUBMITTED` /
  `PENDING` / `NONE`) per subject so the UI and agents can surface it.
- A subject that is both pending-assignment *and* below a mark/attendance
  threshold is already flagged HIGH by the existing rules; the pending
  status simply reinforces the evidence trail.

If real data later shows a correlation between pending submissions and
outcomes, a calibrated weight (e.g. from the evaluation split in
`/evaluation`) can be added in one place: `computeRiskLevel`.

## Missing data

- Subject mapped in `StudentSubject` but with no `Evaluation` row:
  excluded from the numeric level, reported in `riskEvidence` with
  `attendancePercent: null`, `internalMarksTotal: null`, and
  `contributedToRisk: false`. It is never counted as 0 (a 0 would wrongly
  push risk to HIGH).
- If a student has **no** Evaluation data at all, `riskLevel` defaults to
  `LOW` *by rule evaluation* and the evidence array documents that nothing
  contributed — the UI must not interpret `LOW` as "safe" when evidence is
  empty.

## Future (documented, not implemented)

- Attendance-only students: consider a `DATA_INSUFFICIENT` fourth level.
- Weighted score (0–100) for trend views, calibrated on held-out data.
