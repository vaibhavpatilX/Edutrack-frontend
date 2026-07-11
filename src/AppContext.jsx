import { createContext, useContext, useState, useCallback } from "react";

const Ctx = createContext(null);

export function AppProvider({ children }) {
  const [role, setRole]           = useState("ADMIN");
  const [sidebarOpen, setSidebar] = useState(true);
  const [notifications, setNotifs]= useState([]);
  const [toasts, setToasts]       = useState([]);

  const addToast = useCallback((msg, type = "success") => {
    const id = Date.now();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3000);
  }, []);

  const addNotif = useCallback((msg, type = "info") => {
    const id = Date.now();
    setNotifs(p => [{ id, msg, type, time: new Date(), read: false }, ...p].slice(0, 20));
  }, []);

  const markAllRead = useCallback(() =>
    setNotifs(p => p.map(n => ({ ...n, read: true }))), []);

  const clearNotifs = useCallback(() => setNotifs([]), []);

  return (
    <Ctx.Provider value={{
      role, setRole,
      sidebarOpen, setSidebar,
      notifications, addNotif, markAllRead, clearNotifs,
      toasts, addToast,
    }}>
      {children}
    </Ctx.Provider>
  );
}

export const useApp = () => useContext(Ctx);