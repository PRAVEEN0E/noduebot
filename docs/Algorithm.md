# EduFusion AI Algorithms

## Algorithm 1 — Zero-Shot Intent Detection

**Input:** Student query $Q$

**Output:** Primary intent $I_p$, Secondary intents $I_s$, Confidence $C$, Embedding $E$

### Pipeline:
1. Text Normalization — trim whitespace, normalize casing
2. Candidate Intent Generation — load taxonomy from `config/intents.json`
3. BART-MNLI Zero-Shot Classification — evaluate each intent as an NLI hypothesis
4. Score Normalization — softmax probabilities
5. Primary Intent Selection — highest scoring intent = $I_p$
6. Secondary Intent Filtering — top-K above threshold
7. Sentence Embedding Generation — `all-MiniLM-L6-v2`
8. Structured Prediction Response

**Complexity:** O(|taxonomy|) NLI forward passes. Scales linearly with number of candidate intents.

---

## Algorithm 2 — Dynamic Agent Selection

**Input:** Intent $I_p$, secondary intents $I_s$, intent confidence $C_i$, context keys $K$

**Output:** Selected agents $A_{sel}$, skipped agents $A_{skip}$, selection scores $S$

### Steps:
1. For each candidate agent $a_j$, compute:
   $$s_j = r_{primary} \cdot 0.5 + r_{secondary} \cdot 0.2 + r_{context} \cdot 0.2 + C_i \cdot 0.1$$
   where $r_{primary} \in [0,1]$ = intent relevance from `INTENT_AGENT_MAP`, $r_{context}$ = fraction of required context keys available.
2. Normalize: $s_j = \min(s_j, 1.0)$
3. Select: $A_{sel} = \{a_j \mid s_j \geq \theta\}$, where $\theta$ is configurable (default: 0.55)
4. Return $A_{sel}$, $A_{skip}$, and score map $S$

**Complexity:** O(|agents| × |intents|) — constant for fixed taxonomy.

---

## Algorithm 3 — Parallel Multi-Agent Execution

**Input:** Selected agents $A_{sel}$, student context $C$, dependency graph $D$

**Output:** Results map $R: agent \to AgentResult$

### Steps:
1. Initialize $remaining = A_{sel}$, $results = \{\}$
2. Repeat until $remaining = \emptyset$:
   a. Find $ready \subseteq remaining$ where all dependencies are in $results$
   b. Execute $ready$ agents **in parallel** via `asyncio.gather()`
   c. For each dependent agent, inject prior results into enriched context
   d. Store results, remove from $remaining$
3. Return $R$

**Correctness:** Topological wave-based execution respects dependency ordering without building an explicit full DAG.

**Complexity:** $O(W \cdot T_{slowest})$ where $W$ = number of waves, $T_{slowest}$ = slowest agent in each wave.

---

## Algorithm 4 — Confidence-Aware Response Fusion

**Input:** Agent results $R$, intent confidence $C_i$

**Output:** Fused state $F$, final confidence $C_f$

### Fusion Steps:
1. Filter $R_{success} = \{r \in R \mid status = SUCCESS\}$
2. For each $r \in R_{success}$, extract insights, recommendations, evidence
3. Deduplicate insights by exact text match
4. Deduplicate evidence by (source, field) pair
5. Resolve conflicts: prefer higher-confidence agent output for same subject
6. Merge: $F = \{summary, insights, recommendations, risk, roadmap, evidence, ...\}$

### Confidence Scoring:
$$C_f = \bar{C}_{agents} \cdot 0.50 + Q_{evidence} \cdot 0.25 + A_{agreement} \cdot 0.15 + C_i \cdot 0.10 - \epsilon_{failed}$$

Where:
- $\bar{C}_{agents}$ = mean confidence across successful agents
- $Q_{evidence}$ = fraction of agents that returned non-empty evidence
- $A_{agreement}$ = $1 - spread(C_{agents})$
- $\epsilon_{failed}$ = $0.05 \times |R_{failed}|$

**Output includes:** `confidence`, `confidence_level`, `confidence_factors`

---

## Algorithm 5 — Evidence-Based Explainable Recommendation

**Input:** Recommendations $\mathcal{R}$, agent results $R$, fused evidence $E$

**Output:** Evidence-traced recommendations $\mathcal{T}$

### Steps:
1. For each recommendation $r_k \in \mathcal{R}$:
   a. Extract subject $s$ and recommendation type $t$ from $r_k$
   b. Find evidence $E_s \subseteq E$ where $s \in E_i.field$
   c. Find agent findings $F_s$ from $R$ relevant to $s$
   d. Build chain: $chain_k = E_s \cup F_s$
   e. Append: $\mathcal{T}_k = \{recommendation: r_k, evidence\_chain: chain_k\}$
2. Return $\mathcal{T}$

**Guarantee:** Every item in $\mathcal{T}$ cites at least one source from the student's actual academic data or an agent's computed finding — not generated text.

**Complexity:** O(|recommendations| × |evidence|) — linear in dataset size.
