import { Link as RouterLink } from "react-router-dom";
import { Box, Button, Paper, Stack, Typography } from "@mui/material";

const portals = [
  {
    title: "Central Hub Operators",
    description:
      "Check in packages, select recipients and destinations, and monitor delivery progress.",
    button: "Open Operators Portal",
    to: "/operators",
    number: "01",
  },
  {
    title: "Eco-Transit Drivers",
    description:
      "Claim available packages, manage active deliveries, and update transit milestones.",
    button: "Open Drivers Portal",
    to: "/drivers",
    number: "02",
  },
  {
    title: "Package Recipients",
    description:
      "Track packages, review delivery history, confirm receipt, and manage delivery preferences.",
    button: "Open End Users Portal",
    to: "/end-users",
    number: "03",
  },
];

const cardSx = {
  borderRadius: 3,
  border: "1px solid",
  borderColor: "divider",
  boxShadow: "0 4px 20px rgba(45, 25, 65, 0.04)",
};

export default function HomePage() {
  return (
    <Stack spacing={4} sx={{ pb: 4 }}>
      <Paper
        elevation={0}
        sx={{
          ...cardSx,
          p: { xs: 3, md: 5 },
          background: "linear-gradient(135deg, #f3edf8 0%, #ffffff 75%)",
        }}
      >
        <Typography
          variant="overline"
          sx={{
            color: "primary.main",
            fontWeight: 700,
            letterSpacing: 1.5,
          }}
        >
          MNSU-CampusEco
        </Typography>

        <Typography
          variant="h1"
          sx={{
            mt: 1,
            mb: 2,
            maxWidth: 700,
            fontSize: { xs: "2rem", md: "3rem" },
            lineHeight: 1.15,
          }}
        >
          Campus deliveries, connected.
        </Typography>

        <Typography
          sx={{
            maxWidth: 650,
            color: "text.secondary",
            fontSize: { xs: "1rem", md: "1.125rem" },
            lineHeight: 1.7,
          }}
        >
          From central hub check-in to final receipt, CampusEco brings package
          tracking and campus delivery into one place.
        </Typography>
      </Paper>

      <Box>
        <Typography variant="h2">Choose your portal</Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          Select a workspace to get started.
        </Typography>
      </Box>

      <Box
        sx={{
          display: "grid",
          gap: 3,
          gridTemplateColumns: {
            xs: "1fr",
            md: "repeat(3, minmax(0, 1fr))",
          },
        }}
      >
        {portals.map((portal) => (
          <Paper
            key={portal.to}
            elevation={0}
            sx={{
              ...cardSx,
              p: 3,
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              transition: "border-color 150ms ease",
              "&:hover": {
                borderColor: "primary.main",
              },
            }}
          >
            <Box
              sx={{
                width: 44,
                height: 44,
                mb: 3,
                borderRadius: 2,
                bgcolor: "#e5f7ef",
                color: "#087653",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
              }}
            >
              {portal.number}
            </Box>

            <Typography variant="h2" sx={{ mb: 1.5 }}>
              {portal.title}
            </Typography>

            <Typography
              color="text.secondary"
              sx={{
                lineHeight: 1.7,
                mb: 3,
                flexGrow: 1,
              }}
            >
              {portal.description}
            </Typography>

            <Button
              component={RouterLink}
              to={portal.to}
              variant="contained"
              disableElevation
              fullWidth
              sx={{
                borderRadius: 2,
                py: 1.25,
              }}
            >
              {portal.button}
            </Button>
          </Paper>
        ))}
      </Box>

      <Paper
        elevation={0}
        sx={{
          ...cardSx,
          p: { xs: 3, md: 4 },
        }}
      >
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={3}
          sx={{
            alignItems: { xs: "stretch", sm: "center" },
            justifyContent: "space-between",
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h2" sx={{ mb: 1 }}>
              Campus Map
            </Typography>
            <Typography color="text.secondary">
              Open the map to explore campus locations.
            </Typography>
          </Box>

          <Button
            component={RouterLink}
            to="/map"
            variant="outlined"
            sx={{
              borderRadius: 2,
              py: 1.25,
              px: 3,
              flexShrink: 0,
              whiteSpace: "nowrap",
            }}
          >
            Open Campus Map
          </Button>
        </Stack>
      </Paper>
    </Stack>
  );
}
