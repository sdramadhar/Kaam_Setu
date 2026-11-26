# ShramSetu AI — Routing & ETA Calculation Engine

**Routing Providers:** Open Source Routing Machine (OSRM) / Valhalla with configurable commercial provider failover (Google Maps / Mapbox Directions)  
**Coordination Layer:** `packages/provider-adapters/routing`  

---

## 1. Routing Engine Architecture

```mermaid
graph LR
    A["Origin (Worker Lat/Lng)"] --> ROUTER{"Routing Gateway Adapter"}
    B["Destination (Worksite Lat/Lng)"] --> ROUTER
    
    ROUTER -->|Primary Open Source| OSRM["Local / Hosted OSRM Engine"]
    ROUTER -->|Fallback Commercial| MAPS["Commercial API (Traffic-Aware)"]
    
    OSRM --> CALC["ETA & Polyline Normalizer"]
    MAPS --> CALC
    
    CALC --> POLY["Encoded Polyline (Leaflet/MapLibre)"]
    CALC --> METRICS["Distance in Meters & Duration in Seconds"]
```

---

## 2. Multi-Modal Commute Profiles

Unlike conventional delivery or cab apps that assume motor vehicles, blue-collar workers rely heavily on varied transit modes:

| Mode ID | Transit Type | Assumed Velocity Baseline | Cost Calculation Matrix |
| :--- | :--- | :--- | :--- |
| `WALKING` | Foot commute (< 3 km) | 4.5 km/h | 0 INR (Zero cost) |
| `BICYCLE` | Personal Bicycle (< 8 km) | 12.0 km/h | 0 INR |
| `TRANSIT` | City Bus (BMTC / DTC / BEST) | 18.0 km/h + 12m wait overhead | Base ₹10 + ₹1.5/km |
| `TWO_WHEELER` | Personal Motorcycle / Moped | 28.0 km/h | ₹3.5/km fuel estimate |
| `AUTO_RICKSHAW` | Shared Auto / Tuk-tuk | 22.0 km/h | Base ₹30 + ₹15/km |

---

## 3. Real-Time ETA Adjustment & Delay Detection

1. **Continuous Recalculation:** Every 3 location pings, the backend compares the current distance to destination against the expected elapsed time.
2. **Delay Alert Trigger:** If the projected arrival time slips by $> 15 \text{ minutes}$ relative to the initial ETA, the system triggers an automated in-app notification to the employer and prompts the worker with a 1-tap quick voice status update ("Stuck in traffic", "Flat tire", "Almost there").
3. **No Fabricated Data:** The platform never invents artificial traffic congestion or false ETA values. If routing providers are unreachable, the system uses straight-line Haversine distance with a conservative speed baseline (15 km/h) clearly flagged as an approximation.
