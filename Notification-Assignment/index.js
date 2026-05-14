const priorityMap = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

async function getTopNotifications() {
  try {
    // Demo notifications data
    const notifications = [
      {
        Type: "Placement",
        Message: "CSX Corporation hiring",
        Timestamp: "2026-04-22 17:51:18",
      },
      {
        Type: "Result",
        Message: "mid-sem",
        Timestamp: "2026-04-22 17:51:30",
      },
      {
        Type: "Event",
        Message: "farewell",
        Timestamp: "2026-04-22 17:51:06",
      },
      {
        Type: "Placement",
        Message: "Google Hiring",
        Timestamp: "2026-04-22 18:00:00",
      },
      {
        Type: "Placement",
        Message: "Amazon Internship",
        Timestamp: "2026-04-22 18:10:00",
      },
      {
        Type: "Result",
        Message: "External Viva",
        Timestamp: "2026-04-22 18:20:00",
      },
      {
        Type: "Event",
        Message: "Hackathon",
        Timestamp: "2026-04-22 18:30:00",
      },
      {
        Type: "Placement",
        Message: "Microsoft Drive",
        Timestamp: "2026-04-22 18:40:00",
      },
      {
        Type: "Result",
        Message: "Lab Result",
        Timestamp: "2026-04-22 18:50:00",
      },
      {
        Type: "Event",
        Message: "Tech Fest",
        Timestamp: "2026-04-22 19:00:00",
      },
    ];

    // Add priority score
    const updatedNotifications = notifications.map((item) => ({
      ...item,
      priority: priorityMap[item.Type] || 0,
    }));

    // Sort by priority and latest timestamp
    updatedNotifications.sort((a, b) => {
      if (b.priority !== a.priority) {
        return b.priority - a.priority;
      }

      return new Date(b.Timestamp) - new Date(a.Timestamp);
    });

    // Take top 10
    const top10 = updatedNotifications.slice(0, 10);

    console.log("\nTop 10 Priority Notifications:\n");

    top10.forEach((item, index) => {
      console.log(
        `${index + 1}. [${item.Type}] ${item.Message} - ${item.Timestamp}`
      );
    });
  } catch (error) {
    console.log("Something went wrong");
    console.log(error.message);
  }
}

getTopNotifications();