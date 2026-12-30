/**
 * ProgrammeDetails.jsx — full detail page for a programme.
 * Data comes exclusively from useProgrammeContentStore (no static fallback).
 * Sections render only if non-empty.
 * Open programmes show an inline application form; closed show a banner.
 */
import { useRef, useState, useEffect, useId } from "react";
import { useParams, Link }                     from "react-router-dom";
import {
  CheckCircle, Clock, Tag, ArrowLeft, ArrowRight, X,
  Calendar, Users, AlertCircle, Send, User, Mail,
  Phone, Building2, GraduationCap, Layers, BookOpen,
  MapPin, Briefcase, Award, ChevronDown, ChevronUp,
} from "lucide-react";
import { useProgrammeContentStore, computeStatus, getDisplayFee,
         getStipendDisplay, getNextBatch, KEY_FEATURE_LABELS,
         DEFAULT_TRACK_FEATURES } from "../../hooks/useProgrammeContentStore";
import PageHeader from "../../components/common/PageHeader";

/* ── Badge colours ─────────────────────────────────────────────── */
const PLAN_BADGE = {
  Free:         {bg:"rgba(34,197,94,0.14)",  color:"#22C55E"},
  Popular:      {bg:"var(--tint-md)",  color:"var(--accent)"},
  "Best Value": {bg:"rgba(245,158,11,0.14)", color:"#F59E0B"},
  _default:     {bg:"rgba(96,165,250,0.14)", color:"#60A5FA"},
};
const bs = b => PLAN_BADGE[b] || PLAN_BADGE._default;

function fmtDate(s){if(!s)return"TBA";return new Date(s).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"});}

/* ── Reorderable list display ───────────────────────────────────── */
function ListSection({ title, items=[] }){
  if(!items.length) return null;
  return(
    <div>
      <h2 className="font-heading font-semibold text-white text-xl mb-4">{title}</h2>
      <ul className="flex flex-col gap-2.5">
        {items.map((item,i)=>(
          <li key={i} className="flex items-start gap-3 text-sm" style={{color:"var(--text-muted)"}}>
            <CheckCircle size={14} style={{color:"var(--accent)",marginTop:2,flexShrink:0}}/>{item}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── Plan card ──────────────────────────────────────────────────── */
function PlanCard({ plan, onApply, isSelected }){
  const isFree=!plan.offerPrice||plan.offerPrice==="Free";
  const style=bs(plan.badge);
  const keyFeat=KEY_FEATURE_LABELS.map(label=>{
    const f=(plan.features||[]).find(x=>x.label===label);
    return{label,included:f?f.included:false};
  });
  return(
    <div className="relative flex flex-col rounded-[18px] border p-5 transition-all"
      style={{background:plan.recommended?"linear-gradient(135deg,var(--tint-sm),var(--tint-xs))":"var(--surface)",borderColor:isSelected?"var(--primary)":plan.recommended?"var(--border-tint)":"var(--border)",boxShadow:isSelected?"0 0 0 2px var(--tint-xl)":"none"}}>
      {plan.recommended&&<div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-[10px] font-bold text-white whitespace-nowrap" style={{background:"var(--primary)"}}>RECOMMENDED</div>}
      <span className="self-start text-[10px] font-bold px-2 py-0.5 rounded-full mb-3" style={{background:style.bg,color:style.color}}>{plan.badge}</span>
      <h3 className="font-heading font-bold text-white text-lg leading-tight mb-1">{plan.name}</h3>
      <p className="text-xs leading-relaxed mb-4" style={{color:"var(--text-muted)"}}>{plan.tagline}</p>
      <div className="mb-5">
        {plan.oldPrice&&<span className="text-xs line-through mr-2" style={{color:"var(--text-muted)"}}>{plan.oldPrice}</span>}
        <span className="font-heading font-bold text-2xl" style={{color:isFree?"#22C55E":"var(--text)"}}>{plan.offerPrice||"Free"}</span>
      </div>
      <ul className="flex flex-col gap-2 mb-6 flex-1">
        {keyFeat.map(f=>(
          <li key={f.label} className="flex items-center gap-2 text-xs" style={{color:f.included?"var(--text)":"rgba(160,160,172,0.4)"}}>
            {f.included?<CheckCircle size={12} style={{color:"var(--accent)",flexShrink:0}}/>:<X size={12} style={{flexShrink:0}}/>}
            <span className={f.included?"":"line-through"}>{f.label}</span>
          </li>
        ))}
      </ul>
      <button onClick={()=>onApply(plan)} className="w-full py-2.5 rounded-xl text-sm font-semibold transition-all"
        style={plan.recommended||isSelected?{background:"var(--primary)",color:"#fff"}:{background:"transparent",border:"1px solid var(--border)",color:"var(--text-muted)"}}
        onMouseEnter={e=>{if(!plan.recommended&&!isSelected){e.currentTarget.style.borderColor="var(--accent)";e.currentTarget.style.color="var(--accent)";}}}
        onMouseLeave={e=>{if(!plan.recommended&&!isSelected){e.currentTarget.style.borderColor="var(--border)";e.currentTarget.style.color="var(--text-muted)";}}}
      >{plan.buttonText||"Apply"}</button>
    </div>
  );
}

/* ── Compare table ──────────────────────────────────────────────── */
function CompareTable({plans}){
  const [open,setOpen]=useState(false);
  return(
    <div>
      <button onClick={()=>setOpen(p=>!p)} className="flex items-center gap-2 text-sm font-medium mt-8 mb-2 transition-colors" style={{color:"var(--accent)"}}>
        {open?<ChevronUp size={15}/>:<ChevronDown size={15}/>}
        {open?"Hide":"Compare all features"}
      </button>
      {open&&(
        <div className="rounded-[16px] border overflow-x-auto" style={{borderColor:"var(--border)"}}>
          <table className="w-full text-xs min-w-[520px]">
            <thead>
              <tr style={{background:"var(--surface)",borderBottom:"1px solid var(--border)"}}>
                <th className="text-left px-4 py-3 font-semibold text-white w-52">Feature</th>
                {plans.map(p=><th key={p.id} className="text-center px-3 py-3 font-semibold" style={{color:p.recommended?"var(--accent)":"var(--text-muted)"}}>{p.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {DEFAULT_TRACK_FEATURES.map((feat,i)=>(
                <tr key={feat} style={{borderBottom:"1px solid var(--border)",background:i%2===0?"transparent":"rgba(255,255,255,0.015)"}} className="last:border-b-0">
                  <td className="px-4 py-2.5" style={{color:"var(--text-muted)"}}>{feat}</td>
                  {plans.map(p=>{const f=(p.features||[]).find(x=>x.label===feat);return(
                    <td key={p.id} className="text-center px-3 py-2.5">
                      {f?.included?<CheckCircle size={13} className="mx-auto" style={{color:"var(--accent)"}}/>:<span style={{color:"rgba(160,160,172,0.3)"}}>-</span>}
                    </td>
                  );})}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ── Application form ───────────────────────────────────────────── */
const YEARS=["1st Year","2nd Year","3rd Year","4th Year","Passed Out","Other"];
function Field({label,error,children}){return(<div><label className="block text-xs font-medium text-white mb-1.5">{label}</label>{children}{error&&<p className="text-xs mt-1" style={{color:"var(--error)"}}>{error}</p>}</div>);}

function ApplicationForm({programme,plans,typeName,selectedPlan,applyRef,onSuccess}){
  const{addApplication}=useProgrammeContentStore();
  const fid=useId();
  const blank=()=>({fullName:"",email:"",mobile:"",college:"",course:"",year:"",city:"",plan:selectedPlan?.name||(plans[0]?.name||""),consent:false});
  const[form,setForm]=useState(blank);
  const[errors,setErrors]=useState({});
  const[submitting,setSubmitting]=useState(false);
  const[result,setResult]=useState(null);
  useEffect(()=>{if(selectedPlan)setForm(f=>({...f,plan:selectedPlan.name}));},[selectedPlan]);
  const ch=(n,v)=>{setForm(f=>({...f,[n]:v}));if(errors[n])setErrors(e=>({...e,[n]:""}));};
  const inp=err=>({background:"var(--surface-raised)",borderColor:err?"var(--error)":"var(--border)",color:"var(--text)"});
  const validate=()=>{const e={};if(!form.fullName.trim())e.fullName="Required.";if(!form.email.trim()||!/\S+@\S+\.\S+/.test(form.email))e.email="Valid email required.";if(!form.mobile.trim()||!/^[6-9]\d{9}$/.test(form.mobile.replace(/\s/g,"")))e.mobile="10-digit mobile required.";if(!form.college.trim())e.college="Required.";if(!form.course.trim())e.course="Required.";if(!form.year)e.year="Required.";if(!form.city.trim())e.city="Required.";if(plans.length&&!form.plan)e.plan="Select a plan.";if(!form.consent)e.consent="You must agree.";return e;};
  const handleSubmit=e=>{e.preventDefault();const errs=validate();if(Object.keys(errs).length){setErrors(errs);return;}setSubmitting(true);setTimeout(()=>{const r=addApplication({programmeId:programme.id,programmeName:programme.title,trainingType:typeName,plan:form.plan||"No Plan",fullName:form.fullName.trim(),email:form.email.trim().toLowerCase(),mobile:form.mobile.trim(),college:form.college.trim(),course:form.course.trim(),year:form.year,city:form.city.trim(),consent:form.consent});setSubmitting(false);setResult(r);if(r.success)onSuccess&&onSuccess();},600);};
  if(result?.success)return(<div ref={applyRef} className="rounded-[20px] border p-10 text-center" style={{background:"linear-gradient(135deg,rgba(34,197,94,0.08),var(--tint-xs))",borderColor:"rgba(34,197,94,0.3)"}}><div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4" style={{background:"rgba(34,197,94,0.15)"}}><CheckCircle size={28} style={{color:"#22C55E"}}/></div><h3 className="font-heading font-bold text-white text-xl mb-2">Application Submitted!</h3><p className="text-sm max-w-md mx-auto" style={{color:"var(--text-muted)"}}>Thank you, <strong className="text-white">{form.fullName}</strong>! We will contact you at <strong className="text-white">{form.email}</strong> within 2-3 working days.</p></div>);
  if(result?.error==="duplicate")return(<div ref={applyRef} className="rounded-[20px] border p-10 text-center" style={{background:"rgba(248,113,113,0.06)",borderColor:"rgba(248,113,113,0.3)"}}><h3 className="font-heading font-bold text-white text-xl mb-2">Already Applied</h3><p className="text-sm mb-5" style={{color:"var(--text-muted)"}}>An application already exists for this email. <Link to="/contact" style={{color:"var(--accent)"}}>Contact us</Link> if you have a question.</p><button className="btn-secondary text-xs" onClick={()=>setResult(null)}>Use a Different Email</button></div>);
  return(
    <div ref={applyRef} className="scroll-mt-24">
      <div className="rounded-[20px] border p-6 sm:p-8" style={{background:"var(--surface)",borderColor:"var(--border)"}}>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{background:"var(--tint-md)"}}><Send size={18} style={{color:"var(--accent)"}}/></div>
          <div><h2 className="font-heading font-bold text-white text-lg">Apply for {programme.title}</h2><p className="text-xs" style={{color:"var(--text-muted)"}}>All fields are required</p></div>
        </div>
        <div className="grid sm:grid-cols-3 gap-3 mb-5 p-4 rounded-xl" style={{background:"var(--tint-xs)",border:"1px solid var(--border-tint)"}}>
          <div><p className="text-[10px] uppercase tracking-wide mb-0.5" style={{color:"var(--text-muted)"}}>Type</p><p className="text-xs font-semibold" style={{color:"var(--text)"}}>{typeName}</p></div>
          <div><p className="text-[10px] uppercase tracking-wide mb-0.5" style={{color:"var(--text-muted)"}}>Programme</p><p className="text-xs font-semibold" style={{color:"var(--text)"}}>{programme.title}</p></div>
          <div><p className="text-[10px] uppercase tracking-wide mb-0.5" style={{color:"var(--text-muted)"}}>Plan</p><p className="text-xs font-semibold" style={{color:"var(--accent)"}}>{form.plan||"-"}</p></div>
        </div>
        <form onSubmit={handleSubmit} noValidate id={fid}>
          <div className="grid sm:grid-cols-2 gap-4 mb-4">
            <Field label="Full Name" error={errors.fullName}><div className="relative"><User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{color:"var(--text-muted)"}}/><input type="text" placeholder="Your full name" value={form.fullName} onChange={e=>ch("fullName",e.target.value)} className="input-field text-sm pl-9" style={inp(errors.fullName)}/></div></Field>
            <Field label="Email Address" error={errors.email}><div className="relative"><Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{color:"var(--text-muted)"}}/><input type="email" placeholder="you@example.com" value={form.email} onChange={e=>ch("email",e.target.value)} className="input-field text-sm pl-9" style={inp(errors.email)}/></div></Field>
            <Field label="Mobile Number" error={errors.mobile}><div className="relative"><Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{color:"var(--text-muted)"}}/><input type="tel" placeholder="10-digit mobile" value={form.mobile} onChange={e=>ch("mobile",e.target.value)} className="input-field text-sm pl-9" style={inp(errors.mobile)}/></div></Field>
            <Field label="City" error={errors.city}><div className="relative"><MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{color:"var(--text-muted)"}}/><input type="text" placeholder="Your city" value={form.city} onChange={e=>ch("city",e.target.value)} className="input-field text-sm pl-9" style={inp(errors.city)}/></div></Field>
            <Field label="College / University" error={errors.college}><div className="relative"><Building2 size={14} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{color:"var(--text-muted)"}}/><input type="text" placeholder="Institution name" value={form.college} onChange={e=>ch("college",e.target.value)} className="input-field text-sm pl-9" style={inp(errors.college)}/></div></Field>
            <Field label="Course / Degree" error={errors.course}><div className="relative"><GraduationCap size={14} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{color:"var(--text-muted)"}}/><input type="text" placeholder="e.g. B.Tech CSE" value={form.course} onChange={e=>ch("course",e.target.value)} className="input-field text-sm pl-9" style={inp(errors.course)}/></div></Field>
            <div><label className="block text-xs font-medium text-white mb-1.5">Academic Year</label><select value={form.year} onChange={e=>ch("year",e.target.value)} className="input-field text-sm" style={inp(errors.year)}><option value="" style={{background:"var(--surface-dropdown)"}}>Select year</option>{YEARS.map(y=><option key={y} value={y} style={{background:"var(--surface-dropdown)"}}>{y}</option>)}</select>{errors.year&&<p className="text-xs mt-1" style={{color:"var(--error)"}}>{errors.year}</p>}</div>
            {plans.length>0&&<div><label className="block text-xs font-medium text-white mb-1.5"><Layers size={12} className="inline mr-1"/>Plan</label><select value={form.plan} onChange={e=>ch("plan",e.target.value)} className="input-field text-sm" style={inp(errors.plan)}><option value="" style={{background:"var(--surface-dropdown)"}}>Select a plan</option>{plans.map(p=><option key={p.id} value={p.name} style={{background:"var(--surface-dropdown)"}}>{p.name}</option>)}</select>{errors.plan&&<p className="text-xs mt-1" style={{color:"var(--error)"}}>{errors.plan}</p>}</div>}
          </div>
          <label className="flex items-start gap-3 cursor-pointer mb-6"><input type="checkbox" checked={form.consent} onChange={e=>ch("consent",e.target.checked)} className="mt-0.5 w-4 h-4 shrink-0" style={{accentColor:"var(--primary)"}}/><span className="text-xs leading-relaxed" style={{color:"var(--text-muted)"}}>I confirm the information is accurate and consent to GrowMoreX contacting me about this application.</span></label>
          {errors.consent&&<p className="text-xs -mt-4 mb-4" style={{color:"var(--error)"}}>{errors.consent}</p>}
          {result&&!result.success&&result.error!=="duplicate"&&<p className="text-xs mb-4 p-3 rounded-xl border" style={{color:"var(--error)",background:"rgba(248,113,113,0.08)",borderColor:"rgba(248,113,113,0.3)"}}>{result.error}</p>}
          <button type="submit" className="btn-primary px-8" disabled={submitting}>{submitting?"Submitting...":"Submit Application"}{!submitting&&<ArrowRight size={15}/>}</button>
        </form>
      </div>
    </div>
  );
}

/* ── Sidebar row helper ─────────────────────────────────────────── */
function SRow({icon:Icon,label,children}){return(<span className="flex items-center gap-2 text-sm" style={{color:"var(--text-muted)"}}><Icon size={14} style={{color:"var(--accent)",flexShrink:0}}/>{label}: <strong className="text-white ml-1">{children}</strong></span>);}

/* ── Main page ──────────────────────────────────────────────────── */
export default function ProgrammeDetails(){
  const{id}=useParams();
  const{getProgramme,applications,trainingTypes}=useProgrammeContentStore();
  const programme=getProgramme(id);
  const applyRef=useRef(null);
  const[selectedPlan,setSelectedPlan]=useState(null);

  if(!programme)return(<div className="min-h-[50vh] flex flex-col items-center justify-center gap-4 px-4"><h2 className="font-heading text-xl font-semibold text-white">Programme Not Found</h2><p className="text-sm" style={{color:"var(--text-muted)"}}>The programme you are looking for does not exist.</p><Link to="/programmes" className="btn-primary">Back to Programmes</Link></div>);

  const status=computeStatus(programme,applications);
  const displayFee=getDisplayFee(programme);
  const stipendDisplay=getStipendDisplay(programme);
  const nextBatch=getNextBatch(programme.batches||[]);
  const visiblePlans=(programme.tracks||[]).filter(t=>!t.hidden).sort((a,b)=>a.order-b.order);
  const typeName=trainingTypes.find(t=>t.id===programme.typeId)?.name||"Internship";
  const structureRows=(programme.trainingStructure||[]).map(r=>({period:r.period||r.week||"",topic:r.topic||""}));

  const scrollToApply=()=>applyRef.current?.scrollIntoView({behavior:"smooth",block:"start"});
  const handlePlanApply=plan=>{setSelectedPlan(plan);scrollToApply();};

  const statusColors={Open:{bg:"rgba(34,197,94,0.14)",color:"#22C55E"},Closed:{bg:"rgba(248,113,113,0.12)",color:"var(--error)"},Draft:{bg:"rgba(160,160,172,0.12)",color:"var(--text-muted)"}};
  const sc=statusColors[status]||statusColors.Open;

  return(
    <>
      <PageHeader title={programme.title} subtitle={`${typeName} · ${programme.category} · ${programme.duration}`} breadcrumb={programme.title}/>
      <section className="section-padding" style={{background:"var(--bg)"}}>
        <div className="section-container">
          <Link to="/programmes" className="inline-flex items-center gap-1.5 text-sm mb-8 transition-colors" style={{color:"var(--accent)"}} onMouseEnter={e=>(e.currentTarget.style.color="var(--text)")} onMouseLeave={e=>(e.currentTarget.style.color="var(--accent)")}>
            <ArrowLeft size={14}/> Back to Programmes
          </Link>

          {/* Status banner for closed programmes */}
          {status==="Closed"&&(
            <div className="flex items-center gap-3 p-4 rounded-xl border mb-8" style={{background:"rgba(248,113,113,0.08)",borderColor:"rgba(248,113,113,0.3)"}}>
              <AlertCircle size={18} style={{color:"var(--error)",flexShrink:0}}/>
              <p className="text-sm" style={{color:"var(--error)"}}>This programme is currently <strong>closed</strong> and not accepting new applications.</p>
            </div>
          )}

          <div className="grid lg:grid-cols-3 gap-10 mb-14">
            {/* Main content */}
            <div className="lg:col-span-2 flex flex-col gap-10">
              {programme.overview&&<div><h2 className="font-heading font-semibold text-white text-xl mb-3">Programme Overview</h2><p className="text-sm leading-relaxed" style={{color:"var(--text-muted)"}}>{programme.overview}</p></div>}
              <ListSection title="What You'll Do"       items={programme.responsibilities||[]}/>
              <ListSection title="Learning Objectives"  items={programme.learningObjectives||[]}/>
              {structureRows.length>0&&<div><h2 className="font-heading font-semibold text-white text-xl mb-4">Training Structure</h2><div className="rounded-[16px] border overflow-hidden" style={{borderColor:"var(--border)"}}><table className="w-full text-sm"><thead><tr style={{background:"var(--surface)",borderBottom:"1px solid var(--border)"}}><th className="text-left px-4 py-3 font-medium w-32" style={{color:"var(--text-muted)"}}>Period</th><th className="text-left px-4 py-3 font-medium" style={{color:"var(--text-muted)"}}>Topic</th></tr></thead><tbody>{structureRows.map(({period,topic},i)=><tr key={i} style={{borderBottom:"1px solid var(--border)"}} className="last:border-b-0"><td className="px-4 py-3 whitespace-nowrap" style={{color:"var(--text-muted)"}}>{period}</td><td className="px-4 py-3 text-white">{topic}</td></tr>)}</tbody></table></div></div>}
              {programme.projectInfo&&<div><h2 className="font-heading font-semibold text-white text-xl mb-3">Project Work</h2><p className="text-sm leading-relaxed" style={{color:"var(--text-muted)"}}>{programme.projectInfo}</p></div>}
              {programme.certificateCriteria&&<div><h2 className="font-heading font-semibold text-white text-xl mb-3">Certificate Criteria</h2><p className="text-sm leading-relaxed" style={{color:"var(--text-muted)"}}>{programme.certificateCriteria}</p></div>}
              <ListSection title="Who Can Apply"    items={programme.eligibilityCriteria||[]}/>
              <ListSection title="Benefits"         items={programme.benefits||[]}/>
              <ListSection title="Terms & Conditions" items={programme.terms||[]}/>
              {(programme.selectionSteps||[]).length>0&&<div><h2 className="font-heading font-semibold text-white text-xl mb-4">Selection Process</h2><div className="flex flex-col gap-3">{(programme.selectionSteps||[]).map((step,i)=><div key={i} className="flex items-center gap-3"><div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0" style={{background:"var(--tint-md)",color:"var(--accent)"}}>{i+1}</div><p className="text-sm" style={{color:"var(--text-muted)"}}>{step}</p></div>)}</div></div>}
            </div>

            {/* Sidebar */}
            <aside className="flex flex-col gap-5">
              {/* Programme Details */}
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-heading font-semibold text-white text-sm">Programme Details</h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{background:sc.bg,color:sc.color}}>{status}</span>
                </div>
                <div className="flex flex-col gap-3">
                  <SRow icon={Clock}  label="Duration">{programme.duration}</SRow>
                  <SRow icon={Tag}    label="Fee">{displayFee}</SRow>
                  {stipendDisplay&&<SRow icon={Briefcase} label="Stipend">{stipendDisplay}</SRow>}
                  {!stipendDisplay&&programme.stipend?.type==="unpaid"&&<SRow icon={Briefcase} label="Stipend">Unpaid</SRow>}
                  <SRow icon={Layers} label="Mode">{programme.mode||"Online"}</SRow>
                  {programme.location&&<SRow icon={MapPin} label="Location">{programme.location}</SRow>}
                  {programme.organisation&&<SRow icon={Users} label="Organisation">{programme.organisation}</SRow>}
                  {(programme.eligibilityCriteria?.length>0||programme.eligibility)&&<div className="pt-3 border-t" style={{borderColor:"var(--border)"}}><p className="text-xs mb-1 font-medium" style={{color:"var(--text-muted)"}}>Eligibility</p><p className="text-white text-sm">{(programme.eligibilityCriteria||[]).join(" · ")||programme.eligibility}</p></div>}
                  {programme.seats>0&&<div className="pt-3 border-t" style={{borderColor:"var(--border)"}}><p className="text-xs mb-1 font-medium" style={{color:"var(--text-muted)"}}>Seats</p><p className="text-white text-sm">{programme.seats} total</p></div>}
                </div>
              </div>

              {/* Batch info */}
              {nextBatch&&(<div className="card"><h3 className="font-heading font-semibold text-white text-sm mb-3">Next Batch</h3><div className="flex flex-col gap-2 text-xs"><SRow icon={Calendar} label="Starts">{fmtDate(nextBatch.startDate)}</SRow><SRow icon={AlertCircle} label="Apply by">{fmtDate(nextBatch.lastDateToApply)}</SRow><SRow icon={Users} label="Seats">{nextBatch.seats} available</SRow>{nextBatch.label&&<p className="mt-1 px-2 py-0.5 self-start rounded text-[10px] font-semibold" style={{background:"var(--tint-sm)",color:"var(--accent)"}}>{nextBatch.label}</p>}</div></div>)}

              {/* Skills */}
              {(programme.skillsRequired||programme.skills||[]).length>0&&(<div className="card"><h3 className="font-heading font-semibold text-white text-sm mb-3">Skills Covered</h3><div className="flex flex-wrap gap-2">{(programme.skillsRequired||programme.skills||[]).map(s=><span key={s} className="px-2.5 py-1 rounded text-xs" style={{background:"var(--tint-sm)",color:"var(--accent)"}}>{s}</span>)}</div></div>)}

              {/* Apply CTA */}
              {status==="Open"&&(<div className="rounded-[16px] p-6" style={{background:"var(--primary)"}}><h3 className="font-heading font-semibold text-white text-sm mb-2">{programme.applyBox?.title||"Ready to apply?"}</h3><p className="text-xs leading-relaxed mb-4" style={{color:"rgba(255,255,255,0.7)"}}>{programme.applyBox?.text||"Apply for this programme today."}</p><button onClick={scrollToApply} className="inline-flex items-center justify-center gap-1.5 w-full px-4 py-2.5 bg-white text-sm font-medium rounded-lg transition-colors hover:bg-blue-50" style={{color:"var(--primary)"}}>{programme.applyBox?.buttonText||"Apply Now"} <ArrowRight size={14}/></button></div>)}
              {status==="Closed"&&(<div className="rounded-[16px] p-5 border" style={{borderColor:"var(--border)"}}><p className="text-sm font-semibold text-white mb-1">Applications Closed</p><p className="text-xs" style={{color:"var(--text-muted)"}}>This programme is not currently accepting applications.</p></div>)}
            </aside>
          </div>

          {/* Plans section */}
          {visiblePlans.length>0&&(<div className="mb-14"><div className="mb-6"><h2 className="font-heading font-bold text-white text-2xl mb-2">Choose Your Plan</h2><p className="text-sm" style={{color:"var(--text-muted)"}}>Each plan builds on the previous. Click to pre-select in the form below.</p></div><div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">{visiblePlans.map(plan=><PlanCard key={plan.id} plan={plan} isSelected={selectedPlan?.id===plan.id} onApply={handlePlanApply}/>)}</div><CompareTable plans={visiblePlans}/></div>)}

          {/* Application form or closed message */}
          {status==="Open"
            ?<ApplicationForm programme={programme} plans={visiblePlans} typeName={typeName} selectedPlan={selectedPlan} applyRef={applyRef} onSuccess={()=>setSelectedPlan(null)}/>
            :<div ref={applyRef} id="apply" className="rounded-[20px] border p-10 text-center" style={{background:"rgba(248,113,113,0.06)",borderColor:"rgba(248,113,113,0.25)"}}><AlertCircle size={28} className="mx-auto mb-3" style={{color:"var(--error)"}}/><h3 className="font-heading font-bold text-white text-xl mb-2">Applications Closed</h3><p className="text-sm max-w-md mx-auto mb-5" style={{color:"var(--text-muted)"}}>This programme is not accepting applications at this time. Check back later or explore other programmes.</p><Link to="/programmes" className="btn-primary">View Open Programmes</Link></div>
          }
        </div>
      </section>
    </>
  );
}
