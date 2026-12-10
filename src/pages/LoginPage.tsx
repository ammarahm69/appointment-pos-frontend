import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "admin@demo-clinic.local", password: "ChangeMe123!", clinicSlug: "demo-clinic" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setError(""); setSubmitting(true);
    try { await login(form.email, form.password, form.clinicSlug || undefined); navigate("/", { replace: true }); }
    catch (caught) { setError((caught as { response?: { data?: { error?: string } } }).response?.data?.error ?? "Unable to sign in. Check your details."); }
    finally { setSubmitting(false); }
  };
  return <div className="login-page"><div className="login-panel"><div className="login-brand"><span className="brand-mark">+</span><span>CareDesk</span></div><div className="login-copy"><p className="eyebrow">CLINIC OPERATIONS</p><h1>Welcome back</h1><p>Manage your clinic with a calmer, clearer workflow.</p></div><form onSubmit={submit} className="form-stack"><label>Email address<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /></label><label>Password<input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required /></label><label>Clinic workspace <span className="optional">optional</span><input value={form.clinicSlug} onChange={(event) => setForm({ ...form, clinicSlug: event.target.value })} placeholder="demo-clinic" /></label>{error && <div className="form-error">{error}</div>}<button className="primary-button full-width" disabled={submitting}>{submitting ? "Signing in…" : "Sign in"}</button></form><p className="login-footnote">Secure access for your clinic team</p></div><div className="login-art"><div className="art-orb orb-one" /><div className="art-orb orb-two" /><div className="art-quote"><span>“</span><p>Every appointment is a moment to make care feel more human.</p><small>CareDesk workspace</small></div></div></div>;
}
