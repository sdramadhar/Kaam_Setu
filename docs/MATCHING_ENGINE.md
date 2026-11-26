# ShramSetu AI — Hybrid Matching & Recommendation Engine

**Core Service:** `services/ai-engine/matching`  
**Pipeline Type:** 4-Stage Multi-Criteria Hybrid Decision Pipeline  

---

## 1. 4-Stage Matching Pipeline

```mermaid
graph TD
    A["Raw Candidate Pool (Workers within Radius R)"] --> B["Stage 1: Hard Eligibility & Safety Pruning"]
    B --> C["Stage 2: Structured & Semantic Scoring"]
    C --> D["Stage 3: Net Earnings & Commute Valuation"]
    D --> E["Stage 4: Fairness-Aware Re-ranking & Anti-Starvation"]
    E --> F["Top-K Candidate Roster with Sourced Explanations"]
```

---

## 2. Mathematical Scoring Model

The composite compatibility score $S(w, j) \in [0, 1]$ between worker $w$ and job posting $j$ is computed via a convex combination of five normalized criteria:

$$S(w, j) = w_{\text{skill}} \cdot S_{\text{skill}}(w, j) + w_{\text{geo}} \cdot S_{\text{geo}}(w, j) + w_{\text{avail}} \cdot S_{\text{avail}}(w, j) + w_{\text{wage}} \cdot S_{\text{wage}}(w, j) + w_{\text{pref}} \cdot S_{\text{pref}}(w, j) + w_{\text{exp}} \cdot S_{\text{exp}}(w, j)$$

### 2.1 Baseline Weight Configuration
*Note: Configured via `packages/config` and tuned via offline counterfactual evaluation.*

| Criterion | Weight ($w_k$) | Measurement Metric |
| :--- | :---: | :--- |
| **Skill Compatibility ($S_{\text{skill}}$)** | 0.30 | Cosine similarity between embedding vectors + Jaccard overlap on verified skill tags |
| **Location & Commute ($S_{\text{geo}}$)** | 0.20 | $1 - \frac{\text{DistanceMeters}(w, j)}{\text{MaxRadiusMeters}}$ (Inversely proportional to distance) |
| **Availability & Schedule ($S_{\text{avail}}$)** | 0.20 | Binary indicator (1.0 if online and unbooked; 0.0 if calendar collision) |
| **Net Earnings Fit ($S_{\text{wage}}$)** | 0.15 | Ratio of $(\text{OfferedWage} - \text{CommuteCost})$ relative to worker's expected minimum wage |
| **Worker Preferences ($S_{\text{pref}}$)** | 0.10 | Alignment with preferred work hours, transport mode, and job category |
| **Historical Experience ($S_{\text{exp}}$)** | 0.05 | Verified completed assignments and normalized rating ($R / 5.0$) |

$$\sum w_k = 0.30 + 0.20 + 0.20 + 0.15 + 0.10 + 0.05 = 1.00$$

---

## 3. Cold-Start Opportunity Fairness (Anti-Starvation)

In unconstrained marketplaces, top-rated workers capture >80% of dispatch offers, starving new workers of opportunities and driving platform churn. ShramSetu AI implements an **Epsilon-Greedy Opportunity Fairness Re-ranker**:

1. **New Worker Detection:** A worker with $\le 3$ completed jobs is flagged as `COLD_START_ELIGIBLE`.
2. **Fairness Quota:** In every batch of $K$ dispatched candidates (e.g. $K=5$), at least 1 slot ($20\%$) is reserved for a qualified cold-start worker whose $S(w, j) \ge 0.70$.
3. **Safety Guarantee:** Cold-start workers assigned to critical skilled tasks (e.g. electrical work) must have verified credentials issued by an accredited training partner (ITI / PMKVY).

---

## 4. Explainable Match Rationale

Every recommendation emitted by the API includes a human-readable explanation in the user's selected language:

```json
{
  "workerId": "usr-8921",
  "compositeScore": 0.88,
  "explanation": {
    "en": "Matched 94% on Masonry skills, located only 2.1 km away, wage meets your daily rate.",
    "hi": "राजमिस्त्री कार्य में 94% मेल, केवल 2.1 किमी दूर, दैनिक मजदूरी आपकी उम्मीद के अनुसार है।",
    "kn": "ಮೇಸ್ತ್ರಿ ಕೌಶಲ್ಯದಲ್ಲಿ 94% ಹೊಂದಾಣಿಕೆ, ಕೇವಲ 2.1 ಕಿಮೀ ದೂರ, ದಿನಗೂಲಿ ನಿಮ್ಮ ನಿರೀಕ್ಷೆಗೆ ಸರಿಹೊಂದುತ್ತದೆ."
  },
  "metrics": {
    "distanceKm": 2.1,
    "netEarningsPaise": 89000,
    "verifiedTrade": true
  }
}
```
