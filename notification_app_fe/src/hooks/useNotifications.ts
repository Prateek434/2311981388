import { useState, useEffect, useCallback } from 'react';
import { Log } from 'logging_middleware';

export interface Notification {
  ID: string;
  Type: string;
  Message: string;
  Timestamp: string;
  isRead?: boolean;
}

const MOCK_DATA: Notification[] = [
  { ID: "d146095a-0d86-4a34-9e69-3900a14576bc", Type: "Result", Message: "mid-sem", Timestamp: "2026-04-22 17:51:30" },
  { ID: "b283218f-ea5a-4b7c-93a9-1f2f240d64b0", Type: "Placement", Message: "CSX Corporation hiring", Timestamp: "2026-04-22 17:51:18" },
  { ID: "81589ada-0ad3-4f77-9554-f52fb558e09d", Type: "Event", Message: "farewell", Timestamp: "2026-04-22 17:51:06" },
  { ID: "0005513a-142b-4bbc-8678-eefec65e1ede", Type: "Result", Message: "mid-sem", Timestamp: "2026-04-22 17:50:54" },
  { ID: "ea836726-c25e-4f21-a72f-544a6af8a37f", Type: "Result", Message: "project-review", Timestamp: "2026-04-22 17:50:42" },
  { ID: "003cb427-8fc6-47f7-bb00-be228f6b0d2c", Type: "Result", Message: "external", Timestamp: "2026-04-22 17:50:30" },
  { ID: "e5c4ff20-31bf-4d40-8f02-72fda59e8918", Type: "Result", Message: "project-review", Timestamp: "2026-04-22 17:50:18" },
  { ID: "1cfce5ee-ad37-4894-8946-d707627176a5", Type: "Event", Message: "tech-fest", Timestamp: "2026-04-22 17:50:06" },
  { ID: "cf2885a6-45ac-4ba0-b548-6e9e9d4c52c8", Type: "Result", Message: "project-review", Timestamp: "2026-04-22 17:49:54" },
  { ID: "8a7412bd-6065-4d09-8501-a37f11cc848b", Type: "Placement", Message: "Advanced Micro Devices Inc. hiring", Timestamp: "2026-04-22 17:49:42" }
];

export const useNotifications = (limit?: number, page?: number, typeFilter?: string) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const getReadSet = (): Set<string> => {
    const saved = localStorage.getItem('read_notifications');
    return new Set(saved ? JSON.parse(saved) : []);
  };

  const markAsRead = (id: string) => {
    const readSet = getReadSet();
    readSet.add(id);
    localStorage.setItem('read_notifications', JSON.stringify(Array.from(readSet)));
    setNotifications(prev => prev.map(n => n.ID === id ? { ...n, isRead: true } : n));
  };

  const fetchNotifications = useCallback(async () => {
    Log("frontend", "info", "hook", `Fetching notifications (limit: ${limit}, page: ${page}, type: ${typeFilter})`);
    setLoading(true);
    setError(null);
    try {
      const url = new URL('http://20.207.122.201/evaluation-service/notifications');
      if (limit) url.searchParams.append('limit', limit.toString());
      if (page) url.searchParams.append('page', page.toString());
      if (typeFilter && typeFilter !== 'All') url.searchParams.append('notification_type', typeFilter);

      const response = await fetch(url.toString(), {
        headers: {
          'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJwcmF0ZWVrMTM4OC5iZTIzQGNoaXRrYXJhdW5pdmVyc2l0eS5lZHUuaW4iLCJleHAiOjE3Nzc5NjQzNjQsImlhdCI6MTc3Nzk2MzQ2NCwiaXNzIjoiQWZmb3JkIE1lZGljYWwgVGVjaG5vbG9naWVzIFByaXZhdGUgTGltaXRlZCIsImp0aSI6IjBhN2E5ZDJiLWEzOWEtNGYzMS05NjRjLTVhNTE0ODgyYzJhNyIsImxvY2FsZSI6ImVuLUlOIiwibmFtZSI6InByYXRlZWsgbWFsaG90cmEiLCJzdWIiOiJjNWRjODkzMC1iOGEzLTRkMTYtYWRhNy1iZjM4NDMzMjE5MDAifSwiZW1haWwiOiJwcmF0ZWVrMTM4OC5iZTIzQGNoaXRrYXJhdW5pdmVyc2l0eS5lZHUuaW4iLCJuYW1lIjoicHJhdGVlayBtYWxob3RyYSIsInJvbGxObyI6IjIzMTE5ODEzODgiLCJhY2Nlc3NDb2RlIjoiRVhmdkRwIiwiY2xpZW50SUQiOiJjNWRjODkzMC1iOGEzLTRkMTYtYWRhNy1iZjM4NDMzMjE5MDAiLCJjbGllbnRTZWNyZXQiOiJrdWJDWHlkclFKRFV2dnlYIn0.ieOShS5WdY57Tlwtpl-I8O2XJ6Cb9VUJUurOryWNkXs'
        }
      });

      if (!response.ok) throw new Error(`API returned ${response.status}`);

      const data = await response.json();
      const readSet = getReadSet();
      setNotifications(data.notifications.map((n: Notification) => ({ ...n, isRead: readSet.has(n.ID) })));
      Log("frontend", "info", "hook", `Fetched ${data.notifications.length} notifications`);

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      Log("frontend", "warn", "hook", `API failed, falling back to mock data: ${errorMessage}`);
      let data = [...MOCK_DATA];
      if (typeFilter && typeFilter !== 'All') data = data.filter(n => n.Type === typeFilter);
      const l = limit || 10;
      const p = page || 1;
      const start = (p - 1) * l;
      data = data.slice(start, start + l);
      const readSet = getReadSet();
      setNotifications(data.map((n: Notification) => ({ ...n, isRead: readSet.has(n.ID) })));
      setError("Using Local Mock Data (API Unavailable)");
    } finally {
      setLoading(false);
    }
  }, [limit, page, typeFilter]);

  useEffect(() => {
    // eslint-disable-next-line
    fetchNotifications();
  }, [fetchNotifications]);

  return { notifications, loading, error, markAsRead, refresh: fetchNotifications };
};
