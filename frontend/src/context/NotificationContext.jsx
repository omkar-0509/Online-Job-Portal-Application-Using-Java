import { createContext, useCallback, useMemo, useState } from 'react';

export const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);

  const dismiss = useCallback((id) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (message, variant = 'info', durationMs = 4500) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setNotifications((prev) => [...prev, { id, message, variant }]);
      if (durationMs > 0) {
        setTimeout(() => dismiss(id), durationMs);
      }
      return id;
    },
    [dismiss]
  );

  const value = useMemo(
    () => ({
      notifications,
      dismiss,
      showSuccess: (msg) => notify(msg, 'success'),
      showError: (msg) => notify(msg, 'danger', 6000),
      showInfo: (msg) => notify(msg, 'info'),
      showWarning: (msg) => notify(msg, 'warning'),
    }),
    [notifications, dismiss, notify]
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}
