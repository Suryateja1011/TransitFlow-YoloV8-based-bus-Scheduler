import { Node, Edge, Route } from './types';

// ─────────────────────────────────────────────────────────────────────────────
// SPIDER-LAYOUT BENGALURU BUS NETWORK
//
// Banashankari (B1) is the CENTRAL DEPOT.
// One main trunk runs east → B2 → B3 (first branch hub).
// B3 splits into:
//   • Upper arm  → B4 → B5  (northeast, Route 1)
//   • Lower trunk → B6       (southeast hub, Routes 2/3/4)
//       B6 splits into THREE branches:
//         • B7  (east,        Route 2)
//         • B8→B9 (southeast, Route 3)
//         • B10 (south,       Route 4)
//
// All coordinates are within ~6 km of Banashankari for a tight spider view.
// ─────────────────────────────────────────────────────────────────────────────

export const CANVAS_WIDTH  = 1000;
export const CANVAS_HEIGHT = 700;

export const NODES: Record<string, Node> = {
  // ── Origin ──────────────────────────────────────────────────────────────
  B1: {
    id: 'B1', label: 'B1',
    fullName: 'Banashankari Bus Depot',
    lat: 12.9256, lng: 77.5468,
    x: 100, y: 350, type: 'terminal',
  },

  // ── Main trunk ──────────────────────────────────────────────────────────
  B2: {
    id: 'B2', label: 'B2',
    fullName: 'Jayanagar 4th Block',
    lat: 12.9256, lng: 77.5720,
    x: 250, y: 350, type: 'stop',
  },
  B3: {
    id: 'B3', label: 'B3',
    fullName: 'Dairy Circle Hub',
    lat: 12.9256, lng: 77.5970,
    x: 400, y: 350, type: 'hub',
  },

  // ── Upper arm (Route 1 → northeast) ─────────────────────────────────────
  B4: {
    id: 'B4', label: 'B4',
    fullName: 'Koramangala 1st Block',
    lat: 12.9420, lng: 77.6140,
    x: 550, y: 200, type: 'stop',
  },
  B5: {
    id: 'B5', label: 'B5',
    fullName: 'Indiranagar TTMC',
    lat: 12.9590, lng: 77.6390,
    x: 750, y: 200, type: 'terminal',
  },

  // ── Lower branch hub ─────────────────────────────────────────────────────
  B6: {
    id: 'B6', label: 'B6',
    fullName: 'Silk Board Junction',
    lat: 12.9100, lng: 77.6220,
    x: 550, y: 500, type: 'hub',
  },

  // ── B6 branch: east → Route 2 ────────────────────────────────────────────
  B7: {
    id: 'B7', label: 'B7',
    fullName: 'HSR Layout Depot',
    lat: 12.9100, lng: 77.6500,
    x: 750, y: 350, type: 'terminal',
  },

  // ── B6 branch: southeast → Route 3 ──────────────────────────────────────
  B8: {
    id: 'B8', label: 'B8',
    fullName: 'Bommanahalli',
    lat: 12.8960, lng: 77.6320,
    x: 750, y: 500, type: 'stop',
  },
  B9: {
    id: 'B9', label: 'B9',
    fullName: 'Electronic City Depot',
    lat: 12.8750, lng: 77.6450,
    x: 900, y: 500, type: 'terminal',
  },

  // ── B6 branch: south → Route 4 ──────────────────────────────────────────
  B10: {
    id: 'B10', label: 'B10',
    fullName: 'BTM Layout Station',
    lat: 12.9100, lng: 77.6090,
    x: 750, y: 650, type: 'terminal',
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// EDGES — GPS waypoints follow actual road corridors.
// Kept short (≤6 km) so the spider renders tightly at zoom 13.
// ─────────────────────────────────────────────────────────────────────────────
export const EDGES: Edge[] = [
  // B1 → B2  (Kanakapura Road / 30th Cross, due east)
  {
    from: 'B1', to: 'B2',
    waypoints: [
      { lat: 12.9256, lng: 77.5468 },
      { lat: 12.9256, lng: 77.5570 },
      { lat: 12.9256, lng: 77.5670 },
      { lat: 12.9256, lng: 77.5720 },
    ],
    controlPointOffset: { x: 0, y: -20 },
  },

  // B2 → B3  (11th Main → Inner Ring Road / Dairy Circle, due east)
  {
    from: 'B2', to: 'B3',
    waypoints: [
      { lat: 12.9256, lng: 77.5720 },
      { lat: 12.9256, lng: 77.5820 },
      { lat: 12.9256, lng: 77.5900 },
      { lat: 12.9256, lng: 77.5970 },
    ],
    controlPointOffset: { x: 0, y: 20 },
  },

  // ── UPPER ARM ────────────────────────────────────────────────────────────
  // B3 → B4  (IRR north-east towards Koramangala)
  {
    from: 'B3', to: 'B4',
    waypoints: [
      { lat: 12.9256, lng: 77.5970 },
      { lat: 12.9310, lng: 77.6030 },
      { lat: 12.9370, lng: 77.6080 },
      { lat: 12.9420, lng: 77.6140 },
    ],
    controlPointOffset: { x: -20, y: 50 },
  },
  // B4 → B5  (Sarjapur Road north to Indiranagar TTMC)
  {
    from: 'B4', to: 'B5',
    waypoints: [
      { lat: 12.9420, lng: 77.6140 },
      { lat: 12.9480, lng: 77.6220 },
      { lat: 12.9530, lng: 77.6300 },
      { lat: 12.9590, lng: 77.6390 },
    ],
    controlPointOffset: { x: 0, y: -30 },
  },

  // ── LOWER TRUNK ──────────────────────────────────────────────────────────
  // B3 → B6  (Hosur Road south to Silk Board)
  {
    from: 'B3', to: 'B6',
    waypoints: [
      { lat: 12.9256, lng: 77.5970 },
      { lat: 12.9200, lng: 77.6050 },
      { lat: 12.9150, lng: 77.6130 },
      { lat: 12.9100, lng: 77.6220 },
    ],
    controlPointOffset: { x: -20, y: -50 },
  },

  // ── B6 BRANCHES ──────────────────────────────────────────────────────────
  // B6 → B7  (ORR east to HSR Layout Depot)
  {
    from: 'B6', to: 'B7',
    waypoints: [
      { lat: 12.9100, lng: 77.6220 },
      { lat: 12.9100, lng: 77.6320 },
      { lat: 12.9100, lng: 77.6420 },
      { lat: 12.9100, lng: 77.6500 },
    ],
    controlPointOffset: { x: -50, y: 50 },
  },

  // B6 → B8  (Hosur Road south-east to Bommanahalli)
  {
    from: 'B6', to: 'B8',
    waypoints: [
      { lat: 12.9100, lng: 77.6220 },
      { lat: 12.9050, lng: 77.6250 },
      { lat: 12.9010, lng: 77.6280 },
      { lat: 12.8960, lng: 77.6320 },
    ],
    controlPointOffset: { x: 0, y: 20 },
  },

  // B8 → B9  (Hosur Road south to Electronic City)
  {
    from: 'B8', to: 'B9',
    waypoints: [
      { lat: 12.8960, lng: 77.6320 },
      { lat: 12.8900, lng: 77.6370 },
      { lat: 12.8840, lng: 77.6410 },
      { lat: 12.8750, lng: 77.6450 },
    ],
    controlPointOffset: { x: 0, y: -20 },
  },

  // B6 → B10  (short spur west to BTM Layout)
  {
    from: 'B6', to: 'B10',
    waypoints: [
      { lat: 12.9100, lng: 77.6220 },
      { lat: 12.9100, lng: 77.6175 },
      { lat: 12.9100, lng: 77.6130 },
      { lat: 12.9100, lng: 77.6090 },
    ],
    controlPointOffset: { x: -50, y: -50 },
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// ROUTES — 4 routes, all starting at Banashankari (B1)
// ─────────────────────────────────────────────────────────────────────────────
export const ROUTES: Route[] = [
  {
    id: 1,
    name: 'Route 1: Banashankari → Indiranagar',
    path: ['B1', 'B2', 'B3', 'B4', 'B5'],
    color: '#10b981',   // Emerald
  },
  {
    id: 2,
    name: 'Route 2: Banashankari → HSR Layout',
    path: ['B1', 'B2', 'B3', 'B6', 'B7'],
    color: '#3b82f6',   // Blue
  },
  {
    id: 3,
    name: 'Route 3: Banashankari → Electronic City',
    path: ['B1', 'B2', 'B3', 'B6', 'B8', 'B9'],
    color: '#f59e0b',   // Amber
  },
  {
    id: 4,
    name: 'Route 4: Banashankari → BTM Layout',
    path: ['B1', 'B2', 'B3', 'B6', 'B10'],
    color: '#8b5cf6',   // Violet
  },
];
