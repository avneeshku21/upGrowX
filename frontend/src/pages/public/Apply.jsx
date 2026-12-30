/**
 * Apply.jsx — Application form for internship / summer training programmes.
 * Route: /internships/:id/apply
 * Saves to localStorage via useProgrammesStore.
 */

import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle, AlertCircle } from "lucide-react";
import { useProgrammesStore, isDeadlinePassed } from "../../hooks/useProgrammesStore";

const YEAR_OPTIONS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "Final Year", "Recent Graduate", "Other"];

function Field({ label, name, form, setForm, type = "text", textarea, rows = 3, required, options }) {
  const val = form[name] || "";
  const set = (v) => setForm((p) => ({ ...p, [name]: v }));

  return (
    <div>
      <label className="block text-sm font-medium text-white mb-1.5">
        {label} {required && <span style={{ color: "var(--error)" }}>*</span>}
      </label>
      {options ? (
        <select value={val} onChange={(e) => set(e.target.value)} className="input-field text-sm">
          <option value="">Select…</option>
          {options.map((o) => <option key={o} value={o} style={{ background: "var(--surface-dropdown)" }}>{o}</option>)}
        </select>
      ) : textarea ? (
        <textarea rows={rows} value={val} onChange={(e) => set(e.target.value)} className="input-field text-sm resize-none" />
      ) : (
        <input type={type} value={val} onChange={(e) => set(e.target.value)} className="input-field text-sm" />
      )}
    </div>
  );
}

export default function Apply() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { programmes, addApplication, hasApplied } = useProgrammesStore();

  const prog = programmes.find((p) => p.id === id);
  const [form, setForm] = useState({
    studentName: "", studentEmail: "", studentPhone: "",
    college: "", course: "", year: "", coverLetter: "",
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  if (!prog) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4 px-4">
        <h2 className="font-heading text-xl font-semibold text-white">Programme Not Found</h2>
        <Link to="/internships" className="btn-primary">Browse Programmes</Link>
      </div>
    );
  }

  const isClosed = prog.status === "Closed" || isDeadlinePassed(prog.applicationDeadline);

  if (isClosed) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4 px-4 text-center">
        <AlertCircle size={40} style={{ color: "var(--error)" }} />
        <h2 className="font-heading text-xl font-semibold text-white">Applications Closed</h2>
        <p className="text-sm max-w-sm" style={{ color: "var(--text-muted)" }}>
          This programme is no longer accepting applications.
        </p>
        <Link to={`/internships/${id}`} className="btn-secondary">View Programme</Link>
      </div>
    );
  }

  const validate = () => {
    const e = {};
    if (!form.studentName.trim())  e.studentName  = "Full name is required.";
    if (!form.studentEmail.trim()) e.studentEmail = "Email address is required.";
    else if (!/\S+@\S+\.\S+/.test(form.studentEmail)) e.studentEmail = "Enter a valid email address.";
    if (!form.college.trim())      e.college      = "College / university name is required.";
    if (!form.course.trim())       e.course       = "Course name is required.";
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    // Duplicate check by email
    if (hasApplied(prog.id, form.studentEmail.trim())) {
      setErrors({ studentEmail: "You have already applied for this programme with this email address." });
      return;
    }

    addApplication({
      programmeId:  prog.id,
      studentName:  form.studentName.trim(),
      studentEmail: form.studentEmail.trim(),
      studentPhone: form.studentPhone.trim(),
      college:      form.college.trim(),
      course:       form.course.trim(),
      year:         form.year,
      coverLetter:  form.coverLetter.trim(),
      currentStep:  "Apply",
      stepUpdatedAt: new Date().toISOString(),
      stepUpdatedBy: "applicant",
    });

    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="flex justify-center mb-5">
            <span className="flex items-center justify-center w-16 h-16 rounded-full"
              style={{ background: "rgba(34,197,94,0.15)" }}>
              <CheckCircle size={36} style={{ color: "#22C55E" }} />
            </span>
          </div>
          <h2 className="font-heading font-bold text-2xl text-white mb-3">Application Submitted!</h2>
          <p className="text-sm leading-relaxed mb-6" style={{ color: "var(--text-muted)" }}>
            Your application for <strong className="text-white">{prog.title}</strong> has been received.
            The team at {prog.organisation} will review your application and reach out to you.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to={`/internships/${id}`} className="btn-secondary">View Programme</Link>
            <Link to="/internships" className="btn-primary">Browse More Programmes <ArrowLeft size={14} className="rotate-180" /></Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Header */}
      <section className="border-b" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <div className="section-container py-6">
          <Link to={`/internships/${id}`}
            className="inline-flex items-center gap-1.5 text-sm mb-4 transition-colors"
            style={{ color: "var(--accent)" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "var(--accent)")}>
            <ArrowLeft size={14} /> Back to Programme
          </Link>
          <h1 className="font-heading font-bold text-2xl text-white">Apply: {prog.title}</h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>{prog.organisation}</p>
        </div>
      </section>

      {/* Form */}
      <section className="section-padding" style={{ background: "var(--bg)" }}>
        <div className="section-container max-w-2xl">
          <div className="card">
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <Field label="Full Name" name="studentName" form={form} setForm={setForm} required />
                  {errors.studentName && <p className="text-xs mt-1" style={{ color: "var(--error)" }}>{errors.studentName}</p>}
                </div>
                <div>
                  <Field label="Email Address" name="studentEmail" form={form} setForm={setForm} type="email" required />
                  {errors.studentEmail && <p className="text-xs mt-1" style={{ color: "var(--error)" }}>{errors.studentEmail}</p>}
                </div>
                <div>
                  <Field label="Phone Number" name="studentPhone" form={form} setForm={setForm} type="tel" />
                </div>
                <div>
                  <Field label="Current Year / Status" name="year" form={form} setForm={setForm} options={YEAR_OPTIONS} />
                </div>
                <div className="sm:col-span-2">
                  <Field label="College / University" name="college" form={form} setForm={setForm} required />
                  {errors.college && <p className="text-xs mt-1" style={{ color: "var(--error)" }}>{errors.college}</p>}
                </div>
                <div className="sm:col-span-2">
                  <Field label="Course / Programme" name="course" form={form} setForm={setForm} required />
                  {errors.course && <p className="text-xs mt-1" style={{ color: "var(--error)" }}>{errors.course}</p>}
                </div>
                <div className="sm:col-span-2">
                  <Field label="Why do you want to apply? (optional)" name="coverLetter" form={form} setForm={setForm} textarea rows={4} />
                </div>
              </div>

              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                By submitting this form, you confirm that the information provided is accurate. The programme team will contact you regarding next steps.
              </p>

              <div className="flex gap-3 justify-end">
                <Link to={`/internships/${id}`} className="btn-secondary text-sm">Cancel</Link>
                <button type="submit" className="btn-primary text-sm">Submit Application</button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
