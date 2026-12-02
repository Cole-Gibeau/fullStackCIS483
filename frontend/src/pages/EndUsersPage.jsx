import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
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

export default function EndUsersPage() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [packageError, setPackageError] = useState("");

  const [trackInput, setTrackInput] = useState("");
  const [trackMessage, setTrackMessage] = useState(null);
  const [trackedPackage, setTrackedPackage] = useState(null);
  const [tracking, setTracking] = useState(false);

  const [signPkg, setSignPkg] = useState("");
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

  async function handleSignoff(event) {
    event.preventDefault();

    const entered = signPkg.trim().toUpperCase();
    setSignoffMessage(null);

    if (!TRACKING_PATTERN.test(entered)) {
      setSignoffMessage({
        severity: "error",
        text: "Use PKG followed by 4 digits.",
      });
      return;
    }

    if (!signName.trim() || !received) {
      setSignoffMessage({
        severity: "warning",
        text: "Enter your name and confirm that you received the package.",
      });
      return;
    }

    setSigning(true);

    try {
      await confirmReceipt(entered, signName.trim());

      setSignoffMessage({
        severity: "success",
        text: `Delivery confirmed for ${entered}. Thank you, ${signName.trim()}!`,
      });

      setSignPkg("");
      setSignName("");
      setReceived(false);

      try {
        setPackages(await loadPackages());
        setPackageError("");
      } catch (error) {
        setPackageError(
          `Confirmation saved, but the package list could not refresh: ${error.message}`,
        );
      }
    } catch (error) {
      setSignoffMessage({
        severity: "error",
        text: error.message,
      });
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
    <Stack spacing={3}>
      <Typography variant="h1">End Users Portal</Typography>

      {loading && <Alert severity="info">Loading packages...</Alert>}
      {packageError && <Alert severity="error">{packageError}</Alert>}

      <Box
        sx={{
          display: "grid",
          gap: 3,
          gridTemplateColumns: {
            xs: "1fr",
            md: "repeat(auto-fit, minmax(320px, 1fr))",
          },
        }}
      >
        <Paper sx={{ p: 2 }}>
          <Typography variant="h2" gutterBottom>
            Track a package
          </Typography>

          <Box component="form" onSubmit={handleTrack}>
            <Stack spacing={2}>
              <TextField
                label="Tracking number"
                value={trackInput}
                onChange={(e) => setTrackInput(e.target.value)}
                placeholder="PKG1001"
                required
                fullWidth
                inputProps={{ pattern: "[Pp][Kk][Gg][0-9]{4}" }}
              />

              <Button type="submit" variant="contained" disabled={tracking}>
                {tracking ? "Looking up..." : "Track"}
              </Button>

              {trackMessage && (
                <Alert severity={trackMessage.severity}>
                  {trackMessage.text}
                </Alert>
              )}

              {trackedPackage && (
                <Box sx={{ overflowX: "auto" }}>
                  <Typography variant="h4">Transit history</Typography>

                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Status</TableCell>
                        <TableCell>Time</TableCell>
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {(trackedPackage.history ?? []).map((entry, index) => (
                        <TableRow key={`${entry.eventTime}-${index}`}>
                          <TableCell>
                            {getDisplayStatus(entry.status)}
                          </TableCell>
                          <TableCell>
                            {new Date(entry.eventTime).toLocaleString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>
              )}
            </Stack>
          </Box>
        </Paper>

        <Paper sx={{ p: 2, overflowX: "auto" }}>
          <Typography variant="h2" gutterBottom>
            Packages
          </Typography>

          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Tracking Number</TableCell>
                <TableCell>Building</TableCell>
                <TableCell>Locker</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {packages.map((p) => (
                <TableRow key={p.trackingNumber}>
                  <TableCell>{p.trackingNumber}</TableCell>
                  <TableCell>{p.destinationBuilding}</TableCell>
                  <TableCell>{formatLocker(p.destinationLocker)}</TableCell>
                  <TableCell>
                    {p.signedAt
                      ? "Delivered / Signed"
                      : getDisplayStatus(p.status)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>

        <Paper sx={{ p: 2 }}>
          <Typography variant="h2" gutterBottom>
            Sign for a delivery
          </Typography>

          <Box component="form" onSubmit={handleSignoff}>
            <Stack spacing={2}>
              <TextField
                label="Tracking number"
                value={signPkg}
                onChange={(e) => setSignPkg(e.target.value)}
                required
                fullWidth
                inputProps={{ pattern: "[Pp][Kk][Gg][0-9]{4}" }}
              />

              <TextField
                label="Full name"
                value={signName}
                onChange={(e) => setSignName(e.target.value)}
                required
                fullWidth
              />

              <FormControlLabel
                control={
                  <Checkbox
                    checked={received}
                    onChange={(e) => setReceived(e.target.checked)}
                  />
                }
                label="I received this package"
              />

              <Button type="submit" variant="contained" disabled={signing}>
                {signing ? "Saving..." : "Confirm Delivery"}
              </Button>

              {signoffMessage && (
                <Alert severity={signoffMessage.severity}>
                  {signoffMessage.text}
                </Alert>
              )}
            </Stack>
          </Box>
        </Paper>

        <Paper sx={{ p: 2 }}>
          <Typography variant="h2" gutterBottom>
            Delivery preferences
          </Typography>

          <Box component="form" onSubmit={handlePreferences}>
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
              >
                <MenuItem value="">Select Building</MenuItem>
                {BUILDINGS.map((b) => (
                  <MenuItem key={b} value={b}>
                    {b}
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

              <Button
                type="submit"
                variant="contained"
                disabled={!prefsReady || savingPrefs}
              >
                {savingPrefs ? "Saving..." : "Save Preferences"}
              </Button>

              {prefsMessage && (
                <Alert severity={prefsMessage.severity}>
                  {prefsMessage.text}
                </Alert>
              )}
            </Stack>
          </Box>
        </Paper>

        <Paper sx={{ p: 2 }}>
          <Typography variant="h2" gutterBottom>
            Your carbon savings
          </Typography>

          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Packages Delivered</TableCell>
                <TableCell>CO2 Avoided</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell>12</TableCell>
                <TableCell>18.4 kg</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Paper>

        <Paper sx={{ p: 2 }}>
          <Typography variant="h2" gutterBottom>
            Create an account
          </Typography>
          <Typography color="text.secondary">
            Account registration will be added with server authentication.
          </Typography>
        </Paper>
      </Box>
    </Stack>
  );
}
