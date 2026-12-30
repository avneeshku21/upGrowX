/**
 * Profile.jsx — Student editable profile.
 * Student ID, programme, batch, enrolment date are read-only.
 * Personal info, education, skills, and social links are editable.
 */

import { useState } from "react";
import { User, Mail, Phone, BookOpen, Link2, Code2, Upload, Lock, Edit2, Check, X, Plus } from "lucide-react";
import { useStudentStore } from "../../hooks/useStudentStore";

const SECTION_LABEL = "block text-xs font-semibold mb-1.5";

function ReadOnlyField({ label, value, icon: Icon }) {
  return (
    <div>
      <label className={SECTION_LABEL} style={{ color: "var(--text-muted)" }}>{label}</label>
      <div className="flex items-center gap-2 px-4 py-2.5 rounded-lg border" style={{ background: "var(--surface-raised)", borderColor: "var(--border)" }}>
        {Icon && <Icon size={14} style={{ color: "var(--text-muted)", flexShrink: 0 }} />}
        <span className="text-sm" style={{ color: "var(--text)" }}>{value || "—"}</span>
        <Lock size={11} className="ml-auto shrink-0" style={{ color: "var(--text-muted)" }} />
      </div>
    </div>
  );
}

function EditField({ label, name, value, onChange, type = "text", placeholder }) {
  return (
    <div>
      <label className={SECTION_LABEL} style={{ color: "var(--text-muted)" }}>{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(name, e.target.value)}
        placeholder={placeholder || `Enter ${label.toLowerCase()}`}
        className="input-field text-sm"
      />
    </div>
  );
}

export default function StudentProfile() {
  const { profile, updateProfile } = useStudentStore();
  const [editing, setEditing] = useState(null); // 'personal' | 'education' | 'social'
  const [form, setForm] = useState({});
  const [skills, setSkills] = useState([...profile.skills]);
  const [newSkill, setNewSkill] = useState("");
  const [saved, setSaved] = useState("");

  const startEdit = (section) => {
    setEditing(section);
    setForm({ ...profile });
  };

  const cancelEdit = () => { setEditing(null); setForm({}); };

  const saveEdit = () => {
    updateProfile({ ...form, skills });
    setEditing(null);
    setSaved("Changes saved!");
    setTimeout(() => setSaved(""), 2500);
  };

  const handleField = (name, value) => setForm((p) => ({ ...p, [name]: value }));

  const addSkill = () => {
    const s = newSkill.trim();
    if (s && !skills.includes(s)) setSkills((p) => [...p, s]);
    setNewSkill("");
  };
  const removeSkill = (s) => setSkills((p) => p.filter((x) => x !== s));

  const p = editing === null ? profile : form;

  return (
    <div className="max-w-2xl flex flex-col gap-7">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-bold text-xl" style={{ color: "var(--text)" }}>My Profile</h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>Keep your information up to date.</p>
        </div>
        {saved && <span className="text-xs font-semibold" style={{ color: "#22C55E" }}>✓ {saved}</span>}
      </div>

      {/* Avatar + name banner */}
      <div className="card flex items-center gap-5">
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold on-primary shrink-0 font-heading"
          style={{ background: "var(--primary)" }}
        >
          {profile.name.charAt(0)}
        </div>
        <div>
          <p className="font-heading font-semibold text-lg" style={{ color: "var(--text)" }}>{profile.name}</p>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>{profile.programme}</p>
          <p className="text-xs mt-0.5" style={{ color: "var(--accent)" }}>ID: {profile.studentId}</p>
        </div>
        <button className="ml-auto btn-secondary text-xs px-3 py-2 opacity-50 cursor-not-allowed" disabled>
          <Upload size={12} /> Photo
        </button>
      </div>

      {/* ── Enrolment info (read-only) ─────────────────────────────── */}
      <div className="card flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <Lock size={14} style={{ color: "var(--text-muted)" }} />
          <p className="font-heading font-semibold text-sm" style={{ color: "var(--text)" }}>Enrolment Details</p>
          <span className="text-[10px] px-2 py-0.5 rounded ml-auto" style={{ background: "var(--surface-raised)", color: "var(--text-muted)" }}>Read-only</span>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <ReadOnlyField label="Student ID"      value={profile.studentId}  icon={User}     />
          <ReadOnlyField label="Programme"       value={profile.programme}  icon={BookOpen} />
          <ReadOnlyField label="Batch"           value={profile.batch}                      />
          <ReadOnlyField label="Enrolment Date"  value={new Date(profile.enrollDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })} />
          <ReadOnlyField label="Status"          value={profile.status}                     />
        </div>
      </div>

      {/* ── Personal Info (editable) ───────────────────────────────── */}
      <div className="card flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <p className="font-heading font-semibold text-sm" style={{ color: "var(--text)" }}>Personal Information</p>
          {editing === "personal" ? (
            <div className="flex gap-2">
              <button onClick={saveEdit} className="btn-primary text-xs px-3 py-1.5"><Check size={12} /> Save</button>
              <button onClick={cancelEdit} className="btn-secondary text-xs px-3 py-1.5"><X size={12} /> Cancel</button>
            </div>
          ) : (
            <button onClick={() => startEdit("personal")} className="btn-secondary text-xs px-3 py-1.5"><Edit2 size={12} /> Edit</button>
          )}
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          {editing === "personal" ? (
            <>
              <EditField label="Full Name"    name="name"  value={p.name}  onChange={handleField} />
              <EditField label="Phone Number" name="phone" value={p.phone} onChange={handleField} type="tel" />
            </>
          ) : (
            <>
              <ReadOnlyField label="Full Name"    value={profile.name}  icon={User} />
              <ReadOnlyField label="Phone Number" value={profile.phone} icon={Phone} />
              <ReadOnlyField label="Email Address" value={profile.email} icon={Mail} />
            </>
          )}
        </div>
      </div>

      {/* ── Education (editable) ──────────────────────────────────── */}
      <div className="card flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <p className="font-heading font-semibold text-sm" style={{ color: "var(--text)" }}>Education</p>
          {editing === "education" ? (
            <div className="flex gap-2">
              <button onClick={saveEdit} className="btn-primary text-xs px-3 py-1.5"><Check size={12} /> Save</button>
              <button onClick={cancelEdit} className="btn-secondary text-xs px-3 py-1.5"><X size={12} /> Cancel</button>
            </div>
          ) : (
            <button onClick={() => startEdit("education")} className="btn-secondary text-xs px-3 py-1.5"><Edit2 size={12} /> Edit</button>
          )}
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          {editing === "education" ? (
            <>
              <EditField label="College / University" name="college" value={p.college || ""} onChange={handleField} />
              <EditField label="Course / Degree"      name="course"  value={p.course  || ""} onChange={handleField} />
              <EditField label="Year of Study"        name="year"    value={p.year    || ""} onChange={handleField} placeholder="e.g. 3rd Year" />
              <EditField label="Board / University"   name="board"   value={p.board   || ""} onChange={handleField} />
            </>
          ) : (
            <>
              <ReadOnlyField label="College"      value={profile.college} icon={BookOpen} />
              <ReadOnlyField label="Course"       value={profile.course} />
              <ReadOnlyField label="Year"         value={profile.year}   />
              <ReadOnlyField label="Board"        value={profile.board}  />
            </>
          )}
        </div>
      </div>

      {/* ── Skills ────────────────────────────────────────────────── */}
      <div className="card flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <p className="font-heading font-semibold text-sm" style={{ color: "var(--text)" }}>Skills</p>
          {editing === "skills" ? (
            <div className="flex gap-2">
              <button onClick={saveEdit} className="btn-primary text-xs px-3 py-1.5"><Check size={12} /> Save</button>
              <button onClick={cancelEdit} className="btn-secondary text-xs px-3 py-1.5"><X size={12} /> Cancel</button>
            </div>
          ) : (
            <button onClick={() => startEdit("skills")} className="btn-secondary text-xs px-3 py-1.5"><Edit2 size={12} /> Edit</button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {skills.map((s) => (
            <span key={s} className="flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-medium" style={{ background: "var(--bg-subtle)", color: "var(--accent)" }}>
              {s}
              {editing === "skills" && (
                <button onClick={() => removeSkill(s)} className="ml-1" style={{ color: "var(--error)" }}>×</button>
              )}
            </span>
          ))}
        </div>
        {editing === "skills" && (
          <div className="flex gap-2">
            <input
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSkill(); } }}
              placeholder="Add a skill (e.g. TypeScript)"
              className="input-field text-sm flex-1"
            />
            <button onClick={addSkill} className="btn-secondary text-sm px-4"><Plus size={14} /></button>
          </div>
        )}
        {!skills.length && editing !== "skills" && <p className="text-sm" style={{ color: "var(--text-muted)" }}>No skills added yet. Click Edit to add.</p>}
      </div>

      {/* ── Social links ──────────────────────────────────────────── */}
      <div className="card flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <p className="font-heading font-semibold text-sm" style={{ color: "var(--text)" }}>Online Presence</p>
          {editing === "social" ? (
            <div className="flex gap-2">
              <button onClick={saveEdit} className="btn-primary text-xs px-3 py-1.5"><Check size={12} /> Save</button>
              <button onClick={cancelEdit} className="btn-secondary text-xs px-3 py-1.5"><X size={12} /> Cancel</button>
            </div>
          ) : (
            <button onClick={() => startEdit("social")} className="btn-secondary text-xs px-3 py-1.5"><Edit2 size={12} /> Edit</button>
          )}
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          {editing === "social" ? (
            <>
              <EditField label="Link2 URL" name="Link2" value={p.Link2 || ""} onChange={handleField} type="url" placeholder="https://Link2.com/in/your-profile" />
              <EditField label="Code2 URL"   name="Code2"   value={p.Code2   || ""} onChange={handleField} type="url" placeholder="https://Code2.com/your-username"   />
            </>
          ) : (
            <>
              {profile.Link2
                ? <div><label className={SECTION_LABEL} style={{ color: "var(--text-muted)" }}>Link2</label>
                    <a href={profile.Link2} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm" style={{ color: "var(--accent)" }}><Link2 size={14} /> View Profile</a>
                  </div>
                : <ReadOnlyField label="Link2" value="Not added" icon={Link2} />}
              {profile.Code2
                ? <div><label className={SECTION_LABEL} style={{ color: "var(--text-muted)" }}>Code2</label>
                    <a href={profile.Code2} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm" style={{ color: "var(--accent)" }}><Code2 size={14} /> View Profile</a>
                  </div>
                : <ReadOnlyField label="Code2" value="Not added" icon={Code2} />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
