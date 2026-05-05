import express from 'express';
import cors from 'cors';
import { Log } from 'logging_middleware';

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 5000;
const TEST_API_URL = 'http://20.207.122.201/evaluation-service/notifications';
const TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJwcmF0ZWVrMTM4OC5iZTIzQGNoaXRrYXJhdW5pdmVyc2l0eS5lZHUuaW4iLCJleHAiOjE3Nzc5NjQzNjQsImlhdCI6MTc3Nzk2MzQ2NCwiaXNzIjoiQWZmb3JkIE1lZGljYWwgVGVjaG5vbG9naWVzIFByaXZhdGUgTGltaXRlZCIsImp0aSI6IjBhN2E5ZDJiLWEzOWEtNGYzMS05NjRjLTVhNTE0ODgyYzJhNyIsImxvY2FsZSI6ImVuLUlOIiwibmFtZSI6InByYXRlZWsgbWFsaG90cmEiLCJzdWIiOiJjNWRjODkzMC1iOGEzLTRkMTYtYWRhNy1iZjM4NDMzMjE5MDAifSwiZW1haWwiOiJwcmF0ZWVrMTM4OC5iZTIzQGNoaXRrYXJhdW5pdmVyc2l0eS5lZHUuaW4iLCJuYW1lIjoicHJhdGVlayBtYWxob3RyYSIsInJvbGxObyI6IjIzMTE5ODEzODgiLCJhY2Nlc3NDb2RlIjoiRVhmdkRwIiwiY2xpZW50SUQiOiJjNWRjODkzMC1iOGEzLTRkMTYtYWRhNy1iZjM4NDMzMjE5MDAiLCJjbGllbnRTZWNyZXQiOiJrdWJDWHlkclFKRFV2dnlYIn0.ieOShS5WdY57Tlwtpl-I8O2XJ6Cb9VUJUurOryWNkXs';

const WEIGHTS = {
  Placement: 3,
  Result: 2,
  Event: 1
};

app.get('/api/priority-notifications', async (req, res) => {
  try {
    await Log("backend", "info", "controller", "Received request for priority notifications");

    const response = await fetch(TEST_API_URL, {
      headers: { Authorization: `Bearer ${TOKEN}` }
    });

    if (!response.ok) throw new Error(`Upstream API error: ${response.status}`);

    const data = await response.json();

    const sorted = data.notifications.sort((a, b) => {
      const wA = WEIGHTS[a.Type] || 0;
      const wB = WEIGHTS[b.Type] || 0;
      if (wA !== wB) return wB - wA;
      return new Date(b.Timestamp).getTime() - new Date(a.Timestamp).getTime();
    });

    const top10 = sorted.slice(0, 10);

    await Log("backend", "info", "controller", `Returning ${top10.length} notifications`);
    res.status(200).json({ success: true, data: top10 });

  } catch (error) {
    await Log("backend", "error", "controller", `Failed: ${error.message}`);
    res.status(500).json({ success: false, message: 'Something went wrong' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  Log("backend", "info", "controller", `Server started on port ${PORT}`);
});
