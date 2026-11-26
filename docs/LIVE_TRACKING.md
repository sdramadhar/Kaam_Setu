# ShramSetu AI — Live Tracking Architecture & Browser PWA Telemetry

**Real-time Protocol:** Authenticated Socket.IO over WSS with Redis Pub/Sub adapter  
**Channel Scoping:** Strict room isolation per `assignment:{id}`  

---

## 1. Live Tracking Architecture

```mermaid
sequenceDiagram
    autonumber
    actor W as Worker Device (PWA)
    participant WS as Socket.IO Gateway
    participant REDIS as Redis (Ephemeral Position Cache)
    participant DB as PostgreSQL (Telemetry Archive)
    actor E as Employer Radar Screen

    Note over W: Worker clicks "Start Journey"
    W->>WS: emit("START_TRACKING_SESSION", { assignmentId })
    WS->>REDIS: HSET active_sessions:{assignmentId} status="LIVE"
    
    loop Every 8-12 seconds (Adaptive interval)
        W->>WS: emit("WORKER_LOCATION_STREAM", { lat, lng, speed, heading, accuracy })
        WS->>REDIS: GEOADD worker_live_geo lng lat assignmentId
        WS->>WS: Calculate distance to worksite & ETA
        WS-->>E: emit("WORKER_LIVE_RADAR", { lat, lng, etaMinutes, distanceRemainingM })
    end

    Note over DB: Batched asynchronously by BullMQ every 60s
    WS->>DB: INSERT INTO location_updates (Telemetry batch)
    
    Note over W: Worker arrives at worksite geofence
    W->>WS: emit("ARRIVED_AT_WORKSITE", { assignmentId })
    WS->>REDIS: HDEL active_sessions:{assignmentId}
    WS-->>E: emit("TRACKING_SESSION_TERMINATED", { reason: "ARRIVED" })
    Note over W: GPS watchPosition terminated; Battery conserved
```

---

## 2. Adaptive Telemetry & Battery Optimization

To ensure battery conservation on budget smartphones without compromising safety or ETA accuracy, the tracking client employs an **Adaptive Frequency Controller**:

| Context / State | GPS Accuracy Level | Reporting Interval | Minimum Movement Threshold |
| :--- | :--- | :--- | :--- |
| **En-Route (Transit > 15 km/h)** | High (`enableHighAccuracy: true`) | Every 8 seconds | > 15 meters |
| **Walking / Congested (< 5 km/h)** | Medium | Every 15 seconds | > 8 meters |
| **Stationary / Traffic Signal** | Low | Every 30 seconds | > 5 meters |
| **Low Battery (< 20%)** | Battery Saver | Every 45 seconds | > 30 meters |

---

## 3. Browser PWA Telemetry Limitations & Mitigations

Browsers on Android and iOS aggressively throttle background JavaScript execution when the screen is locked or the browser tab is backgrounded. ShramSetu AI implements explicit mitigations:

1. **Foreground Wake Lock API:** While navigating, the app requests a Screen Wake Lock (`navigator.wakeLock.request('screen')`) to keep the display active during the commute.
2. **External Navigation Handoff:** Workers can tap "Open in Google Maps / Apple Maps" for native turn-by-turn navigation; upon returning to ShramSetu, the app reconnects WebSocket state immediately.
3. **Heartbeat Reconnection:** If WebSocket packets cease for >45 seconds, the employer radar displays an amber "Reconnecting with worker device" indicator rather than fabricating a false stale position.
