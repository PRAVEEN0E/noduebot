"""One-off append script for Sprint 7 dataset expansion (Tasks 1A + 1B).

Appends 40 discriminative queries (20 MARK_ANALYSIS, 20 STUDY_PLAN) and
30 hard-negative examples (5 confused pairs x 6) to data/queries.json.

Word rules for discriminative queries:
  MARK_ANALYSIS: must NOT contain exam/prepare/semester/study;
                 must contain internal/marks/score/percentage/average/grade
  STUDY_PLAN:    must NOT contain exam/semester/internal/marks/attend;
                 must contain plan/schedule/routine/time/daily/weekly/hours/balance
"""
import json
import re
from pathlib import Path

AI_DIR = Path(__file__).resolve().parent
QUERIES_PATH = AI_DIR / "data" / "queries.json"

MARK_ANALYSIS_FORBIDDEN = {"exam", "prepare", "semester", "study"}
MARK_ANALYSIS_REQUIRED = {"internal", "marks", "score", "percentage", "average", "grade"}
STUDY_PLAN_FORBIDDEN = {"exam", "semester", "internal", "marks", "attend"}
STUDY_PLAN_REQUIRED = {"plan", "schedule", "routine", "time", "daily", "weekly", "hours", "balance"}

NEW_QUERIES = [
    # ---------- MARK_ANALYSIS (20) ----------
    {"query": "Which subject do I have the highest internal mark in?", "primary_intent": "MARK_ANALYSIS", "secondary_intents": []},
    {"query": "My DBMS internal is 45 out of 100, what does that mean?", "primary_intent": "MARK_ANALYSIS", "secondary_intents": []},
    {"query": "Compare my marks across all 5 subjects", "primary_intent": "MARK_ANALYSIS", "secondary_intents": []},
    {"query": "Am I above average in any subject?", "primary_intent": "MARK_ANALYSIS", "secondary_intents": []},
    {"query": "What is pulling down my overall internal average?", "primary_intent": "MARK_ANALYSIS", "secondary_intents": []},
    {"query": "DBMS 45, AI 58, WT 81 - rank these marks from worst to best", "primary_intent": "MARK_ANALYSIS", "secondary_intents": []},
    {"query": "How many subjects am I below 60% in internally?", "primary_intent": "MARK_ANALYSIS", "secondary_intents": []},
    {"query": "My AI internal went from 62 to 58 across assessments, is that a problem?", "primary_intent": "MARK_ANALYSIS", "secondary_intents": []},
    {"query": "What percentage do I need in IA3 to bring my average to 65?", "primary_intent": "MARK_ANALYSIS", "secondary_intents": []},
    {"query": "Which internal has the highest weightage in my total grade?", "primary_intent": "MARK_ANALYSIS", "secondary_intents": []},
    {"query": "Is 68 a good internal score for a theory subject?", "primary_intent": "MARK_ANALYSIS", "secondary_intents": []},
    {"query": "My internal percentage dropped 4 points, how much did that hurt my total?", "primary_intent": "MARK_ANALYSIS", "secondary_intents": []},
    {"query": "Show me the distribution of my internal scores across subjects", "primary_intent": "MARK_ANALYSIS", "secondary_intents": []},
    {"query": "What is my best internal mark and which subject is it in?", "primary_intent": "MARK_ANALYSIS", "secondary_intents": []},
    {"query": "If my IA2 score replaces IA1, what happens to my internal average?", "primary_intent": "MARK_ANALYSIS", "secondary_intents": []},
    {"query": "Which of my internal scores are above 75%?", "primary_intent": "MARK_ANALYSIS", "secondary_intents": []},
    {"query": "Tell me the highest and lowest internal percentage I have", "primary_intent": "MARK_ANALYSIS", "secondary_intents": []},
    {"query": "How far am I from an 80% internal average right now?", "primary_intent": "MARK_ANALYSIS", "secondary_intents": []},
    {"query": "What was my internal score trend across the last three assessments?", "primary_intent": "MARK_ANALYSIS", "secondary_intents": []},
    {"query": "Is my WT internal grade consistent with my other subjects?", "primary_intent": "MARK_ANALYSIS", "secondary_intents": []},
    # ---------- STUDY_PLAN (20) ----------
    {"query": "How do I balance studying 5 subjects in one day?", "primary_intent": "STUDY_PLAN", "secondary_intents": []},
    {"query": "I have 4 free hours every evening, build me a study routine", "primary_intent": "STUDY_PLAN", "secondary_intents": []},
    {"query": "What is a good weekly study schedule for a CSE student?", "primary_intent": "STUDY_PLAN", "secondary_intents": []},
    {"query": "I keep procrastinating, how do I build a consistent routine?", "primary_intent": "STUDY_PLAN", "secondary_intents": []},
    {"query": "How many hours should I study per subject per week?", "primary_intent": "STUDY_PLAN", "secondary_intents": []},
    {"query": "Give me a Sunday-to-Saturday study timetable", "primary_intent": "STUDY_PLAN", "secondary_intents": []},
    {"query": "How do I divide my study time between theory and practical subjects?", "primary_intent": "STUDY_PLAN", "secondary_intents": []},
    {"query": "I study better at night — how should I structure my schedule?", "primary_intent": "STUDY_PLAN", "secondary_intents": []},
    {"query": "How many hours of study is realistic for an average student daily?", "primary_intent": "STUDY_PLAN", "secondary_intents": []},
    {"query": "Make me a daily routine that includes breaks and exercise", "primary_intent": "STUDY_PLAN", "secondary_intents": []},
    {"query": "What is the best time of day to schedule difficult subjects?", "primary_intent": "STUDY_PLAN", "secondary_intents": []},
    {"query": "How do I plan a weekly routine when I have 5 subjects to cover?", "primary_intent": "STUDY_PLAN", "secondary_intents": []},
    {"query": "Build a balanced weekly schedule with equal time for every subject", "primary_intent": "STUDY_PLAN", "secondary_intents": []},
    {"query": "My evenings are busy, how do I fit in daily study time?", "primary_intent": "STUDY_PLAN", "secondary_intents": []},
    {"query": "What should a typical student daily study routine look like?", "primary_intent": "STUDY_PLAN", "secondary_intents": []},
    {"query": "How do I fit revision time into my weekly schedule?", "primary_intent": "STUDY_PLAN", "secondary_intents": []},
    {"query": "How much time should I spend on assignments within my weekly plan?", "primary_intent": "STUDY_PLAN", "secondary_intents": []},
    {"query": "Give me a routine for mornings and evenings that maximizes focus", "primary_intent": "STUDY_PLAN", "secondary_intents": []},
    {"query": "How do I plan my study hours around my college timetable?", "primary_intent": "STUDY_PLAN", "secondary_intents": []},
    {"query": "What weekly schedule works for someone who studies in short bursts?", "primary_intent": "STUDY_PLAN", "secondary_intents": []},
    # ---------- HARD NEGATIVES: MARK_ANALYSIS vs EXAM_PREPARATION ----------
    {"query": "My AI mark is 58% — is that enough to pass the exam?", "primary_intent": "EXAM_PREPARATION", "secondary_intents": ["MARK_ANALYSIS"]},
    {"query": "What internal marks do I need to clear the finals comfortably?", "primary_intent": "EXAM_PREPARATION", "secondary_intents": ["MARK_ANALYSIS"]},
    {"query": "My DBMS score is 48, will that drag my exam result down?", "primary_intent": "EXAM_PREPARATION", "secondary_intents": ["MARK_ANALYSIS"]},
    {"query": "My AI mark is 58% — is that good compared to classmates?", "primary_intent": "MARK_ANALYSIS", "secondary_intents": []},
    {"query": "How does my internal score of 62 compare with my previous IA?", "primary_intent": "MARK_ANALYSIS", "secondary_intents": []},
    {"query": "Is my mark in WT higher than the class average?", "primary_intent": "MARK_ANALYSIS", "secondary_intents": []},
    # ---------- HARD NEGATIVES: STUDY_PLAN vs EXAM_PREPARATION ----------
    {"query": "Plan my revision for the internal exam next week", "primary_intent": "EXAM_PREPARATION", "secondary_intents": ["STUDY_PLAN"]},
    {"query": "Make an exam-focused study schedule for the next 3 days", "primary_intent": "EXAM_PREPARATION", "secondary_intents": ["STUDY_PLAN"]},
    {"query": "How should I plan my preparation for the final exam papers?", "primary_intent": "EXAM_PREPARATION", "secondary_intents": ["STUDY_PLAN"]},
    {"query": "Plan my weekly study routine with fixed timings", "primary_intent": "STUDY_PLAN", "secondary_intents": []},
    {"query": "Schedule my daily study hours for this term", "primary_intent": "STUDY_PLAN", "secondary_intents": []},
    {"query": "Help me build a balanced study timetable", "primary_intent": "STUDY_PLAN", "secondary_intents": []},
    # ---------- HARD NEGATIVES: ATTENDANCE_QUERY vs PERFORMANCE_ANALYSIS ----------
    {"query": "Does my 68% attendance explain my bad performance?", "primary_intent": "PERFORMANCE_ANALYSIS", "secondary_intents": ["ATTENDANCE_QUERY"]},
    {"query": "How does my attendance relate to my semester grades?", "primary_intent": "PERFORMANCE_ANALYSIS", "secondary_intents": ["ATTENDANCE_QUERY"]},
    {"query": "Analyze my overall standing using attendance and marks together", "primary_intent": "PERFORMANCE_ANALYSIS", "secondary_intents": ["ATTENDANCE_QUERY"]},
    {"query": "What attendance do I need to stay safe this term?", "primary_intent": "ATTENDANCE_QUERY", "secondary_intents": []},
    {"query": "Will 72% attendance get me debarred from internal tests?", "primary_intent": "ATTENDANCE_QUERY", "secondary_intents": []},
    {"query": "How many more classes can I miss before hitting 75%?", "primary_intent": "ATTENDANCE_QUERY", "secondary_intents": []},
    # ---------- HARD NEGATIVES: CAREER_GUIDANCE vs ROADMAP_REQUEST ----------
    {"query": "Give me a roadmap to become a data scientist after my placement season", "primary_intent": "ROADMAP_REQUEST", "secondary_intents": ["CAREER_GUIDANCE"]},
    {"query": "Outline the step-by-step path to a cloud architect role", "primary_intent": "ROADMAP_REQUEST", "secondary_intents": ["CAREER_GUIDANCE"]},
    {"query": "What order should I learn skills in for a cybersecurity career?", "primary_intent": "ROADMAP_REQUEST", "secondary_intents": ["CAREER_GUIDANCE"]},
    {"query": "Will a data science career suit my engineering background?", "primary_intent": "CAREER_GUIDANCE", "secondary_intents": []},
    {"query": "Which career has better scope — AI or networks?", "primary_intent": "CAREER_GUIDANCE", "secondary_intents": []},
    {"query": "Should I take a job or do higher studies for my career?", "primary_intent": "CAREER_GUIDANCE", "secondary_intents": []},
    # ---------- HARD NEGATIVES: RESOURCE_RECOMMENDATION vs STUDY_PLAN ----------
    {"query": "Recommend resources for each topic in my study schedule", "primary_intent": "RESOURCE_RECOMMENDATION", "secondary_intents": ["STUDY_PLAN"]},
    {"query": "Which books should I keep alongside my daily study routine?", "primary_intent": "RESOURCE_RECOMMENDATION", "secondary_intents": ["STUDY_PLAN"]},
    {"query": "Suggest practice materials that fit my weekly plan", "primary_intent": "RESOURCE_RECOMMENDATION", "secondary_intents": ["STUDY_PLAN"]},
    {"query": "Plan my week with one resource per subject", "primary_intent": "STUDY_PLAN", "secondary_intents": []},
    {"query": "Make a study schedule that includes dedicated reading time", "primary_intent": "STUDY_PLAN", "secondary_intents": []},
    {"query": "Build a routine around the courses I am enrolled in", "primary_intent": "STUDY_PLAN", "secondary_intents": []},
]

FORBIDDEN = {
    "MARK_ANALYSIS": MARK_ANALYSIS_FORBIDDEN,
    "STUDY_PLAN": STUDY_PLAN_FORBIDDEN,
}
REQUIRED = {
    "MARK_ANALYSIS": MARK_ANALYSIS_REQUIRED,
    "STUDY_PLAN": STUDY_PLAN_REQUIRED,
}


def words(query: str) -> set:
    return set(re.findall(r"[a-z]+", query.lower()))


def matches_any(word: str, tokens: set) -> bool:
    if len(word) <= 3:
        return False
    return any(t in word or word in t for t in tokens)


def main() -> None:
    entries = json.loads(QUERIES_PATH.read_text(encoding="utf-8"))
    existing = {e["query"].lower().strip() for e in entries}
    print(f"Before: {len(entries)} queries")

    added = 0
    for entry in NEW_QUERIES:
        q = entry["query"]
        w = words(q)
        if q.lower().strip() in existing:
            print(f"SKIP duplicate: {q}")
            continue
        intent = entry["primary_intent"]
        if intent in FORBIDDEN:
            bad = {word for word in w if matches_any(word, FORBIDDEN[intent])}
            assert not bad, f"forbidden words {bad} in: {q}"
            has_required = any(
                any(matches_any(word, {t}) for word in w) for t in REQUIRED[intent]
            )
            assert has_required, f"no required keyword from {REQUIRED[intent]} in: {q}"
        entries.append(entry)
        existing.add(q.lower().strip())
        added += 1

    QUERIES_PATH.write_text(json.dumps(entries, indent=2, ensure_ascii=False), encoding="utf-8")

    from collections import Counter
    counts = Counter(e["primary_intent"] for e in entries)
    multi = sum(1 for e in entries if e.get("secondary_intents"))
    print(f"After: {len(entries)} queries (+{added})")
    print("Distribution:", dict(sorted(counts.items(), key=lambda kv: -kv[1])))
    print(f"Multi-intent: {multi} ({multi / len(entries) * 100:.1f}%)")
    for intent in ("MARK_ANALYSIS", "STUDY_PLAN"):
        print(f"{intent}: {counts[intent]}")


if __name__ == "__main__":
    main()
