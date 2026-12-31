import { noDueNestDb } from '../db/noduenest';

/**
 * Resolve a user by UUID id or registerNumber.
 * SOURCE: NoDueNest Student DB (DB-1) — User model
 * NOTE: No fallback. A missing student must return null so callers
 * can respond with a 404 — never a substitute record.
 */
export async function resolveStudent(studentId: string) {
  if (!studentId) return null;

  const student =
    (await noDueNestDb.user.findUnique({ where: { id: studentId } })) ??
    (await noDueNestDb.user.findUnique({ where: { registerNumber: studentId } }));

  return student;
}