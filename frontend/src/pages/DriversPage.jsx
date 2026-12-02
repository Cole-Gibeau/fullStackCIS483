import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Collapse,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import {
  DRIVER,
  NODE_API_BASE,
  formatLocker,
  getDisplayStatus,
  loadVehicle,
  saveVehicle,
} from "../data/storage";
import { loadPackages, claimPackage, updatePackageStatus } from "../data/api";

// Matches the seeded driver used by the current C# endpoints.
const DEMO_DRIVER_USER_ID = 2;

const NEXT_STATUS = {
  CLAIMED: "LOADED",
  LOADED: "EN_ROUTE",
  EN_ROUTE: "DELIVERED",
};

const MILESTONE_OPTIONS = [
  { value: "CLAIMED", label: "Claimed" },
  { value: "LOADED", label: "Loaded" },
  { value: "EN_ROUTE", label: "En Route" },
  { value: "DELIVERED", label: "Delivered" },
];

function syncMilestoneWithNode(trackingNumber, status, cartId) {
  return fetch(
    `${NODE_API_BASE}/packages/${encodeURIComponent(trackingNumber)}/status`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        driverId: DRIVER.driverId,
        cartId,
      }),
    },
  ).then((response) => {
    if (!response.ok) {
      throw new Error("Could not record the Node dispatch milestone.");
    }
  });
}

export default function DriversPage() {
  const [packages, setPackages] = useState([]);
  const [vehicle, setVehicle] = useState(() => loadVehicle());
  const [showVehicle, setShowVehicle] = useState(true);
  const [selectedTracking, setSelectedTracking] = useState("");
  const [rowStatus, setRowStatus] = useState({});
  const [deliveryMessage, setDeliveryMessage] = useState("");
  const [batteryMessage, setBatteryMessage] = useState(
    () =>
      (loadVehicle().lowBatteryReported &&
        `Low battery reported for ${loadVehicle().vehicleId}.`) ||
      "",
  );
  const [telemetryNote, setTelemetryNote] = useState("");
  const [error, setError] = useState("");
  const [dispatchWarning, setDispatchWarning] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadPage() {
      try {
        const rows = await loadPackages();
        if (!cancelled) setPackages(rows);
      } catch (failure) {
        if (!cancelled) setError(failure.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadPage();

    return () => {
      cancelled = true;
    };
  }, []);

  const available = useMemo(
    () => packages.filter((p) => p.status === "AVAILABLE"),
    [packages],
  );

  const active = useMemo(
    () =>
      packages.filter(
        (p) =>
          p.status !== "AVAILABLE" &&
          p.status !== "DELIVERED" &&
          p.driverUserId === DEMO_DRIVER_USER_ID,
      ),
    [packages],
  );

  useEffect(() => {
    function pollTelemetry() {
      fetch(`${NODE_API_BASE}/telemetry`)
        .then((r) => r.json())
        .then((data) => {
          const cart = data.carts?.find((c) => c.cartId === vehicle.vehicleId);

          if (cart) {
            setTelemetryNote(
              `${cart.cartId} · ${cart.location} · Battery ${cart.batteryPct}%`,
            );
          }
        })
        .catch(() => {});
    }

    pollTelemetry();

    const id = setInterval(pollTelemetry, 5000);
    return () => clearInterval(id);
  }, [vehicle.vehicleId]);

  async function saveMilestone(trackingNumber, status, operation) {
    setBusy(true);
    setError("");
    setDispatchWarning("");
    setDeliveryMessage("");

    try {
      await operation();

      setSelectedTracking("");
      setRowStatus({});
      setDeliveryMessage(
        `${trackingNumber} updated to ${getDisplayStatus(status)}.`,
      );

      try {
        setPackages(await loadPackages());
      } catch (failure) {
        setError(
          `Package saved, but the list could not refresh. ${failure.message}`,
        );
      }

      try {
        await syncMilestoneWithNode(trackingNumber, status, vehicle.vehicleId);
      } catch {
        setDispatchWarning(
          "Package saved in MySQL, but Node could not record the dispatch alert.",
        );
      }
    } catch (failure) {
      setError(failure.message);

      try {
        setPackages(await loadPackages());
      } catch {
        // Keep the original API error visible.
      }
    } finally {
      setBusy(false);
    }
  }

  function handleClaim() {
    if (!selectedTracking || loading || busy) return;

    return saveMilestone(selectedTracking, "CLAIMED", () =>
      claimPackage(selectedTracking),
    );
  }

  function handleUpdate(trackingNumber) {
    if (busy) return;

    const pkg = packages.find((p) => p.trackingNumber === trackingNumber);

    if (!pkg) return;

    const status = rowStatus[trackingNumber] || NEXT_STATUS[pkg.status];

    if (!status) return;

    return saveMilestone(trackingNumber, status, () =>
      updatePackageStatus(trackingNumber, status),
    );
  }

  function handleBatteryReport() {
    const next = { ...vehicle, lowBatteryReported: true };

    saveVehicle(next);
    setVehicle(next);
    setBatteryMessage(`Low battery reported for ${next.vehicleId}.`);

    fetch(`${NODE_API_BASE}/alerts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "LOW_BATTERY",
        cartId: next.vehicleId,
        message: `Low battery reported for ${next.vehicleId} by ${DRIVER.driverId}`,
      }),
    }).catch(() => {});
  }

  return (
    <Stack spacing={3}>
      <Typography variant="h1">Drivers Portal</Typography>

      <Paper sx={{ p: 2 }}>
        <Typography variant="h2" gutterBottom>
          Delivery Status & Log Update
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Claim available deliveries and update their transit milestones.
        </Typography>

        <Stack spacing={3}>
          {loading && <Alert severity="info">Loading packages…</Alert>}

          {error && <Alert severity="error">{error}</Alert>}

          {dispatchWarning && (
            <Alert severity="warning">{dispatchWarning}</Alert>
          )}

          <Box>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ mb: 1 }}
            >
              <Typography variant="h4">Vehicle Information</Typography>

              <Button
                type="button"
                onClick={() => setShowVehicle((v) => !v)}
                aria-expanded={showVehicle}
              >
                {showVehicle ? "Hide Vehicle Info" : "Show Vehicle Details"}
              </Button>
            </Stack>

            <Collapse in={showVehicle}>
              <Stack spacing={1.5}>
                <Typography>
                  <strong>Vehicle ID:</strong> {vehicle.vehicleId}
                </Typography>

                {telemetryNote && (
                  <Typography variant="body2" color="text.secondary">
                    Live telemetry: {telemetryNote}
                  </Typography>
                )}

                <Button
                  variant="outlined"
                  onClick={handleBatteryReport}
                  disabled={vehicle.lowBatteryReported}
                >
                  {vehicle.lowBatteryReported
                    ? "Battery Reported"
                    : "Report Low Battery"}
                </Button>

                {batteryMessage && (
                  <Alert severity="info">{batteryMessage}</Alert>
                )}
              </Stack>
            </Collapse>
          </Box>

          <Box>
            <Typography variant="h4" gutterBottom>
              Available Orders Queue
            </Typography>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.5}
              alignItems={{ sm: "center" }}
            >
              <TextField
                select
                label="Select Available Delivery"
                value={selectedTracking}
                onChange={(e) => setSelectedTracking(e.target.value)}
                fullWidth
              >
                <MenuItem value="">Select an order to claim</MenuItem>

                {available.map((p) => (
                  <MenuItem key={p.trackingNumber} value={p.trackingNumber}>
                    {p.trackingNumber} - {formatLocker(p.destinationLocker)} -{" "}
                    {p.destinationBuilding}
                  </MenuItem>
                ))}
              </TextField>

              <Button
                variant="contained"
                disabled={!selectedTracking || loading || busy}
                onClick={handleClaim}
                sx={{ whiteSpace: "nowrap" }}
              >
                Claim Delivery
              </Button>
            </Stack>
          </Box>

          <Box sx={{ overflowX: "auto" }}>
            <Typography variant="h4" gutterBottom>
              My Delivery Schedule
            </Typography>

            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Tracking Number</TableCell>
                  <TableCell>Building</TableCell>
                  <TableCell>Locker</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Action</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {active.map((p) => (
                  <TableRow key={p.trackingNumber}>
                    <TableCell>{p.trackingNumber}</TableCell>
                    <TableCell>{p.destinationBuilding}</TableCell>
                    <TableCell>{formatLocker(p.destinationLocker)}</TableCell>

                    <TableCell>
                      <TextField
                        select
                        size="small"
                        value={
                          rowStatus[p.trackingNumber] ||
                          NEXT_STATUS[p.status] ||
                          ""
                        }
                        onChange={(e) =>
                          setRowStatus((prev) => ({
                            ...prev,
                            [p.trackingNumber]: e.target.value,
                          }))
                        }
                        aria-label={`Status for ${p.trackingNumber}`}
                      >
                        {MILESTONE_OPTIONS.filter(
                          (opt) => opt.value === NEXT_STATUS[p.status],
                        ).map((opt) => (
                          <MenuItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </MenuItem>
                        ))}
                      </TextField>
                    </TableCell>

                    <TableCell>
                      <Button
                        type="button"
                        variant="contained"
                        size="small"
                        disabled={busy || !NEXT_STATUS[p.status]}
                        onClick={() => handleUpdate(p.trackingNumber)}
                      >
                        Update
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {deliveryMessage && (
              <Alert severity="success" sx={{ mt: 2 }}>
                {deliveryMessage}
              </Alert>
            )}
          </Box>
        </Stack>
      </Paper>
    </Stack>
  );
}
