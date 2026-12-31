"""
intent_dataset.py — Sprint 5, Task 1

Generates a labeled academic intent dataset of 200+ student queries.

Each entry:
    {
        "query": str,
        "primary_intent": str,
        "secondary_intents": [str, ...]
    }

Queries are written to sound like real Indian engineering students —
casual, Tanglish-adjacent English. All 10 intent classes receive
at least 20 examples. Generation is fully deterministic (fixed seed)
so the dataset is reproducible.

Output: apps/ai/data/queries.json
"""

import json
import random
from collections import Counter
from pathlib import Path
from typing import Dict, List, Tuple

DATA_DIR = Path(__file__).resolve().parent
OUTPUT_PATH = DATA_DIR / "queries.json"

INTENTS = [
    "ACADEMIC_QUERY",
    "ATTENDANCE_QUERY",
    "MARK_ANALYSIS",
    "STUDY_PLAN",
    "CAREER_GUIDANCE",
    "ROADMAP_REQUEST",
    "PERFORMANCE_ANALYSIS",
    "RESOURCE_RECOMMENDATION",
    "EXAM_PREPARATION",
    "GENERAL_QUERY",
]

MIN_PER_CLASS = 20


def curated_queries() -> Dict[str, List[Tuple[str, List[str]]]]:
    """Hand-written realistic queries grouped by primary intent.

    Returns:
        Dict mapping intent -> list of (query, secondary_intents).
    """
    return {
        "ACADEMIC_QUERY": [
            ("ano, can you explain DBMS normalization in simple words?", []),
            ("I don't understand joins in SQL, can you teach me bro?", []),
            ("what is the difference between array and linked list?", []),
            ("anna, explain deadlock and how to avoid it", []),
            ("Can you give me notes on OS process scheduling?", []),
            ("I'm struggling with pointers in C, can you help?", []),
            ("what does SOLID principle mean in OOP?", []),
            ("explain Big O notation like I'm 5 years old", []),
            ("need help understanding time complexity examples", []),
            ("what is the full form of ACID in DBMS?", []),
            ("how does Dijkstra algorithm actually work?", []),
            ("I can't understand computer networks TCP vs UDP, please explain", []),
            ("what are normal forms 1NF 2NF 3NF in simple terms?", []),
            ("mam said to prepare notes on hash tables, what all to cover?", []),
        ],
        "ATTENDANCE_QUERY": [
            ("bro what is the minimum attendance to write exam?", []),
            ("my attendance in maths is 68 percent, can I sit for semester exam?", []),
            ("how much attendance percentage is compulsory for university exams?", ["ACADEMIC_QUERY"]),
            ("I have only 70 percent attendance, will they detain me anna?", []),
            ("attendance cut aaguthu, what to do now?", []),
            ("is 75 percent attendance rule applicable for internal exams also?", []),
            ("my current attendance is 82, if I bunk 3 days will I fall below 75?", []),
            ("lab attendance matters for final exam eligibility or only theory?", []),
            ("how many days can I skip in a semester if attendance is calculated daily?", []),
            ("my attendance in computer networks is 60 percent, how to raise it to 75 before exam?", ["EXAM_PREPARATION"]),
            ("attendance shortage vachu exam ezhudha mudiyadha?", []),
            ("what happens if attendance is below minimum in final year?", ["PERFORMANCE_ANALYSIS"]),
            ("medical leave counts for attendance or not?", []),
            ("my roll number attendance list la 5 days absent koluthirukanga, what to do?", []),
        ],
        "MARK_ANALYSIS": [
            ("my AI internal is 58 out of 100, is that a good score for internals?", []),
            ("I scored 62 in DBMS IA1 and 71 in IA2, what will my internal total be?", ["PERFORMANCE_ANALYSIS"]),
            ("how are internal marks calculated with weightage for assessments?", []),
            ("mark 35 out of 50 in cyber security internal, is that safe?", []),
            ("I got 48 in java internal, how to score more in next IA?", ["STUDY_PLAN"]),
            ("what is the passing mark for internals in our college?", []),
            ("my internal marks are low in all subjects, am I in trouble?", ["PERFORMANCE_ANALYSIS"]),
            ("how much internal mark do I need to pass the semester overall?", []),
            ("I got 23 in maths IA, can I still pass with external marks?", ["EXAM_PREPARATION"]),
            ("analyze my internal marks and tell me which subject needs most focus", ["PERFORMANCE_ANALYSIS"]),
            ("my marks in DBMS internal only 45 marks, how to pass semester?", ["EXAM_PREPARATION"]),
            ("is 40 in microprocessor internal enough with cgpa 7.5?", []),
            ("my internal marks don't match what I expected, verify once?", []),
            ("what is the weightage of assignment marks in total internal?", []),
        ],
        "STUDY_PLAN": [
            ("make me a study plan for this semester, I have 6 subjects", []),
            ("can you give me a weekly timetable for exam preparation?", []),
            ("I waste too much time, give me a proper daily study routine", []),
            ("plan my studies for next one month, I have 3 internals coming", ["EXAM_PREPARATION"]),
            ("how to balance lab records and theory studies in a week?", []),
            ("create a study schedule for students who study only at night", []),
            ("split my 6 hours study time between maths and core subjects", []),
            ("make a 7 day revision plan before my computer fundamentals exam", ["EXAM_PREPARATION"]),
            ("help me make a plan to clear my arrears this semester", ["PERFORMANCE_ANALYSIS"]),
            ("give me a time table focusing on my weakest subject computer networks", ["ACADEMIC_QUERY"]),
            ("plan my day: I have 2 hours free in morning and 3 in evening", []),
            ("make a semester long study plan with monthly targets", []),
            ("I need a study plan that includes weekly test practice", []),
            ("plan weekends only study schedule, weekdays I have classes", []),
        ],
        "CAREER_GUIDANCE": [
            ("I want placement in TCS, what to prepare?", ["ROADMAP_REQUEST"]),
            ("which career is better after CSE, job or higher studies?", []),
            ("what should I do in 3rd year to get a good placement?", ["ROADMAP_REQUEST"]),
            ("is it worth doing MBA after engineering?", []),
            ("I want to become a data scientist, what should I learn?", ["ROADMAP_REQUEST"]),
            ("core company or software company, which is best for placement?", []),
            ("how to switch from testing to development career?", ["ROADMAP_REQUEST"]),
            ("I want a government job, how to plan after engineering?", []),
            ("should I prepare for GATE or placements? I'm confused", []),
            ("what is the scope of cybersecurity career in India?", []),
            ("I want to get placed in a product company, what skills should I learn this semester?", ["ROADMAP_REQUEST", "RESOURCE_RECOMMENDATION"]),
            ("does CGPA matter for interviews or skills matter more?", ["PERFORMANCE_ANALYSIS"]),
            ("how to build a strong resume for campus placements?", ["ROADMAP_REQUEST"]),
            ("which is better: freelancing or full time job after college?", []),
        ],
        "ROADMAP_REQUEST": [
            ("give me a 6 month roadmap to become a frontend developer", []),
            ("what is the step by step path to learn machine learning from scratch?", ["RESOURCE_RECOMMENDATION"]),
            ("I want a roadmap for full stack development, where to start?", []),
            ("roadmap for becoming a cloud engineer in 1 year", []),
            ("step by step plan to crack interviews in product companies", []),
            ("give me a roadmap to learn DSA for placements", ["RESOURCE_RECOMMENDATION"]),
            ("path to become an AI engineer with timeline", []),
            ("I am starting from zero, give me roadmap for app development", []),
            ("roadmap for placements - which topics in which order?", ["CAREER_GUIDANCE"]),
            ("monthly roadmap to learn Java for backend development", []),
            ("tell me the journey to become a DevOps engineer step by step", []),
            ("roadmap for data analyst role in 3 months", ["RESOURCE_RECOMMENDATION"]),
            ("how to become a game developer? give me a roadmap", []),
            ("give me a defined roadmap for college students from year 1 to 4", []),
        ],
        "PERFORMANCE_ANALYSIS": [
            ("analyze my overall academic performance this semester", []),
            ("my attendance is 74 and marks are average, how am I doing overall?", ["ATTENDANCE_QUERY", "MARK_ANALYSIS"]),
            ("is my CGPA enough for placements or should I improve?", ["CAREER_GUIDANCE"]),
            ("analyze my internal marks and attendance together and tell my performance", ["MARK_ANALYSIS", "ATTENDANCE_QUERY"]),
            ("my performance is degrading sem by sem, what is the reason?", []),
            ("give me a performance report for semester 4", []),
            ("my lab marks are good but theory marks are low, what does it mean?", ["MARK_ANALYSIS"]),
            ("overall analysis of my first two years scores, predict my chances", []),
            ("how is my performance compared to the class average?", []),
            ("I topped IA1 but failed IA2, is there a pattern in my performance?", ["MARK_ANALYSIS"]),
            ("analyze which subject is pulling down my performance", []),
            ("my performance in math was good last sem, this sem attendance is low, overall how?", ["ATTENDANCE_QUERY"]),
            ("track my performance from sem 1 to sem 4 and find weak areas", []),
            ("give me overall performance summary with risk areas", []),
        ],
        "RESOURCE_RECOMMENDATION": [
            ("suggest best YouTube channels for learning Python", []),
            ("which online course is best for DSA with C++?", []),
            ("recommend books for DBMS for semester exams", ["EXAM_PREPARATION"]),
            ("any good free resources for learning Java full stack?", ["ROADMAP_REQUEST"]),
            ("recommend LeetCode alternatives for practicing problems", []),
            ("which website is best for learning SQL - w3schools or Codecademy?", []),
            ("recommend study material for my computer organization subject", ["ACADEMIC_QUERY"]),
            ("best courses for machine learning on Coursera or Udemy?", []),
            ("suggest reference books for computer networks", []),
            ("give me practice questions for aptitude tests", []),
            ("recommend resources for learning English communication", []),
            ("any good app for daily mock tests? recommend one", []),
            ("suggest tech blogs and YouTube for staying updated in AI", []),
            ("recommend resources for internship preparation", ["CAREER_GUIDANCE"]),
        ],
        "EXAM_PREPARATION": [
            ("My AI internal is 58 percent and attendance is low, how do I prepare for exam?", ["MARK_ANALYSIS", "ATTENDANCE_QUERY"]),
            ("exam is in 10 days, how to prepare for 6 subjects?", ["STUDY_PLAN"]),
            ("how to score high marks in university exams?", []),
            ("which units are most important for DBMS university exam?", ["ACADEMIC_QUERY"]),
            ("how to prepare for maths exam with only 3 days left?", ["STUDY_PLAN"]),
            ("exam preparation tips for theory subjects like TOC", []),
            ("I have backlogs and main exams, how to prepare both?", ["STUDY_PLAN"]),
            ("how to remember formulas for exam day without panic?", []),
            ("make a quick revision plan for exam night", ["STUDY_PLAN"]),
            ("previous year question papers - how to use them for exam prep?", []),
            ("how to manage time in exam hall for 3 hour paper?", []),
            ("prepare me for viva exam, what questions will they ask?", []),
            ("how to study operating systems for exam in 5 days", ["STUDY_PLAN"]),
            ("exam preparation strategy for internal 2, only 1 week left", []),
        ],
        "GENERAL_QUERY": [
            ("hi", []),
            ("hello anna, are you there?", []),
            ("who are you?", []),
            ("what can you do?", []),
            ("can you help me?", []),
            ("thank you bro", []),
            ("how are you today?", []),
            ("what is your name?", []),
            ("good morning", []),
            ("tell me a joke", []),
            ("are you a robot or human?", []),
            ("can you understand Tanglish?", []),
            ("what is happening?", []),
            ("ok bye", []),
        ],
    }


def template_queries(seed: int = 42) -> Dict[str, List[Tuple[str, List[str]]]]:
    """Generate additional query variations from templates per intent.

    Uses a fixed seed so every run produces the identical dataset.

    Args:
        seed: Random seed for reproducible generation.

    Returns:
        Dict mapping intent -> list of (query, secondary_intents).
    """
    rng = random.Random(seed)

    subjects = [
        "DBMS", "maths", "computer networks", "OS", "AI", "python",
        "java", "data structures", "microprocessors", "TOC",
    ]
    marks = [38, 42, 45, 48, 52, 55, 58, 61, 64, 68, 72]
    attendance = [58, 62, 65, 68, 70, 71, 72, 74, 78, 81, 85]
    days = [3, 4, 5, 7, 10, 12, 15]

    templates = {
        "ACADEMIC_QUERY": [
            "explain {subject} concept easily for exam",
            "can you teach me {subject} basics from zero?",
            "what is the easiest way to understand {subject}?",
            "I need a simple explanation of {subject} topics",
            "explain {subject} unit wise for me",
            "help me understand the core concepts of {subject}",
            "my teacher explains {subject} too fast, can you clear my doubts?",
            "give me a summary of important {subject} topics",
        ],
        "ATTENDANCE_QUERY": [
            "my attendance in {subject} is {att} only, is that enough?",
            "how many days can I skip if my attendance is {att} right now?",
            "is {att} percent attendance ok to write model exam?",
            "{subject} attendance la {att} irukku, safe ah?",
            "what happens if my attendance goes below {att_floor} in {subject}?",
            "can I manage with {att} attendance this whole semester?",
            "attendance minimum rule for {subject} practicals?",
            "if I miss {days} more classes, what will my attendance be?",
        ],
        "MARK_ANALYSIS": [
            "I got {mark} in {subject} internal, is that ok?",
            "{mark} out of 100 in {subject} IA, will I pass the semester?",
            "my {subject} internal mark is only {mark}, how to improve?",
            "is {mark} in {subject} a good score or average?",
            "what should my internal be in {subject} to get grade A?",
            "I scored {mark} in first IA and less in second, analyse my {subject} marks",
            "{subject} internal la {mark} vachu final la enna score venum?",
            "tell me my chances of passing {subject} with {mark} internal",
        ],
        "STUDY_PLAN": [
            "make a weekly plan for {subject} and {subject2} together",
            "daily timetable for {days} days before {subject} internal",
            "how to plan my week with {days} subjects to cover?",
            "give me a plan focusing on {subject} for the next month",
            "create a morning study routine for {subject}",
            "plan {hours} hours of study between {subject} and aptitude",
            "make a Friday to Sunday study plan for backlog subjects",
            "study plan for {subject} with daily 2 hours target",
        ],
        "CAREER_GUIDANCE": [
            "I want a good package, which domain should I focus on?",
            "which skill is more valuable in 2026 for freshers?",
            "should I take CET or off-campus placements seriously?",
            "is specialization in AI worth it for career growth?",
            "how do I know if I am ready for campus interviews?",
            "what do companies look for in a fresher CSE student?",
            "which certification helps placement the most?",
            "I am from tier 3 college, can I still get placed well?",
        ],
        "ROADMAP_REQUEST": [
            "give me a {days} month roadmap to master {skill}",
            "step by step roadmap for learning {skill} with timeline",
            "what all topics in order for {skill} roadmap?",
            "roadmap to become an expert in {skill}",
            "give me a first year to final year roadmap for {skill}",
            "make a semester by semester roadmap for {skill}",
            "roadmap for {skill} with weekly milestones",
            "which order to learn {skill} topics for interviews?",
        ],
        "PERFORMANCE_ANALYSIS": [
            "my attendance is {att} and average internal marks, analyze my performance",
            "give me an overall performance report for my weak subjects",
            "analyze my performance with {att} attendance and {mark} internals",
            "is my overall performance good enough for a 9 CGPA?",
            "check my semester performance and tell weak areas",
            "how am I performing across all subjects this sem?",
            "my marks are {mark} in theory labs, overall performance analysis please",
            "prep a performance summary for my academic review meeting",
        ],
        "RESOURCE_RECOMMENDATION": [
            "best free course for {subject} on the internet?",
            "recommend websites to practice {subject} problems",
            "which book is best to learn {subject} deeply?",
            "suggest videos and channels for {subject} preparation",
            "recommend a structured course for {subject} from scratch",
            "best resources for {subject} interview preparation",
            "which platform is good for {subject} mock tests?",
            "recommend notes and PDFs for {subject} crash revision",
        ],
        "EXAM_PREPARATION": [
            "exam in {days} days for {subject}, how to prepare?",
            "how to prepare for {subject} exam quickly?",
            "top scoring strategy for {subject} university exam",
            "prepare plan to pass {subject} with {att} attendance",
            "important units for {subject} exam - which to focus?",
            "one week prep plan for {subject} final exam",
            "how to revise {subject} the day before exam?",
            "exam day strategy for {subject} paper to score more",
        ],
        "GENERAL_QUERY": [
            "hii how are you",
            "hello",
            "hey",
            "are you free",
            "whatsup bro",
            "ok",
            "done",
            "thanks for helping",
            "nice",
            "okay noted",
            "one sec",
            "lol",
        ],
    }

    generated: Dict[str, List[Tuple[str, List[str]]]] = {i: [] for i in INTENTS}

    for intent, patterns in templates.items():
        for pattern in patterns:
            query = pattern.format(
                subject=rng.choice(subjects),
                subject2=rng.choice(subjects),
                mark=rng.choice(marks),
                att=rng.choice(attendance),
                att_floor=rng.choice([70, 75, 80]),
                days=rng.choice(days),
                hours=rng.choice([2, 3, 4, 5, 6]),
                skill=rng.choice(["react", "node.js", "python", "java", "aiml", "flutter", "devops"]),
            )
            # A small share of template queries carry a secondary intent
            secondaries: List[str] = []
            if rng.random() < 0.2:
                possible = [i for i in INTENTS if i != intent]
                secondaries = [rng.choice(possible)]
            generated[intent].append((query, secondaries))

    return generated


def build_dataset() -> List[Dict[str, object]]:
    """Combine curated and template queries into the full dataset.

    Returns:
        List of {query, primary_intent, secondary_intents} dicts.
    """
    datasets: Dict[str, List[Tuple[str, List[str]]]] = {
        i: list(curated) for i, curated in curated_queries().items()
    }
    templates = template_queries()
    for intent in INTENTS:
        datasets[intent] += templates[intent]

    entries: List[Dict[str, object]] = []
    for intent in INTENTS:
        for query, secondary in datasets[intent]:
            entries.append(
                {
                    "query": query,
                    "primary_intent": intent,
                    "secondary_intents": list(dict.fromkeys(secondary)),
                }
            )

    # Deterministic shuffle so the output order is stable but mixed
    rng = random.Random(7)
    rng.shuffle(entries)
    return entries


def validate(entries: List[Dict[str, object]]) -> None:
    """Validate dataset invariants: intents valid, class balance, no dupes.

    Args:
        entries: Dataset entries to validate.

    Raises:
        ValueError: If any invariant is violated.
    """
    valid = set(INTENTS)
    counts = Counter(e["primary_intent"] for e in entries)
    queries = [e["query"] for e in entries]

    for entry in entries:
        if entry["primary_intent"] not in valid:
            raise ValueError(f"Invalid primary intent: {entry['primary_intent']}")
        for si in entry["secondary_intents"]:
            if si not in valid:
                raise ValueError(f"Invalid secondary intent: {si}")

    if len(entries) < 200:
        raise ValueError(f"Dataset too small: {len(entries)} < 200")
    for intent in INTENTS:
        if counts.get(intent, 0) < MIN_PER_CLASS:
            raise ValueError(f"Class {intent} has only {counts.get(intent, 0)} examples")
    if len(set(queries)) != len(queries):
        raise ValueError("Duplicate queries detected")

    multi = sum(1 for e in entries if e["secondary_intents"])
    print(f"Dataset: {len(entries)} queries, {multi} multi-intent ({multi * 100 // len(entries)}%)")


def main() -> None:
    """Build, validate, and write queries.json."""
    entries = build_dataset()
    validate(entries)
    OUTPUT_PATH.write_text(
        json.dumps(entries, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    print(f"Wrote {len(entries)} queries to {OUTPUT_PATH}")


if __name__ == "__main__":
    main()