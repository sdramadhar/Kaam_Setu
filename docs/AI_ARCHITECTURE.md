# ShramSetu AI — AI Architecture & Intelligence Subsystem

**Service Component:** `services/ai-engine` (Python 3.11+, FastAPI)  
**Philosophy:** Hybrid Deterministic & Machine-Learned Architecture. Avoid LLM-only ungrounded reasoning for critical dispatch and wage operations.  

---

## 1. AI System Architecture

```mermaid
graph TD
    subgraph Inputs ["Multimodal User & Context Signals"]
        QUERY["Voice / Text Query (Hindi/Kannada/English)"]
        PROFILE["Worker Profile & Skill Passport"]
        JOB_SPEC["Job Specification & Worksite Coordinates"]
    end

    subgraph NLPLayer ["1. Multilingual Speech & NLP Ingestion"]
        ASR["Automatic Speech Recognition (Bhashini / Whisper)"]
        TRANS["IndicTrans / Regional Translation Engine"]
        INTENT["Intent Classification & Entity Extractor"]
    end

    subgraph EmbeddingLayer ["2. Semantic Representation (pgvector)"]
        EMBED_MODEL["all-MiniLM-L6-v2 (384-dim Dense Vector)"]
        SKILL_NORM["O*NET / NCO-2015 Skill Taxonomy Normalizer"]
    end

    subgraph HybridEngine ["3. Hybrid Recommendation & Matching Core"]
        HARD_FILTER["Deterministic Eligibility & Geofence Filters"]
        SIM_SCORE["Structured & Semantic Similarity Scorer"]
        NET_EARN["Net Take-Home Earnings Estimator"]
        FAIR_RERANK["Opportunity Fairness & Cold-Start Re-ranker"]
    end

    subgraph Outputs ["4. Explainable Insights & Dispatch Events"]
        DISPATCH_LIST["Ranked Candidate Queue (with Match Rationale)"]
        COPILOT_RESP["Multilingual Audio / Text Guidance"]
    end

    QUERY --> ASR --> TRANS --> INTENT
    INTENT --> SKILL_NORM
    PROFILE --> EMBED_MODEL
    JOB_SPEC --> EMBED_MODEL
    
    SKILL_NORM --> HARD_FILTER
    EMBED_MODEL --> SIM_SCORE
    HARD_FILTER --> SIM_SCORE
    SIM_SCORE --> NET_EARN
    NET_EARN --> FAIR_RERANK
    FAIR_RERANK --> DISPATCH_LIST
    FAIR_RERANK --> COPILOT_RESP
```

---

## 2. Technical Stack & Model Catalog

| Subsystem | Underlying Framework / Model | Latency Budget | Fallback Strategy |
| :--- | :--- | :--- | :--- |
| **Speech-to-Text (ASR)** | Bhashini Indic ASR / Whisper Small | <800ms | Client-side Web Speech API / Manual text entry |
| **Translation** | IndicTrans2 (Bilingual EN/HI/KN) | <300ms | Static translation dictionary lookup (`packages/i18n`) |
| **Dense Embeddings** | `sentence-transformers/all-MiniLM-L6-v2` | <80ms | Exact keyword / Levenshtein trigram similarity |
| **Skill Taxonomy** | National Classification of Occupations (NCO-2015) | <10ms | Direct categorical string match |
| **Conversational Copilot** | Gemini 1.5 Flash / Local LLM with Tool Calling | <1.2s | Deterministic rule-based dialog tree |

---

## 3. Strict Guardrails & Security Policies

1. **Prompt Injection Defense:** All user input passed to the Rozgar Copilot is sanitized and enclosed in strict XML delimiter boundaries. The system prompt explicitly forbids executing SQL commands, overriding system rules, or revealing internal prompt instructions.
2. **Deterministic Tool Invocation:** The LLM cannot directly mutate database records. It can only emit structured JSON tool-call requests (e.g. `query_nearby_jobs`, `calculate_net_wage`), which are rigorously validated against Zod/Pydantic schemas and executed within the caller's authorized session permissions.
3. **No Protected Class Discrimination:** Demographic attributes such as caste, religion, marital status, and gender are strictly excluded from all embedding spaces and ranking feature matrices.
