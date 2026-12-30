import { useState } from "react";
import { Plus, Edit2 } from "lucide-react";
import StatusBadge from "../../components/admin/StatusBadge";
import Modal       from "../../components/admin/Modal";
import EmptyState  from "../../components/admin/EmptyState";
import { useApi, ApiError } from "../../hooks/useApi";
import api from "../../services/api";

const BLANK = { name: "", email: "", expertise: "", status: "Active" };

export default function Mentors() {
  const [editModal, setEditModal] = useState(null);
  const [form,      setForm]      = useState(BLANK);
  const [saving,    setSaving]    = useState(false);

  const { data: mentors, loading, error, refetch } = useApi("/admin/mentors");

  const handleSave = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      if (editModal?._id) {
        await api.put(`/admin/mentors/${editModal._id}`, form);
      } else {
        await api.post("/admin/mentors", form);
      }
      refetch();
      setEditModal(null);
    } catch {/* silent */}
    setSaving(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-heading font-semibold text-white text-xl">Mentors &amp; Trainers</h2>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
            {loading ? "Loading..." : `${mentors?.length ?? 0} mentor${mentors?.length !== 1 ? "s" : ""}`}
          </p>
        </div>
        <button onClick={() => { setForm(BLANK); setEditModal({}); }}
          className="btn-primary text-sm self-start sm:self-auto">
          <Plus size={15} /> Add Mentor
        </button>
      </div>

      {error && <ApiError message={error} onRetry={refetch} />}

      {!loading && !error && (!mentors || mentors.length === 0) ? (
        <EmptyState title="No mentors yet" subtitle="Add mentors to assign them to batches and students." />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(mentors || []).map((m) => (
            <div key={m._id} className="rounded-[16px] border p-5"
              style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold font-heading"
                    style={{ background: "var(--primary)" }}>
                    {m.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">{m.name}</p>
                    <p className="text-xs" style={{ color: "var(--text-muted)" }}>{m.email}</p>
                  </div>
                </div>
                <StatusBadge status={m.status} />
              </div>
              <p className="text-xs mb-3" style={{ color: "var(--text-muted)" }}>{m.expertise || "?"}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                  {(m.batchIds?.length || 0)} batch{m.batchIds?.length !== 1 ? "es" : ""}
                </span>
                <button onClick={() => { setForm({ name: m.name, email: m.email, expertise: m.expertise || "", status: m.status }); setEditModal(m); }}
                  className="p-1.5 rounded-lg transition-colors" title="Edit"
                  style={{ color: "var(--text-muted)" }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}>
                  <Edit2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editModal !== null && (
        <Modal open onClose={() => setEditModal(null)} title={editModal?._id ? "Edit Mentor" : "Add Mentor"}>
          <div className="flex flex-col gap-4">
            {[
              { label: "Name",      key: "name",      ph: "Full name" },
              { label: "Email",     key: "email",     ph: "mentor@example.com" },
              { label: "Expertise", key: "expertise", ph: "e.g. Full Stack Development" },
            ].map(({ label, key, ph }) => (
              <div key={key}>
                <label className="block text-xs font-medium text-white mb-1">{label}</label>
                <input type="text" value={form[key]}
                  onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
                  placeholder={ph} className="input-field text-sm"
                  style={{ background: "var(--surface-raised)" }} />
              </div>
            ))}
            <div className="flex gap-3 pt-2 border-t" style={{ borderColor: "var(--border)" }}>
              <button onClick={handleSave} disabled={saving} className="btn-primary text-sm flex-1">
                {saving ? "Saving..." : "Save"}
              </button>
              <button onClick={() => setEditModal(null)} className="btn-secondary text-sm">Cancel</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
