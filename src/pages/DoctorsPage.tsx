import { useState, type FormEvent } from "react";
import { Modal } from "../components/Modal";
import { useAuth } from "../context/AuthContext";
import { useCreateDoctor, useDoctors, useUpdateDoctor } from "../services/queries";
import { api } from "../services/api";
import type { Doctor } from "../types";
import { EmptyState, ErrorState, LoadingState, PageHeader } from "./shared";

const blank = { firstName: "", lastName: "", specialization: "", phone: "", email: "", appointmentDurationMinutes: 30 };

export function DoctorsPage() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Doctor | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(blank);
  const doctors = useDoctors(search);
  const create = useCreateDoctor();
  const update = useUpdateDoctor();
  const canEdit = user?.role === "ADMIN";
  const openCreate = () => { setEditing(null); setForm(blank); setShowForm(true); };
  const openEdit = (doctor: Doctor) => { setEditing(doctor); setForm({ firstName: doctor.firstName, lastName: doctor.lastName, specialization: doctor.specialization, phone: doctor.phone, email: doctor.email ?? "", appointmentDurationMinutes: doctor.appointmentDurationMinutes }); setShowForm(true); };
  const submit = async (event: FormEvent) => { event.preventDefault(); if (editing) await update.mutateAsync({ id: editing.id, ...form }); else await create.mutateAsync(form); setShowForm(false); };
  const deactivate = async (doctor: Doctor) => { if (!window.confirm(`Deactivate Dr. ${doctor.firstName} ${doctor.lastName}?`)) return; await api.delete(`/doctors/${doctor.id}`); await doctors.refetch(); };
  return <><PageHeader eyebrow="CARE TEAM" title="Doctors" description="Manage your care team and appointment duration preferences." action={canEdit && <button className="primary-button" onClick={openCreate}>＋ Add doctor</button>} /><div className="toolbar"><div className="search-box"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search doctors or specialties" /></div><span className="toolbar-count">{doctors.data?.length ?? 0} active doctors</span></div>{doctors.isLoading ? <LoadingState /> : doctors.isError ? <ErrorState /> : <section className="card table-card">{doctors.data?.length ? <div className="data-table-wrap"><table className="data-table"><thead><tr><th>Doctor</th><th>Specialization</th><th>Contact</th><th>Slot length</th><th>Status</th><th /></tr></thead><tbody>{doctors.data.map((doctor) => <tr key={doctor.id}><td><div className="table-person"><span className="avatar avatar-doctor">{doctor.firstName[0]}{doctor.lastName[0]}</span><div><strong>Dr. {doctor.firstName} {doctor.lastName}</strong><small>{doctor.email || "No email"}</small></div></div></td><td>{doctor.specialization}</td><td><div>{doctor.phone}</div><span className="muted">{doctor.email || "No email"}</span></td><td>{doctor.appointmentDurationMinutes} min</td><td><span className={`status-badge ${doctor.isActive ? "status-confirmed" : "status-cancelled"}`}>{doctor.isActive ? "Active" : "Inactive"}</span></td><td>{canEdit && <div className="row-actions"><button className="row-action" onClick={() => openEdit(doctor)}>Edit</button>{doctor.isActive && <button className="row-action danger-text" onClick={() => void deactivate(doctor)}>Deactivate</button>}</div>}</td></tr>)}</tbody></table></div> : <EmptyState title="No doctors found" description="Add a doctor to begin managing schedules." />}</section>}{showForm && <Modal title={editing ? "Edit doctor" : "Add doctor"} onClose={() => setShowForm(false)}><form className="form-grid" onSubmit={submit}><label>First name<input value={form.firstName} onChange={(event) => setForm({ ...form, firstName: event.target.value })} required /></label><label>Last name<input value={form.lastName} onChange={(event) => setForm({ ...form, lastName: event.target.value })} required /></label><label>Specialization<input value={form.specialization} onChange={(event) => setForm({ ...form, specialization: event.target.value })} required /></label><label>Phone number<input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} required /></label><label>Email <span className="optional">optional</span><input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label><label>Appointment duration<select value={form.appointmentDurationMinutes} onChange={(event) => setForm({ ...form, appointmentDurationMinutes: Number(event.target.value) })}><option value={15}>15 minutes</option><option value={30}>30 minutes</option><option value={45}>45 minutes</option><option value={60}>60 minutes</option></select></label><div className="modal-actions full-span"><button type="button" className="secondary-button" onClick={() => setShowForm(false)}>Cancel</button><button className="primary-button" disabled={create.isPending || update.isPending}>{editing ? "Save changes" : "Add doctor"}</button></div></form></Modal>}</>;
}
