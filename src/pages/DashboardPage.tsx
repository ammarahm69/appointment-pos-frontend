import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useAppointments, useDoctors, usePatients } from "../services/queries";
import { StatusBadge } from "../components/StatusBadge";
import { LoadingState, PageHeader, ErrorState, EmptyState } from "./shared";

export function DashboardPage() {
  const appointments = useAppointments();
  const doctors = useDoctors();
  const patients = usePatients();
  const today = new Date().toDateString();
  const todays = useMemo(() => (appointments.data?.items ?? []).filter((item) => new Date(item.startAt).toDateString() === today), [appointments.data, today]);
  const upcoming = useMemo(() => (appointments.data?.items ?? []).filter((item) => new Date(item.startAt) >= new Date() && item.status !== "CANCELLED").slice(0, 5), [appointments.data]);
  const completed = (appointments.data?.items ?? []).filter((item) => item.status === "COMPLETED").length;
  const cancelled = (appointments.data?.items ?? []).filter((item) => item.status === "CANCELLED").length;
  const loading = appointments.isLoading || doctors.isLoading || patients.isLoading;
  if (loading) return <LoadingState />;
  if (appointments.isError || doctors.isError || patients.isError) return <ErrorState />;
  return <><PageHeader eyebrow="OVERVIEW" title="Good morning" description="Here’s what’s happening across your clinic today." action={<Link to="/appointments" className="primary-button">＋ New appointment</Link>} /><section className="metric-grid"><Metric label="Appointments today" value={todays.length} detail="scheduled today" tone="teal" icon="◷" /><Metric label="Upcoming" value={upcoming.length} detail="next appointments" tone="blue" icon="→" /><Metric label="Completed" value={completed} detail="in current view" tone="green" icon="✓" /><Metric label="Registered patients" value={patients.data?.total ?? 0} detail={`${doctors.data?.length ?? 0} active doctors`} tone="purple" icon="♙" /></section><div className="dashboard-grid"><section className="card upcoming-card"><div className="card-heading"><div><p className="eyebrow">YOUR DAY</p><h2>Upcoming appointments</h2></div><Link to="/appointments" className="text-link">View all →</Link></div>{upcoming.length === 0 ? <EmptyState title="Nothing scheduled yet" description="New appointments will appear here." /> : <div className="appointment-list">{upcoming.map((appointment) => <AppointmentRow key={appointment.id} appointment={appointment} />)}</div>}</section><section className="card activity-card"><div className="card-heading"><div><p className="eyebrow">AT A GLANCE</p><h2>Clinic pulse</h2></div></div><div className="pulse-list"><Pulse label="Today's schedule" value={`${todays.length} appointments`} progress={Math.min(100, todays.length * 12 + 8)} color="teal" /><Pulse label="Active doctors" value={`${doctors.data?.length ?? 0} available`} progress={Math.min(100, (doctors.data?.length ?? 0) * 25)} color="blue" /><Pulse label="Cancelled appointments" value={`${cancelled} in current view`} progress={Math.min(100, cancelled * 10)} color="rose" /></div><div className="quick-links"><Link to="/patients"><span>♙</span> Register a patient <b>→</b></Link><Link to="/calendar"><span>▦</span> Open calendar <b>→</b></Link></div></section></div></>;
}

function Metric({ label, value, detail, tone, icon }: { label: string; value: number; detail: string; tone: string; icon: string }) { return <div className={`metric-card metric-${tone}`}><div className="metric-icon">{icon}</div><span>{label}</span><strong>{value}</strong><small>{detail}</small></div>; }
function Pulse({ label, value, progress, color }: { label: string; value: string; progress: number; color: string }) { return <div className="pulse-row"><div className="pulse-label"><span>{label}</span><strong>{value}</strong></div><div className="progress-track"><span className={`progress-${color}`} style={{ width: `${progress}%` }} /></div></div>; }
function AppointmentRow({ appointment }: { appointment: import("../types").Appointment }) { return <div className="appointment-row"><div className="time-column"><strong>{new Date(appointment.startAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</strong><small>{new Date(appointment.startAt).toLocaleDateString([], { month: "short", day: "numeric" })}</small></div><div className="appointment-person"><span className="avatar avatar-soft">{appointment.patient.firstName[0]}{appointment.patient.lastName[0]}</span><div><strong>{appointment.patient.firstName} {appointment.patient.lastName}</strong><small>Dr. {appointment.doctor.firstName} {appointment.doctor.lastName}</small></div></div><StatusBadge status={appointment.status} /></div>; }
