/**
 * Batches.jsx — Training & Batches admin page.
 * Uses useProgrammeStore (unified).
 * Features: tabs by type, status filter, search, batch count, applicants.
 * "+ Add Programme" wizard: select type → programme details → batch details → preview → save/publish.
 * Existing programme: add new batch without re-entering details.
 */
import { useState, useMemo, useCallback } from "react";
import { Plus, Edit2, Trash2, ChevronDown, Search, Eye, EyeOff, ArrowRight,
         Calendar, Users, Clock, Tag, X, Check, AlertTriangle, ArrowLeft,
         Copy, Archive } from "lucide-react";
import Modal              from "../../components/admin/Modal";
import ConfirmationDialog from "../../components/admin/ConfirmationDialog";
import StatusBadge        from "../../components/admin/StatusBadge";
import Pagination         from "../../components/admin/Pagination";
import { useProgrammeStore, computeBatchStatus } from "../../hooks/useProgrammeStore";

const PAGE_SIZE=10;
const STATUS_OPTS=["All","Draft","Upcoming","Open","Closed","Completed"];
const MODES=["Online","Offline","Hybrid"];
const CATS=["Software Development","Data Science","Digital Marketing","Design","Business","Cloud Computing","Other"];

/* ── Status badge ─────────────────────────────────────────────────── */
const SC={
  Draft:     {bg:"rgba(160,160,172,0.12)",color:"var(--text-muted)"},
  Upcoming:  {bg:"rgba(96,165,250,0.12)", color:"#60A5FA"},
  Open:      {bg:"rgba(34,197,94,0.12)",  color:"#22C55E"},
  Closed:    {bg:"rgba(248,113,113,0.12)",color:"var(--error)"},
  Completed: {bg:"rgba(245,158,11,0.12)", color:"#F59E0B"},
};
function SBadge({status}){const s=SC[status]||SC.Draft;return<span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold" style={{background:s.bg,color:s.color}}>{status}</span>;}

/* ── Small form helpers ───────────────────────────────────────────── */
function LI({label,value,onChange,placeholder,type="text",required}){
  return(<div><label className="block text-xs font-medium text-white mb-1">{label}{required&&<span style={{color:"var(--error)"}}> *</span>}</label><input type={type} value={value||""} onChange={e=>onChange(e.target.value)} placeholder={placeholder} className="input-field text-sm" style={{background:"var(--surface-raised)"}}/></div>);
}
function LTA({label,value,onChange,rows=3,placeholder}){
  return(<div><label className="block text-xs font-medium text-white mb-1">{label}</label><textarea value={value||""} onChange={e=>onChange(e.target.value)} rows={rows} placeholder={placeholder} className="input-field text-sm resize-y" style={{background:"var(--surface-raised)"}}/></div>);
}
function RadioRow({label,options,value,onChange}){
  return(<div><label className="block text-xs font-medium text-white mb-2">{label}</label><div className="flex flex-wrap gap-2">{options.map(o=><button key={o} type="button" onClick={()=>onChange(o)} className="px-3 py-1.5 text-xs rounded-lg border transition-all" style={value===o?{background:"var(--primary)",borderColor:"var(--primary)",color:"#fff"}:{background:"transparent",borderColor:"var(--border)",color:"var(--text-muted)"}}>{o}</button>)}</div></div>);
}
function ListArea({label,value,onChange,placeholder}){
  return(<div><label className="block text-xs font-medium text-white mb-1">{label} <span className="font-normal" style={{color:"var(--text-muted)"}}>(one per line)</span></label><textarea value={value||""} onChange={e=>onChange(e.target.value)} rows={4} placeholder={placeholder} className="input-field text-sm resize-y" style={{background:"var(--surface-raised)"}}/></div>);
}
function toList(s){return(s||"").split("\n").map(l=>l.trim()).filter(Boolean);}
function fromList(a){return Array.isArray(a)?a.join("\n"):a||"";}

/* ── Blank structures ─────────────────────────────────────────────── */
function blankProg(typeId){return{typeId:typeId||"internship",title:"",organisation:"GrowMoreX",orgLogo:"",description:"",mode:"Online",location:"",department:"",duration:"",responsibilities:"",eligibility:"",skills:"",benefits:"",terms:"",selectionSteps:"Apply\nUnder Review\nSelected",contactEmail:"",contactPhone:"",published:false};}
function blankBatch(programmeId){return{programmeId,name:"",startDate:"",endDate:"",applicationDeadline:"",seats:"",feeType:"free",feeAmount:"",stipendType:"unpaid",stipendAmount:"",stipendPeriod:"monthly",mode:"Online",location:"",published:false};}

/* ═══════════════════════════════════════
   ADD WIZARD
   ═══════════════════════════════════════ */
function AddWizard({types,programmes,onClose,addProgramme,addBatch,publishBatch}){
  const[step,setStep]=useState(0); // 0=type, 1=prog, 2=batch, 3=preview
  const[selType,setSelType]=useState(types[0]?.id||"internship");
  const[useExisting,setUseExisting]=useState(false);
  const[selProgId,setSelProgId]=useState(null);
  const[progForm,setProgForm]=useState(null);
  const[batchForm,setBatchForm]=useState(null);
  const[saving,setSaving]=useState(false);
  const[done,setDone]=useState(false);

  const cp=(k)=>v=>setProgForm(p=>({...p,[k]:v}));
  const cb=(k)=>v=>setBatchForm(p=>({...p,[k]:v}));

  const progOfType=programmes.filter(p=>p.typeId===selType);
  const selProg=programmes.find(p=>p.id===selProgId);

  const goType=()=>{
    setProgForm(blankProg(selType));
    setBatchForm(blankBatch(null));
    setStep(1);
  };
  const goBatch=()=>{
    if(useExisting){setBatchForm(blankBatch(selProgId));setStep(2);}
    else setStep(2);
  };
  const goPreview=()=>setStep(3);
  const goBack=()=>setStep(s=>Math.max(0,s-1));

  const handleSave=async(publish=false)=>{
    setSaving(true);
    let pid=selProgId;
    if(!useExisting){
      const pdata={...progForm,typeId:selType,responsibilities:toList(progForm.responsibilities),eligibility:toList(progForm.eligibility),skills:toList(progForm.skills),benefits:toList(progForm.benefits),terms:toList(progForm.terms),selectionSteps:toList(progForm.selectionSteps)};
      pid=addProgramme(pdata);
    }
    const bdata={...batchForm,programmeId:pid,seats:parseInt(batchForm.seats)||0,fee:batchForm.feeType==="paid"?{type:"paid",amount:batchForm.feeAmount}:{type:"free"},stipend:batchForm.stipendType==="paid"?{type:"paid",amount:batchForm.stipendAmount,period:batchForm.stipendPeriod}:{type:"unpaid"},published:publish};
    delete bdata.feeType;delete bdata.feeAmount;delete bdata.stipendType;delete bdata.stipendAmount;delete bdata.stipendPeriod;
    const bid=addBatch(bdata);
    if(publish && bid)publishBatch(bid);
    setSaving(false);setDone(true);
  };

  if(done) return(
    <div className="text-center py-8">
      <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4" style={{background:"rgba(34,197,94,0.14)"}}><Check size={28} style={{color:"#22C55E"}}/></div>
      <h3 className="font-heading font-bold text-white text-lg mb-2">Programme & Batch Created!</h3>
      <p className="text-sm mb-6" style={{color:"var(--text-muted)"}}>The batch is now visible in the admin list.</p>
      <button onClick={onClose} className="btn-primary">Close</button>
    </div>
  );

  return(<div className="flex flex-col gap-5 max-h-[72vh] overflow-y-auto pr-1">
    {/* Step indicator */}
    <div className="flex items-center gap-2 text-xs" style={{color:"var(--text-muted)"}}>
      {["Select Type","Programme","Batch Details","Preview"].map((s,i)=>(
        <span key={i} className="flex items-center gap-1.5">
          <span className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold" style={i===step?{background:"var(--primary)",color:"#fff"}:i<step?{background:"rgba(34,197,94,0.2)",color:"#22C55E"}:{background:"var(--surface-raised)",color:"var(--text-muted)"}}>{i<step?<Check size={10}/>:i+1}</span>
          <span style={i===step?{color:"var(--text)"}:{}}>{s}</span>
          {i<3&&<ArrowRight size={10}/>}
        </span>
      ))}
    </div>

    {/* Step 0: Type */}
    {step===0&&(<div className="flex flex-col gap-4">
      <h3 className="font-heading font-semibold text-white">Select Training Type</h3>
      <div className="grid sm:grid-cols-2 gap-3">
        {types.filter(t=>!t.hidden).map(t=>(
          <button key={t.id} onClick={()=>setSelType(t.id)} className="p-4 rounded-xl border text-left transition-all" style={selType===t.id?{background:"var(--tint-sm)",borderColor:"var(--primary)",color:"var(--accent)"}:{background:"var(--surface)",borderColor:"var(--border)",color:"var(--text-muted)"}}>
            <p className="font-semibold text-sm" style={{color:selType===t.id?"white":"var(--text)"}}>{t.name}</p>
            <p className="text-xs mt-0.5">{programmes.filter(p=>p.typeId===t.id).length} programmes</p>
          </button>
        ))}
      </div>
      {progOfType.length>0&&(<div>
        <div className="flex gap-3 mb-3">
          <button onClick={()=>setUseExisting(false)} className="text-xs px-3 py-1.5 rounded-lg border transition-all" style={!useExisting?{background:"var(--primary)",borderColor:"var(--primary)",color:"#fff"}:{borderColor:"var(--border)",color:"var(--text-muted)"}}>Create New Programme</button>
          <button onClick={()=>setUseExisting(true)}  className="text-xs px-3 py-1.5 rounded-lg border transition-all" style={useExisting?{background:"var(--primary)",borderColor:"var(--primary)",color:"#fff"}:{borderColor:"var(--border)",color:"var(--text-muted)"}}>Add Batch to Existing</button>
        </div>
        {useExisting&&<select value={selProgId||""} onChange={e=>setSelProgId(e.target.value)} className="input-field text-sm" style={{background:"var(--surface)"}}><option value="">Select programme...</option>{progOfType.map(p=><option key={p.id} value={p.id} style={{background:"var(--surface-dropdown)"}}>{p.title}</option>)}</select>}
      </div>)}
      <button onClick={goType} disabled={useExisting&&!selProgId} className="btn-primary self-start">Next: Programme Details <ArrowRight size={14}/></button>
    </div>)}

    {/* Step 1: Programme */}
    {step===1&&(<div className="flex flex-col gap-4">
      <h3 className="font-heading font-semibold text-white">{useExisting?"Confirm Programme":"Programme Details"}</h3>
      {useExisting&&selProg?(<div className="p-4 rounded-xl border" style={{background:"var(--surface)",borderColor:"var(--border)"}}><p className="text-sm font-semibold text-white">{selProg.title}</p><p className="text-xs mt-0.5" style={{color:"var(--text-muted)"}}>{selProg.organisation} · {types.find(t=>t.id===selProg.typeId)?.name}</p></div>)
      :(<>
        <div className="grid sm:grid-cols-2 gap-4">
          <LI label="Programme Title" value={progForm?.title} onChange={cp("title")} placeholder="e.g. Full Stack Web Development" required/>
          <LI label="Organisation" value={progForm?.organisation} onChange={cp("organisation")} placeholder="e.g. GrowMoreX"/>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className="block text-xs font-medium text-white mb-1">Field / Category</label><select value={progForm?.department||"Software Development"} onChange={e=>cp("department")(e.target.value)} className="input-field text-sm" style={{background:"var(--surface)"}}>{CATS.map(c=><option key={c} value={c} style={{background:"var(--surface-dropdown)"}}>{c}</option>)}</select></div>
          <LI label="Duration" value={progForm?.duration} onChange={cp("duration")} placeholder="e.g. 3 Months or 6 Weeks"/>
        </div>
        <LTA label="Programme Description / Overview" value={progForm?.description} onChange={cp("description")} rows={3} placeholder="Describe the programme..."/>
        <div className="grid sm:grid-cols-2 gap-4">
          <ListArea label="What You'll Do (Responsibilities)" value={progForm?.responsibilities} onChange={cp("responsibilities")} placeholder="Learn HTML and CSS..."/>
          <ListArea label="Who Can Apply (Eligibility)" value={progForm?.eligibility} onChange={cp("eligibility")} placeholder="B.Tech / BCA students..."/>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <ListArea label="Skills Covered" value={progForm?.skills} onChange={cp("skills")} placeholder="JavaScript\nReact.js\nNode.js"/>
          <ListArea label="Benefits" value={progForm?.benefits} onChange={cp("benefits")} placeholder="Certificate\nMentor guidance..."/>
        </div>
        <ListArea label="Terms & Conditions" value={progForm?.terms} onChange={cp("terms")} placeholder="80% attendance required..."/>
      </>)}
      <div className="flex gap-3"><button onClick={goBack} className="btn-secondary text-sm"><ArrowLeft size={14}/>Back</button><button onClick={goBatch} disabled={!useExisting&&!progForm?.title?.trim()} className="btn-primary text-sm">Next: Batch Details <ArrowRight size={14}/></button></div>
    </div>)}

    {/* Step 2: Batch */}
    {step===2&&(<div className="flex flex-col gap-4">
      <h3 className="font-heading font-semibold text-white">Batch Details</h3>
      <div className="grid sm:grid-cols-2 gap-4">
        <LI label="Batch Name" value={batchForm?.name} onChange={cb("name")} placeholder="e.g. Batch 7 / Summer 2025" required/>
        <LI label="Application Deadline (IST end-of-day, leave blank = always open)" value={batchForm?.applicationDeadline} onChange={cb("applicationDeadline")} type="date"/>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <LI label="Start Date" value={batchForm?.startDate} onChange={cb("startDate")} type="date"/>
        <LI label="End Date" value={batchForm?.endDate} onChange={cb("endDate")} type="date"/>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <LI label="Total Seats (0 = unlimited)" value={batchForm?.seats} onChange={cb("seats")} placeholder="30"/>
        <div><label className="block text-xs font-medium text-white mb-1">Mode</label><select value={batchForm?.mode||"Online"} onChange={e=>cb("mode")(e.target.value)} className="input-field text-sm" style={{background:"var(--surface)"}}>{MODES.map(m=><option key={m} value={m} style={{background:"var(--surface-dropdown)"}}>{m}</option>)}</select></div>
      </div>
      {(batchForm?.mode==="Offline"||batchForm?.mode==="Hybrid")&&<LI label="Location" value={batchForm?.location} onChange={cb("location")} placeholder="City, State"/>}
      {/* Fee */}
      <div>
        <label className="block text-xs font-medium text-white mb-2">Programme Fee</label>
        <div className="flex gap-3 mb-2">{["free","paid"].map(t=><button key={t} type="button" onClick={()=>cb("feeType")(t)} className="px-3 py-1.5 text-xs rounded-lg border transition-all" style={batchForm?.feeType===t?{background:"var(--primary)",borderColor:"var(--primary)",color:"#fff"}:{borderColor:"var(--border)",color:"var(--text-muted)"}}>{t==="free"?"Free":"Paid"}</button>)}</div>
        {batchForm?.feeType==="paid"&&<LI label="Amount (numbers only, e.g. 8000)" value={batchForm?.feeAmount} onChange={cb("feeAmount")} placeholder="8000"/>}
      </div>
      {/* Stipend */}
      <div>
        <label className="block text-xs font-medium text-white mb-2">Stipend</label>
        <div className="flex gap-3 mb-2">{["unpaid","paid"].map(t=><button key={t} type="button" onClick={()=>cb("stipendType")(t)} className="px-3 py-1.5 text-xs rounded-lg border transition-all" style={batchForm?.stipendType===t?{background:"var(--primary)",borderColor:"var(--primary)",color:"#fff"}:{borderColor:"var(--border)",color:"var(--text-muted)"}}>{t==="unpaid"?"Unpaid":"Paid"}</button>)}</div>
        {batchForm?.stipendType==="paid"&&<div className="grid sm:grid-cols-2 gap-3"><LI label="Amount" value={batchForm?.stipendAmount} onChange={cb("stipendAmount")} placeholder="5000"/><div><label className="block text-xs font-medium text-white mb-1">Period</label><select value={batchForm?.stipendPeriod||"monthly"} onChange={e=>cb("stipendPeriod")(e.target.value)} className="input-field text-sm" style={{background:"var(--surface)"}}><option value="monthly">Monthly</option><option value="once">One-time</option></select></div></div>}
      </div>
      <div className="flex gap-3"><button onClick={goBack} className="btn-secondary text-sm"><ArrowLeft size={14}/>Back</button><button onClick={goPreview} disabled={!batchForm?.name?.trim()} className="btn-primary text-sm">Preview <ArrowRight size={14}/></button></div>
    </div>)}

    {/* Step 3: Preview */}
    {step===3&&(<div className="flex flex-col gap-5">
      <h3 className="font-heading font-semibold text-white">Preview</h3>
      <div className="p-5 rounded-xl border" style={{background:"var(--surface)",borderColor:"var(--border)"}}>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded mb-1 inline-block" style={{background:"var(--tint-md)",color:"var(--accent)"}}>{types.find(t=>t.id===selType)?.name}</span>
            <h4 className="font-heading font-bold text-white text-base">{useExisting?selProg?.title:progForm?.title}</h4>
            <p className="text-xs" style={{color:"var(--text-muted)"}}>{useExisting?selProg?.organisation:progForm?.organisation}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div><p style={{color:"var(--text-muted)"}}>Batch</p><p className="font-semibold text-white">{batchForm?.name}</p></div>
          <div><p style={{color:"var(--text-muted)"}}>Start</p><p className="font-semibold text-white">{batchForm?.startDate||"TBD"}</p></div>
          <div><p style={{color:"var(--text-muted)"}}>Deadline</p><p className="font-semibold text-white">{batchForm?.applicationDeadline||"None"}</p></div>
          <div><p style={{color:"var(--text-muted)"}}>Seats</p><p className="font-semibold text-white">{parseInt(batchForm?.seats)||"Unlimited"}</p></div>
          <div><p style={{color:"var(--text-muted)"}}>Fee</p><p className="font-semibold text-white">{batchForm?.feeType==="paid"?`Rs.${batchForm?.feeAmount}`:"Free"}</p></div>
          <div><p style={{color:"var(--text-muted)"}}>Mode</p><p className="font-semibold text-white">{batchForm?.mode}</p></div>
        </div>
      </div>
      <div className="flex gap-3 flex-wrap">
        <button onClick={goBack} className="btn-secondary text-sm"><ArrowLeft size={14}/>Back</button>
        <button onClick={()=>handleSave(false)} disabled={saving} className="btn-secondary text-sm"><Archive size={14}/>Save as Draft</button>
        <button onClick={()=>handleSave(true)}  disabled={saving} className="btn-primary text-sm">{saving?"Saving...":<><Check size={14}/>Publish Now</>}</button>
      </div>
    </div>)}
  </div>);
}

/* ═══════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════ */
export default function Batches(){
  const{types,programmes,batches,applications,isWriter,isSuperAdmin,addProgramme,addBatch,updateBatch,deleteBatch,publishBatch,closeBatch,openBatch}=useProgrammeStore();
  const[activeType,setActiveType]=useState("all");
  const[statusF,setStatusF]=useState("All");
  const[search,setSearch]=useState("");
  const[page,setPage]=useState(1);
  const[wizard,setWizard]=useState(false);
  const[editBatch,setEditBatch]=useState(null);
  const[confirmDel,setConfirmDel]=useState(null);
  const[openErr,setOpenErr]=useState({});

  /* Filtered + sorted batches */
  const filtered=useMemo(()=>{
    const q=search.toLowerCase();
    return batches.filter(b=>{
      const prog=programmes.find(p=>p.id===b.programmeId);
      const matchType=activeType==="all"||prog?.typeId===activeType;
      const matchStatus=statusF==="All"||b._computedStatus===statusF;
      const matchSearch=!q||(prog?.title||"").toLowerCase().includes(q)||(prog?.organisation||"").toLowerCase().includes(q)||(b.name||"").toLowerCase().includes(q);
      return matchType&&matchStatus&&matchSearch;
    }).sort((a,b)=>{
      const ord={Open:0,Upcoming:1,Draft:2,Closed:3,Completed:4};
      return(ord[a._computedStatus]??5)-(ord[b._computedStatus]??5);
    });
  },[batches,programmes,activeType,statusF,search]);

  const totalPages=Math.ceil(filtered.length/PAGE_SIZE);
  const paged=filtered.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);

  const handleOpenBatch=useCallback(id=>{const r=openBatch(id);if(r&&!r.success)setOpenErr(e=>({...e,[id]:r.error}));else setOpenErr(e=>({...e,[id]:""}));},[openBatch]);

  const selStyle={background:"rgba(255,255,255,0.04)",borderColor:"var(--border)",color:"var(--text-muted)"};

  return(<div className="flex flex-col gap-5">
    {/* Header */}
    <div className="flex items-start justify-between gap-4 flex-wrap">
      <div>
        <h2 className="font-heading font-semibold text-white text-xl">Training &amp; Batches</h2>
        <p className="text-xs mt-0.5" style={{color:"var(--text-muted)"}}>{batches.length} batch{batches.length!==1?"es":""} · {programmes.length} programme{programmes.length!==1?"s":""}</p>
      </div>
      <button onClick={()=>setWizard(true)} className="btn-primary text-sm shrink-0"><Plus size={14}/>Add Programme</button>
    </div>

    {/* Type tabs */}
    <div className="flex flex-wrap gap-2">
      <TabBtn label="All" value="all" active={activeType} onClick={v=>{setActiveType(v);setPage(1);}}/>
      {[...types].filter(t=>!t.hidden).sort((a,b)=>a.order-b.order).map(t=>(
        <TabBtn key={t.id} label={t.name} value={t.id} active={activeType} onClick={v=>{setActiveType(v);setPage(1);}} count={batches.filter(b=>programmes.find(p=>p.id===b.programmeId&&p.typeId===t.id)).length}/>
      ))}
    </div>

    {/* Filters */}
    <div className="flex flex-col sm:flex-row gap-3 p-4 rounded-[14px] border flex-wrap" style={{background:"var(--surface)",borderColor:"var(--border)"}}>
      <div className="relative flex-1 min-w-48">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{color:"var(--text-muted)"}}/>
        <input type="text" value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}} placeholder="Search programme, batch or organisation..." className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border" style={selStyle}/>
      </div>
      <div className="relative">
        <select value={statusF} onChange={e=>{setStatusF(e.target.value);setPage(1);}} className="appearance-none pl-3 pr-8 py-2 text-sm rounded-lg border cursor-pointer" style={selStyle}>
          {STATUS_OPTS.map(s=><option key={s} value={s} style={{background:"var(--surface-dropdown)"}}>{s==="All"?"All Statuses":s}</option>)}
        </select>
        <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{color:"var(--text-muted)"}}/>
      </div>
    </div>

    {/* Table */}
    <div className="rounded-[16px] border overflow-hidden" style={{background:"var(--surface)",borderColor:"var(--border)"}}>
      {/* Mobile cards */}
      <div className="sm:hidden flex flex-col divide-y" style={{borderColor:"var(--border)"}}>
        {paged.length===0&&<p className="text-center py-10 text-sm" style={{color:"var(--text-muted)"}}>No batches found.</p>}
        {paged.map(b=>{
          const prog=programmes.find(p=>p.id===b.programmeId);
          const type=types.find(t=>t.id===prog?.typeId);
          const appCount=applications.filter(a=>a.batchId===b.id).length;
          return(
            <div key={b.id} className="p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <div><p className="text-sm font-semibold text-white">{prog?.title||"(no programme)"}</p><p className="text-xs" style={{color:"var(--accent)"}}>{b.name}</p></div>
                <SBadge status={b._computedStatus}/>
              </div>
              <p className="text-xs" style={{color:"var(--text-muted)"}}>{type?.name} · {b.startDate||"TBD"} · {b._seatsLeft!==null?`${b._seatsLeft} seats left`:"Unlimited"}</p>
              <p className="text-xs" style={{color:"var(--text-muted)"}}>{appCount} applicant{appCount!==1?"s":""}</p>
              {openErr[b.id]&&<p className="text-xs" style={{color:"var(--error)"}}>{openErr[b.id]}</p>}
              {true&&<BatchActions b={b} isSuperAdmin={isSuperAdmin} onClose={closeBatch} onOpen={handleOpenBatch} onDel={setConfirmDel} onEdit={setEditBatch} onPublish={publishBatch}/>}
            </div>
          );
        })}
      </div>
      {/* Desktop table */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr style={{background:"var(--surface-raised)",borderBottom:"1px solid var(--border)"}}>
              {["Programme / Batch","Type","Dates","Fee","Seats","Applicants","Status","Actions"].map(h=>(
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide" style={{color:"var(--text-muted)"}}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.length===0&&<tr><td colSpan={8} className="px-4 py-10 text-center text-sm" style={{color:"var(--text-muted)"}}>No batches found.</td></tr>}
            {paged.map(b=>{
              const prog=programmes.find(p=>p.id===b.programmeId);
              const type=types.find(t=>t.id===prog?.typeId);
              const appCount=applications.filter(a=>a.batchId===b.id).length;
              return(
                <tr key={b.id} style={{borderBottom:"1px solid var(--border)"}} className="last:border-b-0">
                  <td className="px-4 py-3"><p className="font-medium text-white text-xs">{prog?.title||"(no programme)"}</p><p className="text-[11px]" style={{color:"var(--accent)"}}>{b.name}</p></td>
                  <td className="px-4 py-3 text-xs" style={{color:"var(--text-muted)"}}>{type?.name||"-"}</td>
                  <td className="px-4 py-3 text-xs" style={{color:"var(--text-muted)"}}><p>Start: {b.startDate||"TBD"}</p>{b.applicationDeadline&&<p>Apply by: {b.applicationDeadline}</p>}</td>
                  <td className="px-4 py-3 text-xs text-white">{batchFeeDisplay(b)}</td>
                  <td className="px-4 py-3 text-xs">{b.seats>0?<><span className="text-white">{b._seatsLeft}</span><span style={{color:"var(--text-muted)"}}> / {b.seats}</span></>:<span style={{color:"var(--text-muted)"}}>Unlimited</span>}</td>
                  <td className="px-4 py-3 text-xs text-white">{appCount}</td>
                  <td className="px-4 py-3"><SBadge status={b._computedStatus}/>{openErr[b.id]&&<p className="text-[9px] mt-0.5" style={{color:"var(--error)"}}>{openErr[b.id]}</p>}</td>
                  <td className="px-4 py-3">{true&&<BatchActions b={b} isSuperAdmin={isSuperAdmin} onClose={closeBatch} onOpen={handleOpenBatch} onDel={setConfirmDel} onEdit={setEditBatch} onPublish={publishBatch}/>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>

    {totalPages>1&&<Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage}/>}

    {totalPages>1&&<Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage}/>}

    {/* Wizard — full-height right-side drawer */}
    {wizard && (
      <>
        {/* Backdrop */}
        <div
          className="fixed inset-0 z-40"
          style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(3px)" }}
          onClick={() => setWizard(false)}
        />
        {/* Drawer */}
        <div
          className="fixed top-0 right-0 h-full z-50 flex flex-col border-l shadow-2xl"
          style={{
            width: "100vw",
            background: "var(--surface-dropdown)",
            borderColor: "var(--border)",
          }}
        >
          {/* Drawer header */}
          <div
            className="flex items-center justify-between px-6 py-4 border-b shrink-0"
            style={{ borderColor: "var(--border)" }}
          >
            <h2 className="font-heading font-semibold text-white text-base">Add Programme</h2>
            <button
              onClick={() => setWizard(false)}
              className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors"
              style={{ color: "var(--text-muted)" }}
              onMouseEnter={e => (e.currentTarget.style.color = "var(--text)")}
              onMouseLeave={e => (e.currentTarget.style.color = "var(--text-muted)")}
            >
              <X size={16} />
            </button>
          </div>
          {/* Drawer body — scrollable */}
          <div className="flex-1 overflow-y-auto p-6">
            <AddWizard
              types={[...types].filter(t=>!t.hidden).sort((a,b)=>a.order-b.order)}
              programmes={programmes}
              onClose={() => setWizard(false)}
              addProgramme={addProgramme}
              addBatch={addBatch}
              publishBatch={publishBatch}
            />
          </div>
        </div>
      </>
    )}

    {/* Delete confirm */}
    <ConfirmationDialog open={!!confirmDel} title="Delete Batch?" description="This permanently deletes the batch and all its applications." confirmLabel="Delete" dangerous onConfirm={()=>{if(confirmDel){deleteBatch(confirmDel);setConfirmDel(null);}}} onClose={()=>setConfirmDel(null)}/>
  </div>);
}

function TabBtn({label,value,active,onClick,count}){
  const on=active===value;
  return(<button onClick={()=>onClick(value)} className="px-3 py-2 rounded-xl text-xs font-medium border transition-all" style={on?{background:"var(--primary)",color:"#fff",borderColor:"var(--primary)"}:{background:"transparent",color:"var(--text-muted)",borderColor:"var(--border)"}}>{label}{count!==undefined&&<span className="ml-1.5 px-1.5 py-0.5 rounded text-[9px]" style={on?{background:"rgba(255,255,255,0.2)"}:{background:"var(--surface-raised)"}}>{count}</span>}</button>);
}

function BatchActions({b,isSuperAdmin,onClose,onOpen,onDel,onEdit,onPublish}){
  return(<div className="flex gap-1.5 flex-wrap">
    {!b.published&&<button onClick={()=>onPublish(b.id)} className="text-[10px] px-2 py-1 rounded-lg border" style={{color:"#22C55E",borderColor:"#22C55E50",background:"rgba(34,197,94,0.08)"}}>Publish</button>}
    {b._computedStatus==="Open"&&<button onClick={()=>onClose(b.id)} className="text-[10px] px-2 py-1 rounded-lg border" style={{color:"var(--error)",borderColor:"var(--error)50",background:"rgba(248,113,113,0.08)"}}>Close</button>}
    {b._computedStatus==="Closed"&&b._adminClosed&&<button onClick={()=>onOpen(b.id)} className="text-[10px] px-2 py-1 rounded-lg border" style={{color:"#22C55E",borderColor:"#22C55E50",background:"rgba(34,197,94,0.08)"}}>Reopen</button>}
    <button onClick={()=>onEdit(b)} className="text-[10px] px-2 py-1 rounded-lg border" style={{color:"var(--text-muted)",borderColor:"var(--border)"}}><Edit2 size={10}/></button>
    {isSuperAdmin&&<button onClick={()=>onDel(b.id)} className="text-[10px] px-2 py-1 rounded-lg border" style={{color:"var(--error)",borderColor:"var(--error)50",background:"rgba(248,113,113,0.06)"}}><Trash2 size={10}/></button>}
  </div>);
}

function batchFeeDisplay(b){if(!b.fee||b.fee.type==="free"||!b.fee.amount)return"Free";const n=parseFloat(String(b.fee.amount).replace(/[^\d.]/g,""));return isNaN(n)?"Free":"Rs."+n.toLocaleString("en-IN");}
