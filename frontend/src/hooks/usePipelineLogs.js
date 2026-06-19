import { useState, useCallback } from 'react';

export function usePipelineLogs() {
  const [logs, setLogs] = useState([
    { time: new Date().toLocaleTimeString(), tag: 'info', msg: 'System initialized. Ready.' }
  ]);

  const addLog = useCallback((tag, msg) => {
    setLogs(prev => [
      { time: new Date().toLocaleTimeString(), tag, msg },
      ...prev.slice(0, 49) // Keep last 50 logs
    ]);
  }, []);

  const clearLogs = useCallback(() => {
    setLogs([{ time: new Date().toLocaleTimeString(), tag: 'info', msg: 'Logs cleared.' }]);
  }, []);

  return {
    logs,
    addLog,
    clearLogs
  };
}
