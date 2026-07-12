import { createContext, useContext, useState, useCallback, useEffect } from "react";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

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

  // ── WebSocket STOMP Integration ───────────────────────────────
  useEffect(() => {
    // 1. Create the STOMP Client
    const stompClient = new Client({
      // We use SockJS as a fallback for standard WebSockets (Spring Boot standard)
      webSocketFactory: () => new SockJS("http://localhost:8080/ws-edutrack"),
      reconnectDelay: 5000, // Auto-reconnect if server goes down
      
      onConnect: () => {
        console.log("🟢 Connected to live WebSocket server!");
        
        // 2. Subscribe to the live broadcast channel
        stompClient.subscribe("/topic/notices", (message) => {
          if (message.body) {
            const newNotice = JSON.parse(message.body);
            
            // 3. Instantly trigger a notification & toast popup globally!
            const alertMsg = `📢 New Notice: ${newNotice.title}`;
            addNotif(alertMsg, "info");
            addToast(alertMsg, "info");
          }
        });
      },
      
      onStompError: (frame) => {
        console.error("🔴 STOMP Error: " + frame.headers["message"]);
      },
    });

    // 4. Activate the connection
    stompClient.activate();

    // 5. Cleanup on unmount
    return () => {
      stompClient.deactivate();
    };
  }, [addNotif, addToast]); // Safe to include since they are wrapped in useCallback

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