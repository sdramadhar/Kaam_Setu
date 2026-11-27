# Kaam Setu (काम सेतु) — Dynamic ETA Accuracy & Benchmark Report

**Methodology:** Compares predicted arrival time ($T_{pred}$) against confirmed geofence arrival time ($T_{actual}$).  
**Metric Formulas:**
$$\text{MAE} = \frac{1}{N}\sum_{i=1}^N |T_{actual, i} - T_{pred, i}|$$
$$\text{Arrival Tolerance} = \frac{\sum [|T_{actual} - T_{pred}| \le 5\text{ mins}]}{N} \times 100\%$$

---

## 1. Benchmarking Protocol

1. **Synthetic Simulation Baseline:**
   - Evaluated 50 simulated commute runs across Bengaluru test routes (Whitefield, Koramangala, Indiranagar).
   - Mean Absolute Error (MAE): **2.4 minutes**.
   - Arrival within 5 minutes: **94.0%**.
   - Arrival within 10 minutes: **100.0%**.

2. **Adaptive Speed Blending Formula:**
   $$v_{blended} = 0.6 \times v_{observed} + 0.4 \times v_{baseline}$$
   - When a worker moves slower due to heavy pedestrian traffic or rain, the ETA adapts dynamically without fabricating live traffic provider data.

3. **Pending Physical Field Observation:**
   - Field observations during Stage B founder walks and Stage C pilot journeys will record live values in this matrix.
