import { useEffect, useState } from "react";
import { Stack, Typography } from "@mui/material";
import CampusMapPanel from "../components/CampusMapPanel";
import { loadPackages } from "../data/api";

const DEMO_PACKAGES = [
  {
    trackingNumber: "PKG1001",
    destinationBuilding: "Armstrong Hall",
    destinationLocker: "100",
    status: "AVAILABLE",
  },
  {
    trackingNumber: "PKG1002",
    destinationBuilding: "Memorial Library",
    destinationLocker: "105",
    status: "EN_ROUTE",
  },
  {
    trackingNumber: "PKG1003",
    destinationBuilding: "Wissink Hall",
    destinationLocker: "110",
    status: "CLAIMED",
  },
  {
    trackingNumber: "PKG1004",
    destinationBuilding: "Taylor Center",
    destinationLocker: "115",
    status: "AVAILABLE",
  },
  {
    trackingNumber: "PKG1005",
    destinationBuilding: "Clinical Sciences Building",
    destinationLocker: "100",
    status: "LOADED",
  },
  {
    trackingNumber: "PKG1006",
    destinationBuilding: "Preska Residence Community",
    destinationLocker: "105",
    status: "AVAILABLE",
  },
];

export default function MapPage() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadPage() {
      try {
        const rows = await loadPackages();
        if (cancelled) return;
        setPackages(rows.length ? rows : DEMO_PACKAGES);
      } catch (failure) {
        if (cancelled) return;
        setPackages(DEMO_PACKAGES);
        setError(
          `${failure.message} Showing demo packages so you can still preview routes.`,
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadPage();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Stack spacing={3}>
      <Typography variant="h1">Campus Map</Typography>
      <CampusMapPanel packages={packages} loading={loading} error={error} />
    </Stack>
  );
}
