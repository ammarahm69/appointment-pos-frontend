import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useNotifications, useMarkNotificationRead } from "../services/queries";
import { useAuth } from "../context/AuthContext";

const socketUrl = (import.meta.env.VITE_API_URL ?? "http://localhost:4000/api").replace(/\/api\/?$/, "");

export function NotificationCenter() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const client = useQueryClient();
  const [open, setOpen] = useState(false);
  const notifications = useNotifications(true);
  const markRead = useMarkNotificationRead();
  useEffect(() => {
    const token = localStorage.getItem("clinic_access_token");
    if (!user || !token) return;
    const socket = io(socketUrl, { auth: { token }, transports: ["websocket"] });
    socket.on("notification:new", () => { void client.invalidateQueries({ queryKey: ["notifications"] }); });
    return () => { socket.disconnect(); };
  }, [client, user]);
  return <div className="notification-wrap"><button className="notification-button" aria-label="Notifications" onClick={() => setOpen((current) => !current)}>♢{Boolean(notifications.data?.total) && <span className="notification-dot" />}</button>{open && <div className="notification-popover"><div className="notification-heading"><div><p className="eyebrow">INBOX</p><strong>Notifications</strong></div><button className="text-link" onClick={() => { setOpen(false); navigate("/notifications"); }}>View all</button></div>{notifications.data?.items.length ? <div className="notification-list">{notifications.data.items.slice(0, 5).map((notification) => <button key={notification.id} className="notification-item" onClick={() => { void markRead.mutateAsync(notification.id); setOpen(false); if (notification.appointmentId) navigate("/appointments"); }}><span className={`notification-type type-${notification.type.toLowerCase()}`}>•</span><span><strong>{notification.title}</strong><small>{notification.body}</small><time>{new Date(notification.createdAt).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}</time></span></button>)}</div> : <div className="notification-empty">You’re all caught up.</div>}</div>}</div>;
}
