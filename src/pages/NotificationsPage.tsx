import { NotificationCenterList } from "../components/NotificationCenterList";
import { PageHeader } from "./shared";

export function NotificationsPage() { return <><PageHeader eyebrow="ACTIVITY" title="Notifications" description="Stay current on bookings, changes, and clinic activity." /><NotificationCenterList /></>; }
