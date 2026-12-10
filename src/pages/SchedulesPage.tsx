import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useAuth } from "../context/AuthContext";
import { useDoctorSchedules, useDoctors, useUpdateDoctorSchedules } from "../services/queries";
import { PageHeader, LoadingState, ErrorState } from "./shared";

const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
type Row = { weekday: number; startTime: string; endTime: string; breakStart: string | null; breakEnd: string | null; isActive: boolean };
const defaultRows = (): Row[] => days.map((_day, weekday) => ({ weekday, startTime: "09:00", endTime: "17:00", breakStart: "13:00", breakEnd: "14:00", isActive: weekday > 0 && weekday < 6 }));

export function SchedulesPage() {
  const { user } = useAuth();
  const doctors = useDoctors();
  const [doctorId, setDoctorId] = useState("");
  const schedules = useDoctorSchedules(doctorId);
  const update = useUpdateDoctorSchedules();
  const [rows, setRows] = useState<Row[]>(defaultRows);
  const canEdit = user?.role === "ADMIN";
  const scheduleMap = useMemo(() => new Map((schedules.data ?? []).map((row) => [row.weekday, row])), [schedules.data]);
  useEffect(() => { if (!doctorId) return; setRows(defaultRows().map((row) => ({ ...row, ...(scheduleMap.get(row.weekday) ?? { isActive: false }) }))); }, [doctorId, scheduleMap]);
  const save = async (event: FormEvent) => { event.preventDefault(); await update.mutateAsync({ doctorId, schedules: rows.filter((row) => row.isActive).map(({ weekday, startTime, endTime, breakStart, breakEnd, isActive }) => ({ weekday, startTime, endTime, breakStart: breakStart || null, breakEnd: breakEnd || null, isActive })) }); };
  return <><PageHeader eyebrow="DOCTOR SCHEDULES" title="Schedules" description="Set weekly hours and break times used to calculate available appointment slots." /><div className="toolbar"><select value={doctorId} onChange={(event) => setDoctorId(event.target.value)}><option value="">Select a doctor</option>{doctors.data?.map((doctor) => <option key={doctor.id} value={doctor.id}>Dr. {doctor.firstName} {doctor.lastName}</option>)}</select></div>{!doctorId ? <section className="card settings-placeholder"><span className="empty-icon">+</span><h2>Select a doctor</h2><p>Choose a doctor to configure their weekly availability.</p></section> : schedules.isLoading ? <LoadingState /> : schedules.isError ? <ErrorState /> : <form className="card schedule-card" onSubmit={save}><div className="schedule-table"><div className="schedule-head"><span>Day</span><span>Working hours</span><span>Break</span><span>Active</span></div>{rows.map((row) => <div className={`schedule-row ${row.isActive ? "" : "inactive"}`} key={row.weekday}><strong>{days[row.weekday]}</strong><div className="time-pair"><input type="time" disabled={!row.isActive} value={row.startTime} onChange={(event) => setRows(rows.map((current) => current.weekday === row.weekday ? { ...current, startTime: event.target.value } : current))} /><span>to</span><input type="time" disabled={!row.isActive} value={row.endTime} onChange={(event) => setRows(rows.map((current) => current.weekday === row.weekday ? { ...current, endTime: event.target.value } : current))} /></div><div className="time-pair"><input type="time" disabled={!row.isActive} value={row.breakStart ?? ""} onChange={(event) => setRows(rows.map((current) => current.weekday === row.weekday ? { ...current, breakStart: event.target.value } : current))} /><span>to</span><input type="time" disabled={!row.isActive} value={row.breakEnd ?? ""} onChange={(event) => setRows(rows.map((current) => current.weekday === row.weekday ? { ...current, breakEnd: event.target.value } : current))} /></div><label className="switch"><input type="checkbox" checked={row.isActive} disabled={!canEdit} onChange={(event) => setRows(rows.map((current) => current.weekday === row.weekday ? { ...current, isActive: event.target.checked } : current))} /><span /></label></div>)}</div>{canEdit && <div className="schedule-save"><button className="primary-button" disabled={update.isPending}>{update.isPending ? "Saving..." : "Save schedule"}</button></div>}</form>}</>;
}
