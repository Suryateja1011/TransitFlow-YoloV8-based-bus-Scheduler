export interface Point {
  x: number;
  y: number;
}

export interface LatLng {
  lat: number;
  lng: number;
}

export interface Node {
  id: string;
  label: string;
  fullName: string;           // Real Bengaluru location name
  lat: number;
  lng: number;
  // Legacy canvas coords kept for compatibility (unused after Leaflet migration)
  x: number;
  y: number;
  type?: 'terminal' | 'stop' | 'hub';
}

export interface Edge {
  from: string;
  to: string;
  // Road following waypoints (lat/lng). Includes from-node and to-node positions.
  waypoints: LatLng[];
  // Legacy kept for any remaining geometry utils (unused after migration)
  controlPointOffset: Point;
}

export interface Route {
  id: number;
  name: string;
  path: string[]; // Array of Node IDs
  color: string;
}

// Single Bus State (Manual Mode)
export interface BusState {
  x: number;
  y: number;
  rotation: number;
  isVisible: boolean;
  currentStopLabel?: string;
}

// Backend Analytics Data
export interface RouteAnalytics {
  route_id: string;
  route_name: string;
  total_people: number;
  probability: number;
  buses_allocated: number;
  frequency_minutes: number; // Treated as seconds for simulation
}

export interface BackendResponse {
  slot_counts: Record<string, number>;
  routes: RouteAnalytics[];
  saved_buses: number;

  created_trips: {
    trip_id: string;
    bus_id: string;
    driver_id: string;
    conductor_id: string;
  }[];
}

// Multi-Bus Simulation State
export interface SimulatedBus {
  id: string;
  routeId: string;
  color: string;
  path: string[];
  
  // Animation State
  currentSegment: number;
  state: 'MOVING' | 'WAITING' | 'WAITING_FINAL' | 'FINISHED';
  lastStateChangeTime: number; // timestamp
  
  // Visual Position
  x: number;
  y: number;
  rotation: number;
}

// Real-time Telemetry
export interface RouteStats {
  active: number;
  completed: number;
}