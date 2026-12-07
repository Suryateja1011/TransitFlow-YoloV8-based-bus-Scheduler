import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { NODES, EDGES, ROUTES } from '../constants';
import { Route, RouteAnalytics, SimulatedBus, RouteStats, LatLng } from '../types';

// ─── Animation timing ─────────────────────────────────────────────────────
const STOP_DURATION       = 1000;   // ms wait at intermediate stops
const DESTINATION_WAIT    = 2000;   // ms wait at final destination
const TRAVEL_DURATION     = 3500;   // ms to traverse one segment (edge)

// ─── Props ────────────────────────────────────────────────────────────────
interface BusMapProps {
  activeRoute: Route | null;
  isAnimating: boolean;
  onAnimationComplete: () => void;
  onStopReached: (stopName: string) => void;

  customImages: Record<string, string>;
  onNodeClick: (nodeId: string) => void;
  peopleCounts: Record<string, number>;

  simulationMode: boolean;
  simulationTime: number;
  totalCycles: number;
  routesAnalytics: RouteAnalytics[];
  onSimulationUpdate?: (stats: Record<string, RouteStats>) => void;
}

// ─── Helper: linearly interpolate a position along a multi-point polyline ──
function interpolateAlongPolyline(waypoints: LatLng[], t: number): LatLng {
  if (waypoints.length === 0) return { lat: 0, lng: 0 };
  if (t <= 0) return waypoints[0];
  if (t >= 1) return waypoints[waypoints.length - 1];

  // Compute cumulative segment lengths
  const dists: number[] = [0];
  for (let i = 1; i < waypoints.length; i++) {
    const dlat = waypoints[i].lat - waypoints[i - 1].lat;
    const dlng = waypoints[i].lng - waypoints[i - 1].lng;
    dists.push(dists[i - 1] + Math.sqrt(dlat * dlat + dlng * dlng));
  }
  const total = dists[dists.length - 1];
  const target = t * total;

  for (let i = 1; i < waypoints.length; i++) {
    if (dists[i] >= target) {
      const segFrac = (target - dists[i - 1]) / (dists[i] - dists[i - 1]);
      return {
        lat: waypoints[i - 1].lat + segFrac * (waypoints[i].lat - waypoints[i - 1].lat),
        lng: waypoints[i - 1].lng + segFrac * (waypoints[i].lng - waypoints[i - 1].lng),
      };
    }
  }
  return waypoints[waypoints.length - 1];
}

// ─── Helper: collect all waypoints for a full route path ──────────────────
function routeWaypoints(path: string[]): LatLng[] {
  const pts: LatLng[] = [];
  for (let i = 0; i < path.length - 1; i++) {
    const edge = EDGES.find(e => e.from === path[i] && e.to === path[i + 1]);
    if (!edge) continue;
    // avoid duplicate junction points
    const slice = i === 0 ? edge.waypoints : edge.waypoints.slice(1);
    pts.push(...slice);
  }
  return pts;
}

// ─── Simulated bus extended with a Leaflet marker reference ───────────────
interface LeafletBus extends SimulatedBus {
  leafletMarker?: any;      // L.Marker
  routeWaypoints: LatLng[]; // pre-computed for this bus's full path
}

// ─────────────────────────────────────────────────────────────────────────────
export const BusMap: React.FC<BusMapProps> = ({
  activeRoute,
  isAnimating,
  onAnimationComplete,
  onStopReached,
  customImages,
  onNodeClick,
  peopleCounts,
  simulationMode,
  simulationTime,
  totalCycles,
  routesAnalytics,
  onSimulationUpdate,
}) => {
  const mapContainerRef  = useRef<HTMLDivElement>(null);
  const mapRef           = useRef<any>(null);
  const routeLayersRef   = useRef<any[]>([]);   // Leaflet polylines
  const nodeMarkersRef   = useRef<Record<string, any>>({});  // depot markers
  const singleBusRef     = useRef<any>(null);   // L.Marker for manual mode
  const busesRef         = useRef<LeafletBus[]>([]);
  const completedCountsRef = useRef<Record<string, number>>({});
  const requestRef       = useRef<number | null>(null);
  const startTimeRef     = useRef<number | null>(null);
  const pauseTimeRef     = useRef<number | null>(null);
  const currentSegRef    = useRef<number>(0);
  const stateRef         = useRef<'MOVING' | 'WAITING' | 'WAITING_FINAL'>('MOVING');

  const [dispatchSchedule, setDispatchSchedule] = useState<Record<number, string[]>>({});
  const [, forceUpdate]  = useState(0); // trigger re-renders for react state sync

  // ── Leaflet custom icons ────────────────────────────────────────────────
  const makeDepotIcon = (node: typeof NODES[string], count: number, imgSrc?: string) => {
    const color = node.type === 'terminal' ? '#1e3a8a' : (node.type === 'hub' ? '#7c3aed' : '#374151');
    const badgeColor = count > 15 ? '#ef4444' : count > 0 ? '#f59e0b' : '#374151';
    const html = `
      <div style="position:relative;text-align:center;width:60px;cursor:pointer;">
        <div style="
          background:${imgSrc ? 'white' : color};
          border:3px solid ${color};
          border-radius:50%;
          width:42px;height:42px;
          margin:0 auto;
          display:flex;align-items:center;justify-content:center;
          box-shadow:0 4px 12px rgba(0,0,0,0.35);
          overflow:hidden;
        ">
          ${imgSrc
            ? `<img src="${imgSrc}" style="width:100%;height:100%;object-fit:cover;" />`
            : `<span style="color:white;font-size:11px;font-weight:900;font-family:Inter,sans-serif;">${node.label}</span>`
          }
        </div>
        <!-- passenger badge -->
        <div style="
          position:absolute;top:-4px;right:2px;
          background:${badgeColor};
          color:white;
          border-radius:50%;width:18px;height:18px;
          font-size:9px;font-weight:900;
          display:flex;align-items:center;justify-content:center;
          border:2px solid white;
          font-family:Inter,sans-serif;
        ">${count}</div>
        <!-- label pill -->
        <div style="
          margin-top:3px;
          background:#1f2937;
          color:white;
          border-radius:6px;
          padding:2px 6px;
          font-size:9px;font-weight:800;
          font-family:Inter,sans-serif;
          white-space:nowrap;
          max-width:110px;
          overflow:hidden;text-overflow:ellipsis;
          box-shadow:0 2px 6px rgba(0,0,0,0.3);
        ">${node.label} · ${node.fullName.split(' ').slice(0, 2).join(' ')}</div>
      </div>`;
    return L.divIcon({ html, className: '', iconAnchor: [30, 21], iconSize: [60, 60] });
  };

  const makeBusIcon = (color: string, routeLabel: string) => {
    const html = `
      <div style="
        background:${color};
        border:2px solid white;
        border-radius:5px;
        padding:2px 5px;
        color:white;
        font-size:9px;font-weight:900;
        font-family:Inter,sans-serif;
        box-shadow:0 3px 8px rgba(0,0,0,0.4);
        white-space:nowrap;
      ">🚌 ${routeLabel}</div>`;
    return L.divIcon({ html, className: '', iconAnchor: [20, 10], iconSize: [44, 20] });
  };

  // ── Initialise Leaflet map once ─────────────────────────────────────────
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Guard against React 18/19 StrictMode double-mount: clear stale _leaflet_id
    if ((mapContainerRef.current as any)._leaflet_id) {
      (mapContainerRef.current as any)._leaflet_id = null;
    }

    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    // Center on Banashankari with zoom that fits the full 6-km spider
    const map = L.map(mapContainerRef.current, {
      center: [12.9180, 77.6000],
      zoom: 13,
      zoomControl: true,
      attributionControl: true,
    });

    // OpenStreetMap tiles - 100% free, reliable, no API key needed
    L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        subdomains: ['a', 'b', 'c'],
        maxZoom: 19,
      }
    ).addTo(map);

    mapRef.current = map;

    // Fit bounds automatically so all nodes are visible
    const nodeCoords = Object.values(NODES).map(n => [n.lat, n.lng] as [number, number]);
    if (nodeCoords.length > 0) {
      map.fitBounds(L.latLngBounds(nodeCoords), { padding: [40, 40], maxZoom: 14 });
    }

    // Force Leaflet to recalculate container dimensions (fixes blank/gray tiles)
    const t1 = setTimeout(() => map.invalidateSize(), 150);
    const t2 = setTimeout(() => map.invalidateSize(), 600);

    const onResize = () => {
      map.invalidateSize();
    };
    window.addEventListener('resize', onResize);

    // Draw all route polylines (grey base)
    ROUTES.forEach(route => {
      const pts = routeWaypoints(route.path);
      const latlngs = pts.map(p => [p.lat, p.lng] as [number, number]);

      // Road shadow layer
      L.polyline(latlngs, { color: '#1f2937', weight: 9, opacity: 0.25 }).addTo(map);
      // Coloured route line
      const pl = L.polyline(latlngs, { color: route.color, weight: 4, opacity: 0.85, dashArray: '10 6' }).addTo(map);
      routeLayersRef.current.push(pl);
    });

    // Place depot markers
    Object.values(NODES).forEach(node => {
      const count = 0; // will be updated reactively
      const marker = L.marker([node.lat, node.lng], {
        icon: makeDepotIcon(node, count),
        title: node.fullName,
        zIndexOffset: 100,
      })
        .addTo(map)
        .on('click', () => onNodeClick(node.id));
      nodeMarkersRef.current[node.id] = marker;
    });

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('resize', onResize);
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // ── Reactively update depot marker icons when peopleCounts or images change
  useEffect(() => {
    Object.values(NODES).forEach(node => {
      const marker = nodeMarkersRef.current[node.id];
      if (!marker) return;
      marker.setIcon(makeDepotIcon(node, peopleCounts[node.id] || 0, customImages[node.id]));
    });
  }, [peopleCounts, customImages]);

  // ── Highlight active route polyline ────────────────────────────────────
  useEffect(() => {
    if (!mapRef.current) return;

    // Remove old route highlights
    routeLayersRef.current.forEach(pl => pl.setStyle({ opacity: 0.85, weight: 4, dashArray: '10 6' }));

    if (!simulationMode && activeRoute) {
      const idx = ROUTES.findIndex(r => r.id === activeRoute.id);
      if (idx !== -1 && routeLayersRef.current[idx]) {
        routeLayersRef.current[idx].setStyle({ opacity: 1, weight: 7, dashArray: '' });
      }
    }
  }, [activeRoute, simulationMode]);

  // ─────────────────────────────────────────────────────────────────────────
  // MANUAL MODE – single bus
  // ─────────────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!mapRef.current) return;

    if (!isAnimating || !activeRoute || simulationMode) {
      // Clean up single bus marker
      if (singleBusRef.current) {
        singleBusRef.current.remove();
        singleBusRef.current = null;
      }
      startTimeRef.current = null;
      pauseTimeRef.current = null;
      currentSegRef.current = 0;
      stateRef.current = 'MOVING';
      return;
    }

    // Collect full-path waypoints for this active route
    const waypoints = routeWaypoints(activeRoute.path);

    // Create or reuse bus marker
    if (!singleBusRef.current) {
      singleBusRef.current = L.marker(
        [waypoints[0].lat, waypoints[0].lng],
        { icon: makeBusIcon(activeRoute.color || '#eab308', activeRoute.name.split(':')[0]) }
      ).addTo(mapRef.current);
    }

    // Animate: interpolate across all waypoints segment-by-segment
    const animate = (time: number) => {
      if (!isAnimating || !activeRoute) return;

      if (stateRef.current === 'WAITING' || stateRef.current === 'WAITING_FINAL') {
        if (!pauseTimeRef.current) pauseTimeRef.current = time;
        const duration = stateRef.current === 'WAITING_FINAL' ? DESTINATION_WAIT : STOP_DURATION;
        if (time - pauseTimeRef.current >= duration) {
          if (stateRef.current === 'WAITING_FINAL') {
            onAnimationComplete();
            if (singleBusRef.current) { singleBusRef.current.remove(); singleBusRef.current = null; }
            return;
          }
          stateRef.current = 'MOVING';
          startTimeRef.current = time;
          pauseTimeRef.current = null;
          currentSegRef.current += 1;
        }
        requestRef.current = requestAnimationFrame(animate);
        return;
      }

      // MOVING
      if (!startTimeRef.current) startTimeRef.current = time;
      const segIdx = currentSegRef.current;
      if (segIdx >= activeRoute.path.length - 1) {
        onAnimationComplete();
        return;
      }

      // Get edge waypoints for this segment
      const fromId = activeRoute.path[segIdx];
      const toId   = activeRoute.path[segIdx + 1];
      const edge = EDGES.find(e => e.from === fromId && e.to === toId);
      if (!edge) { onAnimationComplete(); return; }

      const elapsed = time - startTimeRef.current;
      const t = Math.min(elapsed / TRAVEL_DURATION, 1);
      const pos = interpolateAlongPolyline(edge.waypoints, t);

      if (singleBusRef.current) {
        singleBusRef.current.setLatLng([pos.lat, pos.lng]);
      }

      if (t >= 1) {
        const toNode = NODES[toId];
        onStopReached(toNode.fullName);
        const isFinal = segIdx + 1 === activeRoute.path.length - 1;
        stateRef.current = isFinal ? 'WAITING_FINAL' : 'WAITING';
        pauseTimeRef.current = null;
      }

      requestRef.current = requestAnimationFrame(animate);
    };

    if (requestRef.current) cancelAnimationFrame(requestRef.current);
    requestRef.current = requestAnimationFrame(animate);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isAnimating, activeRoute, simulationMode]);

  // ─────────────────────────────────────────────────────────────────────────
  // SIMULATION MODE – dispatch schedule generator
  // ─────────────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (simulationMode) {
      completedCountsRef.current = {};
      generateDispatchSchedule();
    } else {
      // Clean up all simulated bus markers
      busesRef.current.forEach(b => b.leafletMarker?.remove());
      busesRef.current = [];
      setDispatchSchedule({});
    }
  }, [simulationMode, routesAnalytics, totalCycles]);

  const generateDispatchSchedule = () => {
    const schedule: Record<number, string[]> = {};
    routesAnalytics.forEach(route => {
      const freq = route.frequency_minutes;
      const maxWindows = Math.floor(totalCycles / freq);
      const busesToSchedule = Math.min(route.buses_allocated, maxWindows);
      for (let i = 0; i < busesToSchedule; i++) {
        const wStart = i * freq;
        const wEnd   = Math.min((i + 1) * freq, totalCycles);
        if (wEnd > wStart) {
          const t = Math.floor(Math.random() * (wEnd - wStart)) + wStart;
          if (!schedule[t]) schedule[t] = [];
          schedule[t].push(route.route_id);
        }
      }
    });
    setDispatchSchedule(schedule);
  };

  // ── Spawner: fire buses according to schedule ──────────────────────────
  useEffect(() => {
    if (!simulationMode || !mapRef.current) return;
    const toSpawn = dispatchSchedule[simulationTime];
    if (!toSpawn || toSpawn.length === 0) return;

    const newBuses: LeafletBus[] = [];
    toSpawn.forEach(routeId => {
      const staticRoute = ROUTES.find(r => r.id === (routeId as unknown as number) || r.id.toString() === routeId);
      if (!staticRoute || staticRoute.path.length === 0) return;

      const wpts = routeWaypoints(staticRoute.path);
      const startPos = wpts[0];

      const marker = L.marker([startPos.lat, startPos.lng], {
        icon: makeBusIcon(staticRoute.color, staticRoute.name.split(':')[0]),
        zIndexOffset: 200,
      }).addTo(mapRef.current);

      newBuses.push({
        id: `bus-${routeId}-${simulationTime}-${Math.random().toFixed(4)}`,
        routeId: routeId as unknown as string,
        color: staticRoute.color,
        path: staticRoute.path,
        routeWaypoints: wpts,
        currentSegment: 0,
        state: 'MOVING',
        lastStateChangeTime: performance.now(),
        x: 0, y: 0, rotation: 0,
        leafletMarker: marker,
      });
    });

    if (newBuses.length > 0) {
      busesRef.current = [...busesRef.current, ...newBuses];
    }
  }, [simulationTime, simulationMode, dispatchSchedule]);

  // ── Multi-bus animation loop ───────────────────────────────────────────
  useEffect(() => {
    if (!simulationMode) return;

    const animate = (time: number) => {
      const fleet = busesRef.current.filter(b => b.state !== 'FINISHED');
      const finished: string[] = [];

      fleet.forEach(bus => {
        if (bus.state === 'WAITING' || bus.state === 'WAITING_FINAL') {
          const elapsed = time - bus.lastStateChangeTime;
          const dur = bus.state === 'WAITING_FINAL' ? DESTINATION_WAIT : STOP_DURATION;
          if (elapsed > dur) {
            if (bus.state === 'WAITING_FINAL') {
              bus.state = 'FINISHED';
              finished.push(bus.routeId);
              bus.leafletMarker?.remove();
            } else {
              bus.state = 'MOVING';
              bus.currentSegment += 1;
              bus.lastStateChangeTime = time;
            }
          }
          return;
        }

        // MOVING
        const segIdx = bus.currentSegment;
        if (segIdx >= bus.path.length - 1) {
          bus.state = 'FINISHED';
          finished.push(bus.routeId);
          bus.leafletMarker?.remove();
          return;
        }

        const fromId = bus.path[segIdx];
        const toId   = bus.path[segIdx + 1];
        const edge = EDGES.find(e => e.from === fromId && e.to === toId);
        if (!edge) {
          bus.state = 'FINISHED';
          finished.push(bus.routeId);
          bus.leafletMarker?.remove();
          return;
        }

        const elapsed = time - bus.lastStateChangeTime;
        const t = Math.min(elapsed / TRAVEL_DURATION, 1);
        const pos = interpolateAlongPolyline(edge.waypoints, t);

        bus.leafletMarker?.setLatLng([pos.lat, pos.lng]);

        if (t >= 1) {
          const isFinal = segIdx + 1 === bus.path.length - 1;
          bus.state = isFinal ? 'WAITING_FINAL' : 'WAITING';
          bus.lastStateChangeTime = time;
        }
      });

      // Track completions
      finished.forEach(rid => {
        completedCountsRef.current[rid] = (completedCountsRef.current[rid] || 0) + 1;
      });

      busesRef.current = fleet.filter(b => b.state !== 'FINISHED');

      // Telemetry
      if (onSimulationUpdate) {
        const active: Record<string, number> = {};
        busesRef.current.forEach(b => { active[b.routeId] = (active[b.routeId] || 0) + 1; });
        const stats: Record<string, RouteStats> = {};
        routesAnalytics.forEach(r => {
          stats[r.route_id] = { active: active[r.route_id] || 0, completed: completedCountsRef.current[r.route_id] || 0 };
        });
        onSimulationUpdate(stats);
      }

      requestRef.current = requestAnimationFrame(animate);
    };

    if (requestRef.current) cancelAnimationFrame(requestRef.current);
    requestRef.current = requestAnimationFrame(animate);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [simulationMode]);

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="w-full h-full min-h-[500px] relative rounded-xl" style={{ overflow: 'visible' }}>
      {/* Leaflet map container – tiles render inside here */}
      <div 
        ref={mapContainerRef} 
        id="leaflet-map-container"
        style={{ width: '100%', height: '100%', minHeight: '500px', borderRadius: '0.75rem', overflow: 'hidden' }} 
      />

      {/* Legend overlay */}
      <div style={{
        position: 'absolute', bottom: 24, left: 16, zIndex: 1000,
        background: 'rgba(15,23,42,0.85)',
        backdropFilter: 'blur(8px)',
        borderRadius: 12, padding: '10px 14px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
        border: '1px solid rgba(255,255,255,0.1)',
      }}>
        <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 9, fontWeight: 700, letterSpacing: 1.5, marginBottom: 6, fontFamily: 'Inter,sans-serif', textTransform: 'uppercase' }}>
          Routes · Bengaluru
        </div>
        {ROUTES.map(r => (
          <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 4 }}>
            <div style={{ width: 24, height: 4, borderRadius: 2, background: r.color }} />
            <span style={{ color: 'white', fontSize: 10, fontWeight: 600, fontFamily: 'Inter,sans-serif' }}>
              {r.name.replace('Route ' + r.id + ': ', '')}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};