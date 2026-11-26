# ShramSetu AI — Geolocation & Spatial Intelligence Architecture

**Spatial Database:** PostgreSQL 16 with PostGIS 3.4  
**Spatial Reference System:** WGS 84 (EPSG:4326) / Spherical Geography  
**Frontend Mapping:** MapLibre GL JS with OpenMapTiles vector schema  

---

## 1. Geospatial Subsystem Architecture

```mermaid
graph TD
    subgraph BrowserMobile ["Client Geolocation Layer"]
        GPS["Browser Geolocation API (watchPosition)"]
        ACC_FILTER["Kalman / Accuracy Filter (Discard > 35m)"]
        JITTER["Privacy Masker (500m blur for public profiles)"]
        GPS --> ACC_FILTER --> JITTER
    end

    subgraph EdgeIngress ["WebSocket Location Gateway"]
        WS_GW["Socket.IO Location Ingestion Pod"]
        AUTH_VAL["Assignment State & Permission Validator"]
        WS_GW --> AUTH_VAL
    end

    subgraph SpatialStorage ["Spatial Engine & PostGIS"]
        REDIS_GEO["Redis Geospatial Index (GEOADD / GEORADIUS)"]
        PG_POSTGIS["PostgreSQL PostGIS Table (GiST Indexes)"]
        AUTH_VAL --> REDIS_GEO
        AUTH_VAL --> PG_POSTGIS
    end

    subgraph DownstreamClients ["Authorized Observers"]
        EMP_DASH["Employer Live Radar (Worker en-route)"]
        GEOFENCE_ENGINE["Geofence Entry / Check-in Detector"]
        REDIS_GEO --> EMP_DASH
        REDIS_GEO --> GEOFENCE_ENGINE
    end
```

---

## 2. Core Spatial Queries & PostGIS Indexes

### 2.1 Hyperlocal Nearby Search
```sql
-- Discover active workers within search radius R meters of worksite (lat, lng)
SELECT 
    wp.user_id,
    u.full_name,
    wp.average_rating,
    wp.daily_rate_expected_paise,
    ST_Distance(wp.current_location, ST_SetSRID(ST_MakePoint($longitude, $latitude), 4326)::geography) AS distance_meters
FROM worker_profiles wp
JOIN users u ON u.id = wp.user_id
WHERE wp.is_available_now = TRUE
  AND ST_DWithin(
      wp.current_location, 
      ST_SetSRID(ST_MakePoint($longitude, $latitude), 4326)::geography, 
      $radius_meters
  )
ORDER BY distance_meters ASC
LIMIT 50;
```

### 2.2 Geofence Arrival Validation
```sql
-- Validate whether worker coordinates fall inside worksite circular geofence
SELECT 
    w.id AS worksite_id,
    ST_DWithin(
        w.location,
        ST_SetSRID(ST_MakePoint($worker_lng, $worker_lat), 4326)::geography,
        w.geofence_radius_meters
    ) AS is_inside_geofence,
    ST_Distance(
        w.location,
        ST_SetSRID(ST_MakePoint($worker_lng, $worker_lat), 4326)::geography
    ) AS distance_to_perimeter_meters
FROM worksites w
WHERE w.id = $target_worksite_id;
```

---

## 3. Privacy-Preserving Location Controls

1. **Home Address Masking:** Worker residential coordinates are never displayed with pinpoint precision on public employer maps. Instead, a randomized 300m–500m Gaussian jitter is applied, rendering only the general neighborhood or labor junction.
2. **Strict Temporal Boundaries:** Continuous live GPS streaming activates ONLY when the worker clicks "Start Journey" on an accepted assignment (`STATUS = EN_ROUTE`) and terminates immediately upon geofence check-in or assignment cancellation.
3. **Data Retention & Expiry:** High-frequency breadcrumb coordinates (`location_updates`) are purged after 30 days. Only summarized journey telemetry (total travel distance, departure time, arrival time) is retained for audit records.
