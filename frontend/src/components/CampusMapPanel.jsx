import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Chip,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  BUILDING_MARKERS,
  MAP_HUB,
  MAP_IMAGE_SRC,
  getBuildingMarker,
  getRoutePoints,
  pointsToSvgPath,
} from "../data/campusMap";
import { BUILDINGS, formatLocker, getDisplayStatus } from "../data/storage";

function Marker({ x, y, label, tone = "destination" }) {
  const styles = {
    hub: { fill: "#18733c", ring: "#9fd6b3", opacity: 1 },
    destination: { fill: "#603080", ring: "#d5c5e3", opacity: 1 },
    muted: { fill: "#8a5aad", ring: "#e6d9f0", opacity: 0.72 },
  };
  const { fill, ring, opacity } = styles[tone] ?? styles.destination;

  return (
    <g opacity={opacity}>
      <circle cx={x} cy={y} r="1.35" fill={ring} />
      <circle
        cx={x}
        cy={y}
        r="0.8"
        fill={fill}
        stroke="#fff"
        strokeWidth="0.3"
      />
      <text
        x={x}
        y={y - 1.7}
        textAnchor="middle"
        fontSize="1.55"
        fontWeight="700"
        fill="#2b1840"
        style={{ paintOrder: "stroke", stroke: "#fff", strokeWidth: 0.45 }}
      >
        {label}
      </text>
    </g>
  );
}

export default function CampusMapPanel({
  packages = [],
  loading = false,
  error = "",
  title = "Campus Delivery Map",
  helperText = "Select a package or building to trace a route from the CSU hub across campus.",
}) {
  const [selectedTracking, setSelectedTracking] = useState("");
  const [selectedBuilding, setSelectedBuilding] = useState("");

  const selectable = useMemo(
    () =>
      packages.filter(
        (pkg) =>
          pkg.trackingNumber && getBuildingMarker(pkg.destinationBuilding),
      ),
    [packages],
  );

  const selected = useMemo(
    () =>
      selectable.find((pkg) => pkg.trackingNumber === selectedTracking) ?? null,
    [selectable, selectedTracking],
  );

  const activeBuilding =
    selected?.destinationBuilding || selectedBuilding || "";

  const destination = activeBuilding
    ? getBuildingMarker(activeBuilding)
    : null;

  const routePoints = activeBuilding ? getRoutePoints(activeBuilding) : [];
  const routePath = pointsToSvgPath(routePoints);

  function handlePackageChange(value) {
    setSelectedTracking(value);
    if (value) {
      const pkg = selectable.find((row) => row.trackingNumber === value);
      setSelectedBuilding(pkg?.destinationBuilding || "");
    }
  }

  function handleBuildingChange(value) {
    setSelectedBuilding(value);
    if (value && selected && selected.destinationBuilding !== value) {
      setSelectedTracking("");
    }
  }

  return (
    <Paper sx={{ p: 2 }}>
      <Stack spacing={2}>
        <Box>
          <Typography variant="h2" gutterBottom>
            {title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {helperText}
          </Typography>
        </Box>

        {loading && <Alert severity="info">Loading packages…</Alert>}
        {error && (
          <Alert
            severity={error.includes("demo packages") ? "warning" : "error"}
          >
            {error}
          </Alert>
        )}

        <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
          <TextField
            select
            label="Select package"
            value={selectedTracking}
            onChange={(event) => handlePackageChange(event.target.value)}
            fullWidth
            disabled={loading || selectable.length === 0}
            slotProps={{
              select: {
                MenuProps: {
                  disableScrollLock: true,
                  PaperProps: { sx: { maxHeight: 320 } },
                },
              },
            }}
          >
            <MenuItem
              value=""
              onMouseDown={(event) => event.preventDefault()}
            >
              {selectable.length === 0
                ? "No routable packages available"
                : "Choose a package to show its route"}
            </MenuItem>
            {selectable.map((pkg) => (
              <MenuItem
                key={pkg.trackingNumber}
                value={pkg.trackingNumber}
                onMouseDown={(event) => event.preventDefault()}
              >
                {pkg.trackingNumber} · {pkg.destinationBuilding} (
                {formatLocker(pkg.destinationLocker)}) ·{" "}
                {getDisplayStatus(pkg.status)}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Or select building"
            value={selectedBuilding}
            onChange={(event) => handleBuildingChange(event.target.value)}
            fullWidth
            slotProps={{
              select: {
                MenuProps: {
                  disableScrollLock: true,
                  PaperProps: { sx: { maxHeight: 320 } },
                },
              },
            }}
          >
            <MenuItem
              value=""
              onMouseDown={(event) => event.preventDefault()}
            >
              All campus buildings
            </MenuItem>
            {BUILDINGS.map((building) => (
              <MenuItem
                key={building}
                value={building}
                onMouseDown={(event) => event.preventDefault()}
              >
                {building}
              </MenuItem>
            ))}
          </TextField>
        </Stack>

        {destination && (
          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
            <Chip
              label={`From ${MAP_HUB.label}`}
              color="success"
              variant="outlined"
              size="small"
            />
            <Chip
              label={`To ${destination.label}`}
              color="primary"
              variant="outlined"
              size="small"
            />
            {selected && (
              <>
                <Chip
                  label={formatLocker(selected.destinationLocker)}
                  size="small"
                />
                <Chip label={getDisplayStatus(selected.status)} size="small" />
              </>
            )}
          </Stack>
        )}

        <Box
          sx={{
            position: "relative",
            width: "100%",
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 1,
            overflow: "hidden",
            bgcolor: "#e8e4dc",
          }}
        >
          <Box
            component="img"
            src={MAP_IMAGE_SRC}
            alt="Minnesota State University, Mankato campus map"
            sx={{
              display: "block",
              width: "100%",
              height: "auto",
              verticalAlign: "middle",
            }}
          />

          <Box
            component="svg"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden={!routePoints.length}
            sx={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              pointerEvents: "none",
            }}
          >
            {routePath && (
              <>
                <path
                  d={routePath}
                  fill="none"
                  stroke="rgba(96, 48, 128, 0.28)"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={routePath}
                  fill="none"
                  stroke="#603080"
                  strokeWidth="0.85"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="2.2 1.4"
                >
                  <animate
                    attributeName="stroke-dashoffset"
                    from="16"
                    to="0"
                    dur="1.2s"
                    repeatCount="indefinite"
                  />
                </path>
              </>
            )}

            <Marker
              x={MAP_HUB.x}
              y={MAP_HUB.y}
              label={MAP_HUB.label}
              tone="hub"
            />

            {Object.entries(BUILDING_MARKERS)
              .filter(([name]) => name !== "CSU")
              .map(([name, marker]) => (
                <Marker
                  key={name}
                  x={marker.x}
                  y={marker.y}
                  label={marker.shortLabel}
                  tone={
                    activeBuilding === name ? "destination" : "muted"
                  }
                />
              ))}
          </Box>
        </Box>

        <Typography variant="caption" color="text.secondary">
          Map source: MNSU Weekday Visit & Tour campus map. Pins cover the main
          academic, residential, and athletic buildings; routes follow mapped
          campus roads from the CSU package hub.
        </Typography>
      </Stack>
    </Paper>
  );
}
