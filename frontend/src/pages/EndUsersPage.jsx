import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormLabel,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import {
  BUILDINGS,
  formatLocker,
  getDisplayStatus,
  TRACKING_PATTERN,
} from "../data/storage";
import {
  loadPackages,
  trackPackage,
  confirmReceipt,
  loadPreferences,
  savePreferences,
} from "../data/api";

const emptyPreferences = {
  building: "",
  location: "room",
  notifyTransit: false,
  notifyDelivered: false,
};

const cardSx = {
  borderRadius: 3,
  border: "1px solid",
  borderColor: "divider",
  boxShadow: "0 4px 20px rgba(45, 25, 65, 0.04)",
  overflow: "hidden",
};

function StatusBadge({ pkg }) {
  const colors = {
    AVAILABLE: "default",
    CLAIMED: "secondary",
    LOADED: "info",
    EN_ROUTE: "warning",
    DELIVERED: "success",
  };

  return (
    <Chip
      size="small"
      label={pkg.signedAt ? "Receipt confirmed" : getDisplayStatus(pkg.status)}
      color={pkg.signedAt ? "success" : colors[pkg.status] || "default"}
      variant="outlined"
      sx={{ fontWeight: 600 }}
    />
  );
}

export default function EndUsersPage() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [packageError, setPackageError] = useState("");

  const [trackInput, setTrackInput] = useState("");
  const [trackMessage, setTrackMessage] = useState(null);
  const [trackedPackage, setTrackedPackage] = useState(null);
  const [tracking, setTracking] = useState(false);

  const [receiptPackage, setReceiptPackage] = useState(null);
  const [receiptError, setReceiptError] = useState("");
  const [signName, setSignName] = useState("");
  const [received, setReceived] = useState(false);
  const [signing, setSigning] = useState(false);
  const [signoffMessage, setSignoffMessage] = useState(null);

  const [prefs, setPrefs] = useState(emptyPreferences);
  const [prefsReady, setPrefsReady] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [prefsMessage, setPrefsMessage] = useState(null);

  useEffect(() => {
    let cancelled = false;

    loadPackages()
      .then((data) => {
        if (!cancelled) setPackages(data);
      })
      .catch((error) => {
        if (!cancelled) setPackageError(error.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    loadPreferences()
      .then((data) => {
        if (!cancelled) {
          setPrefs(data);
          setPrefsReady(true);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setPrefsMessage({
            severity: "error",
            text: error.message,
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleTrack(event) {
    event.preventDefault();

    const entered = trackInput.trim().toUpperCase();
    setTrackedPackage(null);
    setTrackMessage(null);

    if (!TRACKING_PATTERN.test(entered)) {
      setTrackMessage({
        severity: "error",
        text: "Use PKG followed by 4 digits.",
      });
      return;
    }

    setTracking(true);

    try {
      const found = await trackPackage(entered);
      setTrackedPackage(found);
      setTrackMessage({
        severity: "info",
        text: `${found.trackingNumber} — ${getDisplayStatus(found.status)}. Destination: ${found.destinationBuilding} (${formatLocker(found.destinationLocker)}).`,
      });

      try {
        setPackages(await loadPackages());
        setPackageError("");
      } catch (error) {
        setPackageError(
          `Tracking loaded, but the package list could not refresh: ${error.message}`,
        );
      }
    } catch (error) {
      setTrackMessage({
        severity: "error",
        text: error.message,
      });
    } finally {
      setTracking(false);
    }
  }

  async function refreshPackages() {
    setLoading(true);
    setPackageError("");

    try {
      setPackages(await loadPackages());
    } catch (error) {
      setPackageError(error.message);
    } finally {
      setLoading(false);
    }
  }

  function openReceipt(pkg) {
    setReceiptPackage(pkg);
    setSignName("");
    setReceived(false);
    setReceiptError("");
    setSignoffMessage(null);
  }

  function closeReceipt() {
    if (!signing) {
      setReceiptPackage(null);
    }
  }

  async function handleSignoff(event) {
    event.preventDefault();

    if (signing || !receiptPackage) return;

    setReceiptError("");
    const signedName = signName.trim();

    if (!signedName || signedName.length > 100 || !received) {
      setReceiptError(
        "Enter your name (1–100 characters) and confirm you received this package.",
      );
      return;
    }

    setSigning(true);
    const trackingNumber = receiptPackage.trackingNumber;

    try {
      await confirmReceipt(trackingNumber, signedName);

      // Reflect the successful save even if the following GET fails.
      setPackages((current) =>
        current.map((pkg) =>
          pkg.trackingNumber === trackingNumber
            ? {
                ...pkg,
                signedBy: signedName,
                signedAt: new Date().toISOString(),
              }
            : pkg,
        ),
      );

      setReceiptPackage(null);
      setSignoffMessage({
        severity: "success",
        text: `Receipt confirmed for ${trackingNumber}. Thank you, ${signedName}!`,
      });

      try {
        setPackages(await loadPackages());
        setPackageError("");
      } catch (error) {
        setPackageError(
          `Receipt saved, but the package list could not refresh: ${error.message}`,
        );
      }
    } catch (error) {
      setReceiptError(error.message);
    } finally {
      setSigning(false);
    }
  }

  async function handlePreferences(event) {
    event.preventDefault();

    setSavingPrefs(true);
    setPrefsMessage(null);

    try {
      await savePreferences(prefs);
      setPrefsMessage({
        severity: "success",
        text: "Delivery preferences successfully saved!",
      });
    } catch (error) {
      setPrefsMessage({
        severity: "error",
        text: error.message,
      });
    } finally {
      setSavingPrefs(false);
    }
  }

  return (
    <Stack
      spacing={3}
      sx={{
        pb: 4,
        "& .MuiButton-root": {
          borderRadius: 2,
        },
      }}
    >
      <Box>
        <Typography variant="h1">End Users Portal</Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          Follow your deliveries, confirm receipt, and manage your preferences.
        </Typography>
      </Box>

      <Paper elevation={0} sx={{ ...cardSx, p: { xs: 2, md: 3 } }}>
        <Typography variant="h2" sx={{ mb: 2 }}>
          Track a package
        </Typography>

        <Box component="form" onSubmit={handleTrack}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
            <TextField
              label="Tracking number"
              value={trackInput}
              onChange={(e) => setTrackInput(e.target.value)}
              placeholder="PKG1001"
              required
              fullWidth
              size="small"
              disabled={tracking}
              slotProps={{
                htmlInput: {
                  pattern: "[Pp][Kk][Gg][0-9]{4}",
                },
              }}
            />

            <Button
              type="submit"
              variant="contained"
              disableElevation
              disabled={tracking}
              sx={{ minWidth: 140 }}
            >
              {tracking ? "Looking up..." : "Track Package"}
            </Button>
          </Stack>
        </Box>

        {trackMessage && (
          <Alert severity={trackMessage.severity} sx={{ mt: 2 }}>
            {trackMessage.text}
          </Alert>
        )}

        {trackedPackage && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="h3" sx={{ mb: 1 }}>
              Transit history
            </Typography>

            <TableContainer>
              <Table size="small" aria-label="Package transit history">
                <TableHead>
                  <TableRow>
                    <TableCell>Status</TableCell>
                    <TableCell>Time</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {(trackedPackage.history ?? []).map((entry, index) => (
                    <TableRow key={`${entry.eventTime}-${index}`}>
                      <TableCell>{getDisplayStatus(entry.status)}</TableCell>
                      <TableCell>
                        {new Date(entry.eventTime).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}
      </Paper>

      <Paper elevation={0} sx={cardSx}>
        <Stack
          direction="row"
          spacing={2}
          sx={{
            p: { xs: 2, md: 3 },
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Box>
            <Typography variant="h2">Packages</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Confirm receipt once your package has been delivered.
            </Typography>
          </Box>

          <Button
            variant="outlined"
            onClick={refreshPackages}
            disabled={loading || signing || tracking}
          >
            {loading ? "Loading..." : "Refresh"}
          </Button>
        </Stack>

        {packageError && (
          <Alert severity="error" sx={{ mx: 2, mb: 2 }}>
            {packageError}
          </Alert>
        )}

        {signoffMessage && (
          <Alert severity={signoffMessage.severity} sx={{ mx: 2, mb: 2 }}>
            {signoffMessage.text}
          </Alert>
        )}

        <TableContainer>
          <Table
            aria-label="Packages and receipt confirmations"
            sx={{ minWidth: 650 }}
          >
            <TableHead sx={{ backgroundColor: "action.hover" }}>
              <TableRow>
                <TableCell>Tracking Number</TableCell>
                <TableCell>Destination</TableCell>
                <TableCell>Locker</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Receipt</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {packages.map((pkg) => (
                <TableRow key={pkg.trackingNumber} hover>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {pkg.trackingNumber}
                  </TableCell>

                  <TableCell>{pkg.destinationBuilding}</TableCell>

                  <TableCell>{formatLocker(pkg.destinationLocker)}</TableCell>

                  <TableCell>
                    <StatusBadge pkg={pkg} />
                  </TableCell>

                  <TableCell align="right">
                    {pkg.signedAt ? (
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {pkg.signedBy || "Confirmed"}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(pkg.signedAt).toLocaleString()}
                        </Typography>
                      </Box>
                    ) : pkg.status === "DELIVERED" ? (
                      <Button
                        variant="contained"
                        size="small"
                        disableElevation
                        disabled={signing}
                        onClick={() => openReceipt(pkg)}
                        sx={{ whiteSpace: "nowrap" }}
                      >
                        Confirm Receipt
                      </Button>
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        Awaiting delivery
                      </Typography>
                    )}
                  </TableCell>
                </TableRow>
              ))}

              {packages.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 5 }}>
                    {loading
                      ? "Loading packages..."
                      : packageError
                        ? "Packages could not be loaded. Try Refresh."
                        : "No packages to display."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Paper elevation={0} sx={{ ...cardSx, p: { xs: 2, md: 3 } }}>
        <Typography variant="h2">Delivery preferences</Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mt: 0.5, mb: 3 }}
        >
          Choose your preferred destination and notification settings.
        </Typography>

        <Box component="form" onSubmit={handlePreferences}>
          <Box
            component="fieldset"
            disabled={!prefsReady || savingPrefs}
            sx={{
              border: 0,
              p: 0,
              m: 0,
              minWidth: 0,
            }}
          >
            <Box
              sx={{
                display: "grid",
                gap: 3,
                gridTemplateColumns: {
                  xs: "1fr",
                  md: "1fr 1fr",
                },
              }}
            >
              <Stack spacing={2}>
                <TextField
                  select
                  label="Building"
                  value={prefs.building}
                  onChange={(e) =>
                    setPrefs((p) => ({
                      ...p,
                      building: e.target.value,
                    }))
                  }
                  required
                  fullWidth
                  size="small"
                >
                  <MenuItem value="">Select Building</MenuItem>
                  {BUILDINGS.map((building) => (
                    <MenuItem key={building} value={building}>
                      {building}
                    </MenuItem>
                  ))}
                </TextField>

                <FormControl>
                  <FormLabel>Delivery location</FormLabel>
                  <RadioGroup
                    row
                    value={prefs.location}
                    onChange={(e) =>
                      setPrefs((p) => ({
                        ...p,
                        location: e.target.value,
                      }))
                    }
                  >
                    <FormControlLabel
                      value="room"
                      control={<Radio />}
                      label="My room or office"
                    />
                    <FormControlLabel
                      value="locker"
                      control={<Radio />}
                      label="Locker"
                    />
                  </RadioGroup>
                </FormControl>
              </Stack>

              <FormControl>
                <FormLabel>Notify me when</FormLabel>

                <FormControlLabel
                  control={
                    <Checkbox
                      checked={prefs.notifyTransit}
                      onChange={(e) =>
                        setPrefs((p) => ({
                          ...p,
                          notifyTransit: e.target.checked,
                        }))
                      }
                    />
                  }
                  label="Package is en route"
                />

                <FormControlLabel
                  control={
                    <Checkbox
                      checked={prefs.notifyDelivered}
                      onChange={(e) =>
                        setPrefs((p) => ({
                          ...p,
                          notifyDelivered: e.target.checked,
                        }))
                      }
                    />
                  }
                  label="Package is delivered"
                />
              </FormControl>
            </Box>

            <Button
              type="submit"
              variant="contained"
              disableElevation
              disabled={!prefsReady || savingPrefs}
              sx={{ mt: 3 }}
            >
              {savingPrefs ? "Saving..." : "Save Preferences"}
            </Button>
          </Box>
        </Box>

        {prefsMessage && (
          <Alert severity={prefsMessage.severity} sx={{ mt: 2 }}>
            {prefsMessage.text}
          </Alert>
        )}
      </Paper>

      <Dialog
        open={Boolean(receiptPackage)}
        onClose={closeReceipt}
        fullWidth
        maxWidth="sm"
        aria-labelledby="receipt-dialog-title"
        slotProps={{
          paper: {
            sx: { borderRadius: 3 },
          },
        }}
      >
        <Box component="form" onSubmit={handleSignoff}>
          <DialogTitle id="receipt-dialog-title">Confirm receipt</DialogTitle>

          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <Typography color="text.secondary">
                Confirm that you have received this package.
              </Typography>

              <TextField
                label="Tracking number"
                value={receiptPackage?.trackingNumber || ""}
                fullWidth
                slotProps={{
                  input: { readOnly: true },
                }}
              />

              <TextField
                label="Full name"
                value={signName}
                autoFocus
                required
                fullWidth
                disabled={signing}
                slotProps={{
                  htmlInput: { maxLength: 100 },
                }}
                onChange={(e) => setSignName(e.target.value)}
              />

              <FormControlLabel
                control={
                  <Checkbox
                    checked={received}
                    disabled={signing}
                    onChange={(e) => setReceived(e.target.checked)}
                  />
                }
                label="I received this package"
              />

              {receiptError && <Alert severity="error">{receiptError}</Alert>}
            </Stack>
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={closeReceipt} disabled={signing}>
              Cancel
            </Button>

            <Button
              type="submit"
              variant="contained"
              disableElevation
              disabled={signing || !received || !signName.trim()}
            >
              {signing ? "Saving..." : "Confirm Receipt"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Stack>
  );
}
