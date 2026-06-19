import { useState, useEffect, useCallback } from 'react';
import { API_BASE } from '../config';

export function useNotificationSettings(token, addLog) {
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [pushEnabled, setPushEnabled] = useState(true);

  const fetchPreferences = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/preferences`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setEmailEnabled(data.emailEnabled !== undefined ? data.emailEnabled : true);
        setPushEnabled(data.pushEnabled !== undefined ? data.pushEnabled : true);
      }
    } catch (err) {
      console.error('Error fetching notification preferences:', err);
    }
  }, [token]);

  const updatePreference = async (key, val) => {
    if (!token) return;

    let nextEmail = emailEnabled;
    let nextPush = pushEnabled;

    if (key === 'email') nextEmail = val;
    else if (key === 'push') nextPush = val;

    try {
      const res = await fetch(`${API_BASE}/preferences`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          emailEnabled: nextEmail,
          pushEnabled: nextPush
        })
      });
      if (res.ok) {
        if (key === 'email') setEmailEnabled(val);
        else if (key === 'push') setPushEnabled(val);

        if (addLog) {
          addLog('success', `Updated preferences (${key.toUpperCase()}: ${val ? 'ON' : 'OFF'})`);
        }
      } else {
        if (addLog) addLog('danger', `Failed to update ${key} preference.`);
      }
    } catch (err) {
      if (addLog) addLog('danger', `Network error saving preference: ${err.message}`);
    }
  };

  // Fetch preferences when token changes
  useEffect(() => {
    if (!token) return;
    fetchPreferences();
  }, [token, fetchPreferences]);

  return {
    emailEnabled,
    pushEnabled,
    updatePreference,
    fetchPreferences
  };
}
