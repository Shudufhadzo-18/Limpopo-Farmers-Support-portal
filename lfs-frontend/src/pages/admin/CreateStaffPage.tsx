import { useState, type FormEvent } from "react";
import { authApi } from "../../api/authApi";
import { getErrorMessage } from "../../api/getErrorMessage";
import type { CreateStaffUserDto } from "../../types/auth.types";

type StaffRole = CreateStaffUserDto["role"];

const ROLE_OPTIONS: { value: StaffRole; label: string; help: string }[] = [
  { value: "ExtensionOfficer", label: "Extension Officer", help: "Verifies farmers and logs farm visits." },
  { value: "DistrictCoordinator", label: "District Coordinator", help: "Reviews and decides on grant applications." },
  { value: "ProvincialAdmin", label: "Provincial Admin", help: "Full oversight, including creating staff accounts." },
];

const EMPTY_FORM = { fullName: "", email: "", phone: "", password: "" };


function generatePassword(length = 12): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  const values = crypto.getRandomValues(new Uint32Array(length));
  return Array.from(values, (v) => chars[v % chars.length]).join("");
}

export default function CreateStaffPage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [role, setRole] = useState<StaffRole>("ExtensionOfficer");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<{
    name: string; email: string; roleLabel: string; password: string;
  } | null>(null);

  const selectedRole = ROLE_OPTIONS.find((o) => o.value === role)!;

  const setField = (name: keyof typeof EMPTY_FORM, value: string) =>
    setForm((prev) => ({ ...prev, [name]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setCreated(null);
    setSubmitting(true);

    try {
      const result = await authApi.createStaff({ ...form, role });

     
      setCreated({
        name: result.fullName,
        email: result.email,
        roleLabel: selectedRole.label,
     
        password: form.password,
      });
      setForm(EMPTY_FORM);
      setShowPassword(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card narrow">
      <h1 className="page-title">Create Staff Account</h1>

      {created && (
        <div className="alert alert-success">
          <strong>{created.name}</strong> was created as {created.roleLabel}.
          <br />
          Sign-in email: <strong>{created.email}</strong>
          <br />
          Password: <code>{created.password}</code>
          <br />
          <span className="muted">Share this securely. It won't be shown again.</span>
        </div>
      )}
      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="role">Role</label>
          <select id="role" value={role} onChange={(e) => setRole(e.target.value as StaffRole)}>
            {ROLE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <span className="muted">{selectedRole.help}</span>
        </div>

        <div className="field" style={{ marginTop: "1rem" }}>
          <label htmlFor="fullName">Full name</label>
          <input id="fullName" required value={form.fullName}
            onChange={(e) => setField("fullName", e.target.value)} />
        </div>

        <div className="field" style={{ marginTop: "1rem" }}>
          <label htmlFor="email">Email</label>
          <input id="email" type="email" required value={form.email}
            onChange={(e) => setField("email", e.target.value)} />
        </div>

        <div className="field" style={{ marginTop: "1rem" }}>
          <label htmlFor="phone">Phone</label>
          <input id="phone" type="tel" required value={form.phone}
            onChange={(e) => setField("phone", e.target.value)} />
        </div>

        <div className="field" style={{ marginTop: "1rem" }}>
          <label htmlFor="password">Temporary password</label>
          <div className="input-row">
            
            <input id="password" required minLength={8} autoComplete="new-password"
              type={showPassword ? "text" : "password"} value={form.password}
              onChange={(e) => setField("password", e.target.value)} />
            <button type="button" className="btn btn-secondary"
              onClick={() => { setField("password", generatePassword()); setShowPassword(true); }}>
              Generate
            </button>
          </div>
          <label className="checkbox-row">
            <input type="checkbox" checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)} />
            Show password
          </label>
        </div>

        <button className="btn" type="submit" disabled={submitting} style={{ marginTop: "1.25rem" }}>
          {submitting ? "Creating..." : "Create account"}
        </button>
      </form>
    </div>
  );
}