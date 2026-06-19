import { useState, useEffect, useCallback } from 'react';
import { API_BASE } from '../config';

const isTokenExpired = (token) => {
  if (!token) return true;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return true;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (!payload.exp) return false;
    const now = Math.floor(Date.now() / 1000);
    return payload.exp < now;
  } catch (e) {
    return true;
  }
};

export function useAuth(addLog) {
  const [token, setToken] = useState(() => {
    const saved = localStorage.getItem('edop_token') || '';
    if (saved && isTokenExpired(saved)) {
      localStorage.removeItem('edop_token');
      localStorage.removeItem('edop_role');
      localStorage.removeItem('edop_username');
      return '';
    }
    return saved;
  });
  const [role, setRole] = useState(localStorage.getItem('edop_role') || '');
  const [username, setUsername] = useState(localStorage.getItem('edop_username') || '');
  
  const [loginUser, setLoginUser] = useState('admin');
  const [loginPass, setLoginPass] = useState('admin');
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogout = useCallback(() => {
    localStorage.removeItem('edop_token');
    localStorage.removeItem('edop_role');
    localStorage.removeItem('edop_username');
    setToken('');
    setRole('');
    setUsername('');
    if (addLog) addLog('info', 'User logged out.');
  }, [addLog]);

  useEffect(() => {
    const checkToken = () => {
      if (token && isTokenExpired(token)) {
        handleLogout();
        if (addLog) addLog('warning', 'Session expired. Please log in again.');
      }
    };
    
    checkToken();
    
    const interval = setInterval(checkToken, 10000); // check expiration every 10 seconds
    return () => clearInterval(interval);
  }, [token, handleLogout, addLog]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: loginUser, password: loginPass })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('edop_token', data.token);
        localStorage.setItem('edop_role', data.role);
        localStorage.setItem('edop_username', data.username);
        setToken(data.token);
        setRole(data.role);
        setUsername(data.username);
        if (addLog) addLog('success', `Logged in successfully as ${data.username} (${data.role}).`);
      } else {
        setErrorMsg(data.error || 'Authentication failed.');
        if (addLog) addLog('danger', 'Authentication failed.');
      }
    } catch (err) {
      setErrorMsg('Cannot connect to Gateway.');
      if (addLog) addLog('danger', 'Gateway connection failed during login.');
    }
  };

  return {
    token,
    role,
    username,
    loginUser,
    setLoginUser,
    loginPass,
    setLoginPass,
    errorMsg,
    handleLogin,
    handleLogout
  };
}
