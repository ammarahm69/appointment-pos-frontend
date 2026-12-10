import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import { useAppointments } from "../services/queries";
import { useAppointmentAction, useDoctors } from "../services/queries";
import { PageHeader } from "./shared";

export function CalendarPage() {
  const navigate = useNavigate();
  const [doctorId, setDoctorId] = useState("");
  const doctors = useDoctors();
  const appointments = useAppointments(doctorId ? { doctorId } : {});
  const appointmentAction = useAppointmentAction();
  const events = useMemo(() => (appointments.data?.items ?? []).map((appointment) => ({
    id: appointment.id,
    title: `${appointment.patient.firstName} ${appointment.patient.lastName} · Dr. ${appointment.doctor.lastName}`,
    start: appointment.startAt,
    end: appointment.endAt,
    className: [`calendar-status-${appointment.status.toLowerCase()}`],
    editable: !["CANCELLED", "COMPLETED", "NO_SHOW"].includes(appointment.status),
    extendedProps: { status: appointment.status }
  })), [appointments.data]);
  const handleDrop = async (info: { event: { id: string; start: Date | null }; revert: () => void }) => {
    if (!info.event.start) return info.revert();
    try { await appointmentAction.mutateAsync({ id: info.event.id, action: "reschedule", payload: { startAt: info.event.start.toISOString() } }); } catch { info.revert(); }
  };
  return <><PageHeader eyebrow="SCHEDULE VIEW" title="Calendar" description="See the clinic rhythm by day, week, or month." action={<div className="calendar-actions"><select value={doctorId} onChange={(event) => setDoctorId(event.target.value)}><option value="">All doctors</option>{doctors.data?.map((doctor) => <option key={doctor.id} value={doctor.id}>Dr. {doctor.firstName} {doctor.lastName}</option>)}</select><button className="secondary-button" onClick={() => navigate("/appointments")}>List view →</button></div>} /><section className="card calendar-card"><FullCalendar plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]} initialView="timeGridWeek" headerToolbar={{ left: "prev,next today", center: "title", right: "dayGridMonth,timeGridWeek,timeGridDay" }} height="auto" nowIndicator events={events} eventClick={() => navigate("/appointments")} eventDrop={(info) => void handleDrop(info)} editable selectable={false} /></section><div className="calendar-legend"><span><i className="legend-dot dot-confirmed" />Confirmed</span><span><i className="legend-dot dot-pending" />Pending</span><span><i className="legend-dot dot-completed" />Completed</span><span><i className="legend-dot dot-cancelled" />Cancelled</span><small>Drag an active appointment to reschedule</small></div></>;
}
