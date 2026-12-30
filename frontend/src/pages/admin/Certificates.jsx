import { useState } from "react";
import { CheckCircle, XCircle } from "lucide-react";
import StatusBadge      from "../../components/admin/StatusBadge";
import ConfirmationDialog from "../../components/admin/ConfirmationDialog";
import EmptyState       from "../../components/admin/EmptyState";
import { useApi, ApiError, LoadingRows } from "../../hooks/useApi";
import api from "../../services/api";

export default function Certificates() {
  const [confirm, setConfirm] = useState(null);
  const { data: certs, loading, error, refetch } = useApi("/admin/certificates");

  const handleAction = async () => {
    if (!confirm) return;
    try {
      if (confirm.action === "approve") {
        await api.patch(`/admin/certificates/${confirm.cert._id}/approve`);
      }
      refetch();
    } catch {/* silent */}
    setConfirm(null);
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="font-heading font-semibold text-white text-xl">Certificate Management</h2>
        <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
          {loading ? "Loading..." : `${certs?.length ?? 0} certificate${certs?.length !== 1 ? "s" : ""}`}
        </p>
      </div>

      {error && <ApiError message={error} onRetry={refetch} />}

      <div className="rounded-[16px] border overflow-hidden"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        {!loading && !error && (!certs || certs.length === 0) ? (
          <EmptyState title="No certificates yet" subtitle="Certificates issued to students will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)", background: "rgba(255,255,255,0.02)" }}>
                  {["Cert ID","Student","Programme","Completion","Issue Date","Approval","Actions"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold font-heading"
                      style={{ color: "var(--text-muted)" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? <LoadingRows cols={7} rows={5} /> : certs?.map((c) => (
                  <tr key={c._id} style={{ borderBottom: "1px solid var(--border)" }} className="last:border-b-0">
                    <td className="px-4 py-3 text-xs font-mono" style={{ color: "var(--accent)" }}>{c.certId}</td>
                    <td className="px-4 py-3 text-xs text-white font-medium">
                      {c.studentId?.name || "?"}
                      <span className="block text-[10px]" style={{ color: "var(--text-muted)" }}>
                        {c.studentId?.studentId}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: "var(--text-muted)" }}>
                      {c.programmeId?.title || "?"}
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={c.completionStatus} /></td>
                    <td className="px-4 py-3 text-xs" style={{ color: "var(--text-muted)" }}>
                      {c.issuedOn ? new Date(c.issuedOn).toLocaleDateString("en-IN") : "?"}
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={c.approvalStatus} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {c.approvalStatus === "Pending" && c.completionStatus === "Completed" && (
                          <button
                            onClick={() => setConfirm({ cert: c, action: "approve" })}
                            className="p-1.5 rounded-lg transition-colors" title="Approve"
                            style={{ color: "var(--text-muted)" }}
                            onMouseEnter={(e) => (e.currentTarget.style.color = "#22C55E")}
                            onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}>
                            <CheckCircle size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmationDialog
        open={!!confirm}
        title="Approve Certificate?"
        description={`Approve certificate ${confirm?.cert?.certId} for ${confirm?.cert?.studentId?.name}?`}
        confirmLabel="Approve"
        onConfirm={handleAction}
        onClose={() => setConfirm(null)}
      />
    </div>
  );
}
