'use client';

import React, { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';

export interface OsmMapMarker {
  id: string;
  latitude: number;
  longitude: number;
  label: string;
  subtitle?: string;
  kind?: 'worker' | 'worksite' | 'live_worker' | 'selected';
  radiusMeters?: number;
}

export interface LiveOsmMapProps {
  center?: { latitude: number; longitude: number } | null;
  zoom?: number;
  heightClass?: string;
  selectedLocation?: { latitude: number; longitude: number; label?: string } | null;
  onLocationSelect?: (latitude: number, longitude: number) => void;
  markers?: OsmMapMarker[];
  routePolyline?: Array<{ latitude: number; longitude: number }>;
  className?: string;
}

export function LiveOsmMap({
  center,
  zoom = 13,
  heightClass = 'h-72',
  selectedLocation,
  onLocationSelect,
  markers = [],
  routePolyline = [],
  className = '',
}: LiveOsmMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const layerGroupRef = useRef<any>(null);
  const leafletRef = useRef<any>(null);
  const onSelectRef = useRef(onLocationSelect);

  useEffect(() => {
    onSelectRef.current = onLocationSelect;
  }, [onLocationSelect]);

  useEffect(() => {
    let mounted = true;

    async function initMap() {
      if (!containerRef.current || mapRef.current) return;
      const L = (await import('leaflet')).default;
      if (!mounted || !containerRef.current) return;

      leafletRef.current = L;
      const initialLat = selectedLocation?.latitude ?? center?.latitude ?? 12.9716;
      const initialLon = selectedLocation?.longitude ?? center?.longitude ?? 77.5946;
      const initialZoom = center || selectedLocation ? zoom : 5;

      const map = L.map(containerRef.current, {
        center: [initialLat, initialLon],
        zoom: initialZoom,
        zoomControl: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      const group = L.layerGroup().addTo(map);
      mapRef.current = map;
      layerGroupRef.current = group;

      map.on('click', (e: any) => {
        if (onSelectRef.current) {
          onSelectRef.current(
            Number(e.latlng.lat.toFixed(6)),
            Number(e.latlng.lng.toFixed(6))
          );
        }
      });
    }

    initMap();

    return () => {
      mounted = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        layerGroupRef.current = null;
      }
    };
    // Initialize map instance once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    const L = leafletRef.current;
    if (!map || !group || !L) return;

    group.clearLayers();
    const boundsPoints: [number, number][] = [];

    const createPinIcon = (color: string, pulse = false) =>
      L.divIcon({
        className: 'kaamsetu-osm-pin',
        html: `<div style="width:18px;height:18px;border-radius:9999px;background:${color};border:3px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.35);${pulse ? 'outline:4px solid rgba(16,185,129,0.35);' : ''}"></div>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      });

    if (routePolyline.length > 1) {
      const latlngs = routePolyline.map((p) => [p.latitude, p.longitude] as [number, number]);
      L.polyline(latlngs, {
        color: '#2563eb',
        weight: 4,
        opacity: 0.85,
      }).addTo(group);
      latlngs.forEach((pt) => boundsPoints.push(pt));
    }

    markers.forEach((m) => {
      const color =
        m.kind === 'live_worker'
          ? '#059669'
          : m.kind === 'worksite'
          ? '#dc2626'
          : m.kind === 'selected'
          ? '#2563eb'
          : '#047857';

      const marker = L.marker([m.latitude, m.longitude], {
        icon: createPinIcon(color, m.kind === 'live_worker'),
      });
      const safeTitle = m.label.replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const safeSub = (m.subtitle || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      marker.bindPopup(`<strong>${safeTitle}</strong>${safeSub ? `<br/><span style="font-size:12px;color:#475569">${safeSub}</span>` : ''}`);
      marker.addTo(group);
      boundsPoints.push([m.latitude, m.longitude]);

      if (m.radiusMeters && m.radiusMeters > 0) {
        L.circle([m.latitude, m.longitude], {
          radius: m.radiusMeters,
          color: '#059669',
          fillColor: '#10b981',
          fillOpacity: 0.12,
          weight: 1,
        }).addTo(group);
      }
    });

    if (selectedLocation) {
      const selMarker = L.marker([selectedLocation.latitude, selectedLocation.longitude], {
        icon: createPinIcon('#2563eb', false),
      });
      if (selectedLocation.label) {
        selMarker.bindPopup(selectedLocation.label.replace(/</g, '&lt;').replace(/>/g, '&gt;'));
      }
      selMarker.addTo(group);
      boundsPoints.push([selectedLocation.latitude, selectedLocation.longitude]);
    }

    if (boundsPoints.length > 1) {
      map.fitBounds(boundsPoints, { padding: [28, 28], maxZoom: 15 });
    } else if (boundsPoints.length === 1) {
      map.setView(boundsPoints[0], zoom);
    } else if (center) {
      map.setView([center.latitude, center.longitude], zoom);
    }
  }, [center, zoom, selectedLocation, markers, routePolyline]);

  return (
    <div
      ref={containerRef}
      className={`w-full ${heightClass} rounded-xl border border-slate-200 overflow-hidden bg-slate-100 z-0 ${className}`}
      aria-label="OpenStreetMap Interactive Map"
    />
  );
}
