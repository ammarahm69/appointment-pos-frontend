import { useNotifications, useMarkNotificationRead } from "../services/queries";
import { EmptyState, ErrorState, LoadingState } from "../pages/shared";

export function NotificationCenterList() {
  const notifications = useNotifications(false);
  const markRead = useMarkNotificationRead();
  if (notifications.isLoading) return <LoadingState />;
  if (notifications.isError) return <ErrorState />;
  return <section className="card notification-page-list">{notifications.data?.items.length ? notifications.data.items.map((notification) => <button key={notification.id} className={`notification-page-item ${notification.readAt ? "read" : ""}`} onClick={() => { if (!notification.readAt) void markRead.mutateAsync(notification.id); }}><span className={`notification-type type-${notification.type.toLowerCase()}`}>•</span><span className="notification-page-copy"><strong>{notification.title}</strong><small>{notification.body}</small></span><time>{new Date(notification.createdAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</time></button>) : <EmptyState title="No notifications" description="New clinic activity will appear here." />}</section>;
}
