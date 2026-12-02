/** Percentage coordinates on /maps/campus-map.png (full image incl. legend). */
export const MAP_IMAGE_SRC = "/maps/campus-map.png";

/**
 * Eco-hub / package origin at Centennial Student Union (SU).
 * Coordinates from color-scan of building footprints on the weekday visit map.
 */
export const MAP_HUB = {
  id: "hub",
  building: "CSU",
  label: "CSU Hub",
  x: 34.5,
  y: 63.0,
};

/**
 * Destination pins calibrated by scanning building-color blobs on the map image.
 * Coordinates are % of image width/height.
 */
export const BUILDING_MARKERS = {
  CSU: {
    x: 34.5,
    y: 63.0,
    shortLabel: "SU",
    label: "Centennial Student Union",
  },
  "Armstrong Hall": {
    x: 48.5,
    y: 56.5,
    shortLabel: "AH",
    label: "Armstrong Hall",
  },
  "Memorial Library": {
    x: 37.3,
    y: 50.4,
    shortLabel: "ML",
    label: "Memorial Library",
  },
  "Wissink Hall": {
    x: 56.0,
    y: 48.5,
    shortLabel: "WH",
    label: "Wissink Hall",
  },
  "Morris Hall": {
    x: 50.0,
    y: 65.5,
    shortLabel: "MH",
    label: "Morris Hall",
  },
  "Nelson Hall": {
    x: 51.0,
    y: 49.0,
    shortLabel: "NH",
    label: "Nelson Hall",
  },
  "Wigley Administration Center": {
    x: 43.5,
    y: 66.0,
    shortLabel: "WA",
    label: "Wigley Administration Center",
  },
  "Trafton Science Center": {
    x: 64.0,
    y: 47.7,
    shortLabel: "TR",
    label: "Trafton Science Center",
  },
  "Ford Hall": {
    x: 67.0,
    y: 58.0,
    shortLabel: "FH",
    label: "Ford Hall",
  },
  "Clinical Sciences Building": {
    x: 69.0,
    y: 62.6,
    shortLabel: "CS",
    label: "Clinical Sciences Building",
  },
  "Earley Center for Performing Arts": {
    x: 66.4,
    y: 37.2,
    shortLabel: "PA",
    label: "Earley Center for Performing Arts",
  },
  // Pennington Hall sits by Schellberg Gym / Highland North, above HC — not the north quad.
  "Pennington Hall": {
    x: 58.5,
    y: 69.5,
    shortLabel: "PH",
    label: "Pennington Hall",
  },
  "Wiecking Center": {
    x: 42.7,
    y: 10.2,
    shortLabel: "WC",
    label: "Wiecking Center",
  },
  "Taylor Center": {
    x: 78.4,
    y: 79.7,
    shortLabel: "TC",
    label: "Taylor Center",
  },
  "Myers Field House": {
    x: 66.0,
    y: 80.0,
    shortLabel: "MF",
    label: "Myers Field House",
  },
  "Otto Recreation Center": {
    x: 50.0,
    y: 81.5,
    shortLabel: "HC",
    label: "Otto Recreation Center",
  },
  "Carkoski Commons": {
    x: 31.0,
    y: 34.0,
    shortLabel: "CC",
    label: "Carkoski Commons",
  },
  "Julia A. Sears Residence Community": {
    x: 8.6,
    y: 60.2,
    shortLabel: "JS",
    label: "Julia A. Sears Residence Community",
  },
  "Crawford Residence Community": {
    x: 23.6,
    y: 28.4,
    shortLabel: "CR",
    label: "Crawford Residence Community",
  },
  "McElroy Residence Community": {
    x: 23.4,
    y: 38.9,
    shortLabel: "MC",
    label: "McElroy Residence Community",
  },
  "Preska Residence Community": {
    x: 28.0,
    y: 42.0,
    shortLabel: "PS",
    label: "Preska Residence Community",
  },
  "Alumni Foundation Center": {
    x: 62.0,
    y: 68.0,
    shortLabel: "AF",
    label: "Alumni Foundation Center",
  },
  "Maverick Innovation Gateway": {
    x: 58.0,
    y: 64.0,
    shortLabel: "MG",
    label: "Maverick Innovation Gateway",
  },
  "Center for Renewable Energy": {
    x: 31.0,
    y: 12.0,
    shortLabel: "RE",
    label: "Center for Renewable Energy",
  },
};

/**
 * Road network nodes on the weekday visit map (percent coords).
 * Edges only follow mapped campus roads / major drives.
 */
const ROAD_NODES = {
  // Ellis Avenue (N–S spine)
  ellis_malin: [49.0, 12.0],
  ellis_birchwood: [49.0, 28.0],
  ellis_maywood: [49.0, 42.0],
  ellis_library: [49.0, 52.0],
  ellis_south: [49.0, 68.0],
  ellis_lot6: [49.0, 76.0],
  ellis_stadium: [49.0, 88.0],

  // South Road (E–W past CSU)
  south_west: [22.0, 68.0],
  south_su: [36.0, 68.0],
  south_east: [62.0, 68.0],

  // Stadium Road (E–W athletics)
  stadium_west: [36.0, 88.0],
  stadium_mf: [66.0, 88.0],
  stadium_tc: [78.0, 88.0],

  // West Road / residential access
  west_js: [16.0, 60.0],
  west_crawford: [22.0, 30.0],
  west_maywood: [28.0, 42.0],

  // North campus (Malin / Val Imm)
  north_wc: [43.0, 14.0],
  north_re: [32.0, 14.0],

  // East academic / Trafton drives
  maywood_east: [60.0, 42.0],
  trafton_drive: [62.0, 52.0],
  ford_drive: [66.0, 58.0],
  cs_drive: [68.0, 62.0],
  pa_drive: [64.0, 38.0],
  highland_drive: [58.0, 70.0],
};

/** Undirected road edges between named nodes. */
const ROAD_EDGES = [
  // Ellis Avenue
  ["ellis_malin", "ellis_birchwood"],
  ["ellis_birchwood", "ellis_maywood"],
  ["ellis_maywood", "ellis_library"],
  ["ellis_library", "ellis_south"],
  ["ellis_south", "ellis_lot6"],
  ["ellis_lot6", "ellis_stadium"],

  // South Road
  ["south_west", "south_su"],
  ["south_su", "ellis_south"],
  ["ellis_south", "south_east"],
  ["south_east", "cs_drive"],

  // Stadium Road
  ["stadium_west", "ellis_stadium"],
  ["ellis_stadium", "stadium_mf"],
  ["stadium_mf", "stadium_tc"],

  // West / residential
  ["west_js", "south_west"],
  ["west_js", "west_maywood"],
  ["west_crawford", "west_maywood"],
  ["west_maywood", "ellis_maywood"],
  ["west_crawford", "ellis_birchwood"],

  // North
  ["ellis_malin", "north_wc"],
  ["north_wc", "north_re"],
  ["north_re", "ellis_birchwood"],

  // East academic
  ["ellis_maywood", "maywood_east"],
  ["maywood_east", "pa_drive"],
  ["maywood_east", "trafton_drive"],
  ["ellis_library", "trafton_drive"],
  ["trafton_drive", "ford_drive"],
  ["ford_drive", "cs_drive"],
  ["ellis_lot6", "highland_drive"],
  ["highland_drive", "south_east"],
  ["highland_drive", "stadium_mf"],
];

/** Preferred road access node for each building (keeps last hop short / on curb). */
const BUILDING_ACCESS = {
  CSU: "south_su",
  "Armstrong Hall": "ellis_library",
  "Memorial Library": "ellis_library",
  "Wissink Hall": "trafton_drive",
  "Morris Hall": "ellis_south",
  "Nelson Hall": "ellis_library",
  "Wigley Administration Center": "ellis_south",
  "Trafton Science Center": "trafton_drive",
  "Ford Hall": "ford_drive",
  "Clinical Sciences Building": "cs_drive",
  "Earley Center for Performing Arts": "pa_drive",
  "Pennington Hall": "highland_drive",
  "Wiecking Center": "north_wc",
  "Taylor Center": "stadium_tc",
  "Myers Field House": "stadium_mf",
  "Otto Recreation Center": "ellis_stadium",
  "Carkoski Commons": "west_maywood",
  "Julia A. Sears Residence Community": "west_js",
  "Crawford Residence Community": "west_crawford",
  "McElroy Residence Community": "west_maywood",
  "Preska Residence Community": "west_maywood",
  "Alumni Foundation Center": "cs_drive",
  "Maverick Innovation Gateway": "highland_drive",
  "Center for Renewable Energy": "north_re",
};

function dist(a, b) {
  const dx = a[0] - b[0];
  const dy = a[1] - b[1];
  return Math.hypot(dx, dy);
}

function buildAdjacency() {
  const graph = Object.fromEntries(
    Object.keys(ROAD_NODES).map((id) => [id, []]),
  );

  for (const [a, b] of ROAD_EDGES) {
    const weight = dist(ROAD_NODES[a], ROAD_NODES[b]);
    graph[a].push({ id: b, weight });
    graph[b].push({ id: a, weight });
  }

  return graph;
}

const ROAD_GRAPH = buildAdjacency();

function nearestRoadNode(point) {
  let bestId = null;
  let bestDist = Infinity;

  for (const [id, coords] of Object.entries(ROAD_NODES)) {
    const d = dist(point, coords);
    if (d < bestDist) {
      bestDist = d;
      bestId = id;
    }
  }

  return bestId;
}

/** Dijkstra over the campus road graph. */
function shortestRoadPath(startId, endId) {
  if (startId === endId) return [startId];

  const open = new Set(Object.keys(ROAD_NODES));
  const prev = {};
  const score = Object.fromEntries(
    Object.keys(ROAD_NODES).map((id) => [id, Infinity]),
  );
  score[startId] = 0;

  while (open.size) {
    let current = null;
    let best = Infinity;

    for (const id of open) {
      if (score[id] < best) {
        best = score[id];
        current = id;
      }
    }

    if (current === null || best === Infinity) break;
    if (current === endId) break;

    open.delete(current);

    for (const edge of ROAD_GRAPH[current]) {
      if (!open.has(edge.id)) continue;
      const next = score[current] + edge.weight;
      if (next < score[edge.id]) {
        score[edge.id] = next;
        prev[edge.id] = current;
      }
    }
  }

  if (score[endId] === Infinity) return [startId, endId];

  const path = [endId];
  while (path[0] !== startId) {
    path.unshift(prev[path[0]]);
  }
  return path;
}

/**
 * Build a road-only polyline: building → curb → roads → curb → destination.
 * Avoids cutting across lawns / building footprints.
 */
function buildRoute(buildingName, marker) {
  if (buildingName === "CSU") {
    return [[MAP_HUB.x, MAP_HUB.y]];
  }

  const startPoint = [MAP_HUB.x, MAP_HUB.y];
  const endPoint = [marker.x, marker.y];
  const startAccess =
    BUILDING_ACCESS.CSU ?? nearestRoadNode(startPoint);
  const endAccess =
    BUILDING_ACCESS[buildingName] ?? nearestRoadNode(endPoint);

  const nodePath = shortestRoadPath(startAccess, endAccess);
  const roadPoints = nodePath.map((id) => ROAD_NODES[id]);

  return [startPoint, ...roadPoints, endPoint];
}

const ROUTE_WAYS = Object.fromEntries(
  Object.entries(BUILDING_MARKERS).map(([name, marker]) => [
    name,
    buildRoute(name, marker),
  ]),
);

export function getBuildingMarker(buildingName) {
  if (!buildingName) return null;
  return BUILDING_MARKERS[buildingName] ?? null;
}

export function getRoutePoints(buildingName) {
  if (!buildingName) return [];
  return ROUTE_WAYS[buildingName] ?? [];
}

export function pointsToSvgPath(points) {
  if (!points.length) return "";
  return points
    .map(([x, y], index) => `${index === 0 ? "M" : "L"} ${x} ${y}`)
    .join(" ");
}
