import { useState, useEffect, useCallback } from 'react';
import { API_BASE } from '../config';

export function useNotifications(token) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchNotifications = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/notifications`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (err) {
      console.error('Error fetching notifications:', err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!token) return;
    fetchNotifications();
    // Poll every 3 seconds to keep notifications real-time
    const interval = setInterval(fetchNotifications, 3000);
    return () => clearInterval(interval);
  }, [token, fetchNotifications]);

  return {
    notifications,
    fetchNotifications,
    loading
  };
}
