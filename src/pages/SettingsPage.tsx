import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useUpdateWhatsAppSettings, useWhatsAppSettings } from "../services/queries";
import { PageHeader, LoadingState, ErrorState } from "./shared";

export function SettingsPage() {
  const { user } = useAuth();
  const settings = useWhatsAppSettings();
  const update = useUpdateWhatsAppSettings();
  const [form, setForm] = useState({ timezone: "UTC", whatsappEnabled: false, reminderMinutes: 1440 });
  useEffect(() => { if (settings.data?.settings) setForm(settings.data.settings); }, [settings.data]);
  if (user?.role !== "ADMIN") return <><PageHeader eyebrow="WORKSPACE" title="Settings" description="Clinic preferences are managed by administrators." /><section className="card settings-placeholder"><span className="empty-icon">⌁</span><h2>Administrator access required</h2><p>Ask an administrator to update clinic integrations.</p></section></>;
  if (settings.isLoading) return <LoadingState />;
  if (settings.isError) return <ErrorState />;
  return <><PageHeader eyebrow="WORKSPACE" title="Settings" description="Configure your clinic timezone and WhatsApp notifications." /><section className="card settings-form-card"><div className="settings-section-heading"><div><p className="eyebrow">WHATSAPP CLOUD API</p><h2>Messaging settings</h2><p>Credentials stay on the backend. The current provider mode is <strong>{settings.data?.mode ?? "mock"}</strong>.</p></div><span className={`settings-status ${form.whatsappEnabled ? "enabled" : "disabled"}`}>{form.whatsappEnabled ? "Enabled" : "Disabled"}</span></div><form className="form-grid" onSubmit={(event) => { event.preventDefault(); void update.mutateAsync(form); }}><label>Clinic timezone<input value={form.timezone} onChange={(event) => setForm({ ...form, timezone: event.target.value })} placeholder="Asia/Karachi" required /></label><label>Reminder lead time<select value={form.reminderMinutes} onChange={(event) => setForm({ ...form, reminderMinutes: Number(event.target.value) })}><option value={60}>1 hour before</option><option value={120}>2 hours before</option><option value={1440}>1 day before</option><option value={2880}>2 days before</option></select></label><label className="settings-toggle full-span"><input type="checkbox" checked={form.whatsappEnabled} onChange={(event) => setForm({ ...form, whatsappEnabled: event.target.checked })} /><span><strong>Enable WhatsApp notifications</strong><small>Appointment confirmations, changes, and reminders use approved Meta templates.</small></span></label><div className="modal-actions full-span"><button className="primary-button" disabled={update.isPending}>{update.isPending ? "Saving…" : "Save settings"}</button></div></form></section></>;
}
