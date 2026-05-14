import axios from "axios";
import { useEffect, useState } from "react";

import {
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Typography,
} from "@mui/material";

const priorityMap = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

function App() {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState("All");
  const [limit] = useState(10);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await axios.get(
        "http://4.224.186.213/evaluation-service/notifications"
      );

      let data = response.data.notifications || [];

      data = data.map((item) => ({
        ...item,
        viewed: false,
        priority: priorityMap[item.Type] || 0,
      }));

      data.sort((a, b) => {
        if (b.priority !== a.priority) {
          return b.priority - a.priority;
        }

        return new Date(b.Timestamp) - new Date(a.Timestamp);
      });

      setNotifications(data);
    } catch (error) {
      console.log(error.message);

      // fallback demo data
      setNotifications([
        {
          ID: 1,
          Type: "Placement",
          Message: "Google Hiring",
          Timestamp: "2026-04-22 18:00:00",
          viewed: false,
          priority: 3,
        },
        {
          ID: 2,
          Type: "Result",
          Message: "Mid Sem Result",
          Timestamp: "2026-04-22 17:30:00",
          viewed: false,
          priority: 2,
        },
        {
          ID: 3,
          Type: "Event",
          Message: "Tech Fest",
          Timestamp: "2026-04-22 16:00:00",
          viewed: false,
          priority: 1,
        },
      ]);
    }
  };

  const filteredNotifications =
    filter === "All"
      ? notifications
      : notifications.filter((item) => item.Type === filter);

  const displayedNotifications = filteredNotifications.slice(0, limit);

  const markAsViewed = (id) => {
    const updatedNotifications = notifications.map((item) =>
      item.ID === id ? { ...item, viewed: true } : item
    );

    setNotifications(updatedNotifications);
  };

  return (
    <Container sx={{ mt: 5 }}>
      <Typography
        variant="h3"
        align="center"
        gutterBottom
        fontWeight="bold"
      >
        Priority Notifications
      </Typography>

      <Typography variant="body1" align="center" sx={{ mb: 4 }}>
        Total Notifications: {displayedNotifications.length}
      </Typography>

      <Grid
        container
        spacing={2}
        mb={4}
        justifyContent="center"
      >
        <Grid item xs={12} sm={6} md={4}>
          <FormControl fullWidth>
            <InputLabel>Filter Type</InputLabel>

            <Select
              value={filter}
              label="Filter Type"
              onChange={(e) => setFilter(e.target.value)}
            >
              <MenuItem value="All">All</MenuItem>
              <MenuItem value="Placement">Placement</MenuItem>
              <MenuItem value="Result">Result</MenuItem>
              <MenuItem value="Event">Event</MenuItem>
            </Select>
          </FormControl>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {displayedNotifications.map((item) => (
          <Grid item xs={12} sm={6} md={4} key={item.ID}>
            <Card
              sx={{
                borderLeft: `6px solid ${
                  item.Type === "Placement"
                    ? "green"
                    : item.Type === "Result"
                    ? "orange"
                    : "blue"
                }`,
                opacity: item.viewed ? 0.6 : 1,
                borderRadius: 3,
                boxShadow: 3,
              }}
            >
              <CardContent>
                <Chip label={item.Type} sx={{ mb: 2 }} />

                <Typography variant="h5" gutterBottom>
                  {item.Message}
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  {item.Timestamp}
                </Typography>

                <Typography
                  variant="body2"
                  color={item.viewed ? "green" : "red"}
                  sx={{ mt: 1 }}
                >
                  {item.viewed ? "Viewed" : "New Notification"}
                </Typography>

                <Button
                  variant="contained"
                  fullWidth
                  sx={{ mt: 3 }}
                  onClick={() => markAsViewed(item.ID)}
                >
                  MARK VIEWED
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
}

export default App;