/**
 * ProgrammeContent.jsx - Admin page for Programme management.
 * Tabs: Programme Pages | Categories
 */
import { useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Plus, Copy, Trash2, Eye, EyeOff, Save, ChevronDown, ChevronUp,
  ArrowUp, ArrowDown, X, Edit2, ExternalLink } from "lucide-react";
import Modal              from "../../components/admin/Modal";
import ConfirmationDialog from "../../components/admin/ConfirmationDialog";
import { DEFAULT_TRACK_FEATURES } from "../../hooks/useProgrammeStore";
import { useProgrammeContentStore } from "../../hooks/useProgrammeContentStore";

function uid(){return "t_"+Math.random().toString(36).slice(2,10);}

function LI({label,value,onChange,placeholder,type="text"}){return(<div><label className="block text-xs font-medium text-white mb-1">{label}</label><input type={type} value={value||""} onChange={e=>onChange(e.target.value)} placeholder={placeholder} className="input-field text-sm" style={{background:"var(--surface-raised)"}}/></div>);}
function LTA({label,value,onChange,rows=3,placeholder}){return(<div><label className="block text-xs font-medium text-white mb-1">{label}</label><textarea value={value||""} onChange={e=>onChange(e.target.value)} rows={rows} placeholder={placeholder} className="input-field text-sm resize-y" style={{background:"var(--surface-raised)"}}/></div>);}

function Sec({title,df=false,children}){const[o,setO]=useState(df);return(<div className="rounded-[14px] border" style={{borderColor:"var(--border)"}}><button type="button" onClick={()=>setO(p=>!p)} className="flex items-center justify-between w-full px-5 py-3.5 text-left" style={{background:"var(--surface)",borderRadius:o?"14px 14px 0 0":"14px"}}><span className="font-heading font-semibold text-white text-sm">{title}</span>{o?<ChevronUp size={16} style={{color:"var(--text-muted)"}}/>:<ChevronDown size={16} style={{color:"var(--text-muted)"}}/>}</button>{o&&<div className="p-5 flex flex-col gap-4" style={{background:"var(--surface-raised)",borderRadius:"0 0 14px 14px"}}>{children}</div>}</div>);}

function ListEd({items=[],onChange,ph="Enter item..."}){const up=(i,v)=>{const n=[...items];n[i]=v;onChange(n);};const rm=i=>onChange(items.filter((_,x)=>x!==i));const mv=(i,d)=>{const n=[...items];const j=i+d;if(j<0||j>=n.length)return;[n[i],n[j]]=[n[j],n[i]];onChange(n);};return(<div className="flex flex-col gap-2">{items.map((it,i)=><div key={i} className="flex items-center gap-2"><div className="flex flex-col gap-0.5"><button type="button" onClick={()=>mv(i,-1)} className="p-0.5 hover:text-white" style={{color:"var(--text-muted)"}}><ArrowUp size={11}/></button><button type="button" onClick={()=>mv(i,1)} className="p-0.5 hover:text-white" style={{color:"var(--text-muted)"}}><ArrowDown size={11}/></button></div><input type="text" value={it} placeholder={ph} onChange={e=>up(i,e.target.value)} className="input-field text-sm flex-1" style={{background:"var(--surface)",fontSize:"12px"}}/><button type="button" onClick={()=>rm(i)} className="p-1.5 rounded hover:bg-red-500/10" style={{color:"var(--error)"}}><X size={13}/></button></div>)}<button type="button" onClick={()=>onChange([...items,""])} className="self-start text-xs px-3 py-1.5 rounded-lg border" style={{color:"var(--accent)",borderColor:"var(--border-tint)",background:"var(--tint-xs)"}}>+ Add Item</button></div>);}

function StructEd({rows=[],onChange}){const up=(i,f,v)=>onChange(rows.map((r,x)=>x===i?{...r,[f]:v}:r));const rm=i=>onChange(rows.filter((_,x)=>x!==i));const mv=(i,d)=>{const n=[...rows];const j=i+d;if(j<0||j>=n.length)return;[n[i],n[j]]=[n[j],n[i]];onChange(n);};return(<div className="flex flex-col gap-2">{rows.map((r,i)=><div key={i} className="flex items-center gap-2"><div className="flex flex-col gap-0.5"><button type="button" onClick={()=>mv(i,-1)} className="p-0.5 hover:text-white" style={{color:"var(--text-muted)"}}><ArrowUp size={11}/></button><button type="button" onClick={()=>mv(i,1)} className="p-0.5 hover:text-white" style={{color:"var(--text-muted)"}}><ArrowDown size={11}/></button></div><input type="text" value={r.period||r.week||""} placeholder="Period" onChange={e=>up(i,"period",e.target.value)} className="input-field text-sm w-36" style={{background:"var(--surface)",fontSize:"12px"}}/><input type="text" value={r.topic||""} placeholder="Topic" onChange={e=>up(i,"topic",e.target.value)} className="input-field text-sm flex-1" style={{background:"var(--surface)",fontSize:"12px"}}/><button type="button" onClick={()=>rm(i)} className="p-1.5 rounded hover:bg-red-500/10" style={{color:"var(--error)"}}><X size={13}/></button></div>)}<button type="button" onClick={()=>onChange([...rows,{period:"",topic:""}])} className="self-start text-xs px-3 py-1.5 rounded-lg border" style={{color:"var(--accent)",borderColor:"var(--border-tint)",background:"var(--tint-xs)"}}>+ Add Row</button></div>);}

function SkillsEd({skills=[],onChange}){const[inp,setInp]=useState("");const add=()=>{const v=inp.trim();if(v&&!skills.includes(v))onChange([...skills,v]);setInp("");};return(<div><div className="flex flex-wrap gap-2 mb-2">{skills.map(s=><span key={s} className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs" style={{background:"var(--tint-sm)",color:"var(--accent)"}}>{s}<button type="button" onClick={()=>onChange(skills.filter(x=>x!==s))} className="ml-0.5 hover:text-white"><X size={10}/></button></span>)}</div><div className="flex gap-2"><input type="text" value={inp} placeholder="Add skill..." onChange={e=>setInp(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();add();}}} className="input-field text-sm flex-1" style={{background:"var(--surface)",fontSize:"12px"}}/><button type="button" onClick={add} className="btn-secondary text-xs px-3">Add</button></div></div>);}

function blankTrack(o=0){return{id:uid(),name:"",tagline:"",badge:"Free",oldPrice:"",offerPrice:"Free",features:DEFAULT_TRACK_FEATURES.map(l=>({label:l,included:false})),buttonText:"Get Started",recommended:false,hidden:false,order:o};}

function TrackModal({track,onSave,onClose}){
  const[t,setT]=useState(()=>JSON.parse(JSON.stringify(track)));
  const ch=(k,v)=>setT(p=>({...p,[k]:v}));
  const fch=(i,f,v)=>setT(p=>({...p,features:p.features.map((x,j)=>j===i?{...x,[f]:v}:x)}));
  const modalTitle = "Edit Plan: " + (t.name || "New");
  return(<Modal open onClose={onClose} title={modalTitle} size="lg">
    <div className="flex flex-col gap-4 max-h-[65vh] overflow-y-auto pr-1">
      <div className="grid sm:grid-cols-2 gap-4"><LI label="Name" value={t.name} onChange={v=>ch("name",v)}/><LI label="Badge" value={t.badge} onChange={v=>ch("badge",v)}/></div>
      <LI label="Tagline" value={t.tagline} onChange={v=>ch("tagline",v)}/>
      <div className="grid sm:grid-cols-2 gap-4"><LI label="Old Price (blank if none)" value={t.oldPrice} onChange={v=>ch("oldPrice",v)} placeholder="e.g. Rs.2,999"/><LI label="Offer Price" value={t.offerPrice} onChange={v=>ch("offerPrice",v)} placeholder="e.g. Rs.1,999 or Free"/></div>
      <LI label="Button Text" value={t.buttonText} onChange={v=>ch("buttonText",v)}/>
      <div className="flex gap-6">
        <label className="flex items-center gap-2 cursor-pointer text-sm text-white"><input type="checkbox" checked={t.recommended} onChange={e=>ch("recommended",e.target.checked)} style={{accentColor:"var(--primary)"}}/>Recommended</label>
        <label className="flex items-center gap-2 cursor-pointer text-sm text-white"><input type="checkbox" checked={t.hidden} onChange={e=>ch("hidden",e.target.checked)} style={{accentColor:"var(--primary)"}}/>Hidden</label>
      </div>
      <div>
        <div className="flex items-center justify-between mb-2"><p className="text-xs font-semibold text-white">Features</p><button type="button" onClick={()=>setT(p=>({...p,features:[...p.features,{label:"",included:false}]}))} className="text-xs px-2 py-1 rounded" style={{color:"var(--accent)",background:"var(--tint-sm)"}}>+ Add</button></div>
        <div className="flex flex-col gap-1.5 max-h-56 overflow-y-auto pr-1">
          {t.features.map((ff,i)=><div key={i} className="flex items-center gap-2"><input type="checkbox" checked={ff.included} onChange={e=>fch(i,"included",e.target.checked)} className="shrink-0" style={{accentColor:"var(--primary)"}}/><input type="text" value={ff.label} onChange={e=>fch(i,"label",e.target.value)} placeholder="Feature label" className="flex-1 input-field text-xs py-1" style={{background:"var(--surface)",fontSize:"11px"}}/><button type="button" onClick={()=>setT(p=>({...p,features:p.features.filter((_,j)=>j!==i)}))} className="p-1 rounded hover:bg-red-500/10" style={{color:"var(--error)"}}><X size={12}/></button></div>)}
        </div>
      </div>
    </div>
    <div className="flex gap-3 mt-5 pt-4 border-t" style={{borderColor:"var(--border)"}}><button onClick={()=>onSave(t)} className="btn-primary text-sm flex-1"><Save size={14}/>Save Plan</button><button onClick={onClose} className="btn-secondary text-sm">Cancel</button></div>
  </Modal>);
}

function PlansEd({tracks=[],onChange}){
  const[editing,setEditing]=useState(null);
  const save=t=>{const ex=tracks.find(x=>x.id===t.id);if(ex)onChange(tracks.map(x=>x.id===t.id?t:x));else onChange([...tracks,t]);setEditing(null);};
  const rm=id=>onChange(tracks.filter(t=>t.id!==id));
  const mv=(i,d)=>{const n=[...tracks];const j=i+d;if(j<0||j>=n.length)return;[n[i],n[j]]=[n[j],n[i]];onChange(n.map((t,x)=>({...t,order:x})));};
  return(<div className="flex flex-col gap-3">
    {tracks.map((t,i)=><div key={t.id} className="flex items-center gap-2 p-3 rounded-xl border" style={{background:"var(--surface)",borderColor:"var(--border)"}}>
      <div className="flex flex-col gap-0.5"><button type="button" onClick={()=>mv(i,-1)} className="p-0.5 hover:text-white" style={{color:"var(--text-muted)"}}><ArrowUp size={12}/></button><button type="button" onClick={()=>mv(i,1)} className="p-0.5 hover:text-white" style={{color:"var(--text-muted)"}}><ArrowDown size={12}/></button></div>
      <div className="flex-1 min-w-0"><p className="text-sm font-semibold text-white">{t.name||"(Unnamed)"} {t.recommended&&<span className="text-[10px] px-1.5 py-0.5 rounded ml-1" style={{background:"var(--tint-md)",color:"var(--accent)"}}>Rec</span>}{t.hidden&&<span className="text-[10px] px-1.5 py-0.5 rounded ml-1" style={{background:"rgba(248,113,113,0.1)",color:"var(--error)"}}>Hidden</span>}</p><p className="text-xs truncate" style={{color:"var(--text-muted)"}}>{t.offerPrice||"Free"}</p></div>
      <button type="button" onClick={()=>onChange(tracks.map(x=>x.id===t.id?{...x,hidden:!x.hidden}:x))} className="p-1.5 rounded hover:bg-white/10" style={{color:"var(--text-muted)"}}>{t.hidden?<Eye size={14}/>:<EyeOff size={14}/>}</button>
      <button type="button" onClick={()=>setEditing({...t})} className="p-1.5 rounded hover:bg-white/10" style={{color:"var(--text-muted)"}}><Edit2 size={14}/></button>
      <button type="button" onClick={()=>rm(t.id)} className="p-1.5 rounded hover:bg-red-500/10" style={{color:"var(--error)"}}><Trash2 size={14}/></button>
    </div>)}
    <button type="button" onClick={()=>setEditing(blankTrack(tracks.length))} className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed text-sm" style={{borderColor:"var(--border-tint)",color:"var(--accent)",background:"var(--tint-xs)"}}><Plus size={14}/>Add Plan</button>
    {editing&&<TrackModal track={editing} onSave={save} onClose={()=>setEditing(null)}/>}
  </div>);
}

function ProgrammeEditor({prog,isSuperAdmin,computeStatus,trainingTypes,applications,onSave,closeProg,openProg}){
  const[form,setForm]=useState(()=>JSON.parse(JSON.stringify(prog)));
  const[saved,setSaved]=useState(false);
  const[openErr,setOpenErr]=useState("");
  const ch=(k,v)=>setForm(p=>({...p,[k]:v}));
  const chS=(k,v)=>setForm(p=>({...p,stipend:{...(p.stipend||{}), [k]:v}}));
  const chF=(k,v)=>setForm(p=>({...p,programmeFee:{...(p.programmeFee||{}), [k]:v}}));
  const chB=(k,v)=>setForm(p=>({...p,applyBox:{...(p.applyBox||{}), [k]:v}}));
  const readOnly=!isSuperAdmin;
  const status=computeStatus(prog,applications);
  const handleSave=()=>{onSave(form);setSaved(true);setTimeout(()=>setSaved(false),2000);};
  const handleClose=()=>closeProg(prog.id);
  const handleOpen=()=>{const r=openProg(prog.id);if(r&&!r.success)setOpenErr(r.error||"Cannot reopen.");else setOpenErr("");};
  const MODES=["Online","Offline","Hybrid"];
  const CATS=["Software Development","Data Science","Digital Marketing","Design","Business","Cloud Computing","Other"];
  const sc=status==="Open"?{bg:"rgba(34,197,94,0.14)",color:"#22C55E"}:status==="Draft"?{bg:"rgba(160,160,172,0.12)",color:"var(--text-muted)"}:{bg:"rgba(248,113,113,0.12)",color:"var(--error)"};

  return(<div className="flex flex-col gap-5">
    <div className="flex items-center justify-between gap-3 flex-wrap">
      <div>
        <h3 className="font-heading font-semibold text-white text-base">{form.title||"Untitled Programme"}</h3>
        <div className="flex items-center gap-2 mt-0.5"><span className="text-xs" style={{color:"var(--text-muted)"}}>Status:</span><span className="text-[10px] font-bold px-1.5 py-0.5 rounded" style={{background:sc.bg,color:sc.color}}>{status}</span></div>
      </div>
      <div className="flex gap-2 flex-wrap">
        <Link to={"/programmes/"+prog.id} target="_blank" className="btn-secondary text-xs gap-1.5"><ExternalLink size={12}/>Preview</Link>
        {!readOnly&&(<>
          {status!=="Closed"&&prog.published&&<button onClick={handleClose} className="text-xs px-3 py-1.5 rounded-lg border" style={{color:"var(--error)",borderColor:"var(--error)50",background:"rgba(248,113,113,0.08)"}}>Close Programme</button>}
          {status==="Closed"&&prog.published&&<button onClick={handleOpen} className="text-xs px-3 py-1.5 rounded-lg border" style={{color:"#22C55E",borderColor:"#22C55E50",background:"rgba(34,197,94,0.08)"}}>Reopen</button>}
          <button onClick={handleSave} className="btn-primary text-xs"><Save size={12}/>{saved?"Saved!":"Save"}</button>
        </>)}
      </div>
    </div>
    {openErr&&<div className="p-3 rounded-xl text-xs border" style={{background:"rgba(248,113,113,0.08)",borderColor:"rgba(248,113,113,0.3)",color:"var(--error)"}}>{openErr}</div>}
    {readOnly&&<div className="p-3 rounded-xl text-xs border" style={{background:"rgba(245,158,11,0.08)",borderColor:"rgba(245,158,11,0.3)",color:"#F59E0B"}}>Read-only access.</div>}

    <Sec title="Basic Info" df={true}>
      <LI label="Programme Title" value={form.title} onChange={v=>ch("title",v)} placeholder="e.g. Full Stack Web Development"/>
      <LI label="Short Description (card text)" value={form.shortDescription} onChange={v=>ch("shortDescription",v)} placeholder="One-line summary"/>
      <div className="grid sm:grid-cols-2 gap-4"><LI label="Organisation" value={form.organisation} onChange={v=>ch("organisation",v)} placeholder="e.g. GrowMoreX"/><LI label="Organisation Logo URL" value={form.orgLogo} onChange={v=>ch("orgLogo",v)} placeholder="https://..."/></div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div><label className="block text-xs font-medium text-white mb-1">Training Type (Category)</label><select value={form.typeId||"internship"} onChange={e=>ch("typeId",e.target.value)} className="input-field text-sm" style={{background:"var(--surface)"}}>{trainingTypes.map(t=><option key={t.id} value={t.id} style={{background:"var(--surface-dropdown)"}}>{t.name}</option>)}</select></div>
        <div><label className="block text-xs font-medium text-white mb-1">Field / Category</label><select value={form.category||"Software Development"} onChange={e=>{ch("category",e.target.value);ch("field",e.target.value);}} className="input-field text-sm" style={{background:"var(--surface)"}}>{CATS.map(c=><option key={c} value={c} style={{background:"var(--surface-dropdown)"}}>{c}</option>)}</select></div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div><label className="block text-xs font-medium text-white mb-1">Mode</label><select value={form.mode||"Online"} onChange={e=>ch("mode",e.target.value)} className="input-field text-sm" style={{background:"var(--surface)"}}>{MODES.map(m=><option key={m} value={m} style={{background:"var(--surface-dropdown)"}}>{m}</option>)}</select></div>
        <LI label="Location (Offline/Hybrid only)" value={form.location} onChange={v=>ch("location",v)} placeholder="City, State"/>
      </div>
      {!readOnly&&<label className="flex items-center gap-2 cursor-pointer text-sm text-white"><input type="checkbox" checked={form.published||false} onChange={e=>ch("published",e.target.checked)} style={{accentColor:"var(--primary)"}}/>Published (visible on public site)</label>}
    </Sec>

    <Sec title="Dates & Duration">
      <div className="grid sm:grid-cols-2 gap-4"><LI label="Posted Date" value={form.postedAt} onChange={v=>ch("postedAt",v)} type="date"/><LI label="Start Date" value={form.startDate} onChange={v=>ch("startDate",v)} type="date"/></div>
      <div className="grid sm:grid-cols-2 gap-4"><LI label="Application Deadline (blank = always open, IST end-of-day)" value={form.applicationDeadline} onChange={v=>ch("applicationDeadline",v)} type="date"/><LI label="Duration" value={form.duration} onChange={v=>ch("duration",v)} placeholder="e.g. 3 Months"/></div>
    </Sec>

    <Sec title="Stipend & Fee">
      <div>
        <label className="block text-xs font-medium text-white mb-2">Stipend</label>
        <div className="flex gap-4 mb-3">{["unpaid","paid"].map(type=><label key={type} className="flex items-center gap-1.5 cursor-pointer text-sm" style={{color:(form.stipend?.type||"unpaid")===type?"var(--accent)":"var(--text-muted)"}}><input type="radio" checked={(form.stipend?.type||"unpaid")===type} onChange={()=>chS("type",type)} style={{accentColor:"var(--primary)"}}/>{type==="unpaid"?"Unpaid":"Paid"}</label>)}</div>
        {form.stipend?.type==="paid"&&<div className="grid sm:grid-cols-2 gap-3"><LI label="Amount (numbers only, e.g. 5000)" value={form.stipend?.amount} onChange={v=>chS("amount",v)} placeholder="5000"/><div><label className="block text-xs font-medium text-white mb-1">Period</label><select value={form.stipend?.period||"monthly"} onChange={e=>chS("period",e.target.value)} className="input-field text-sm" style={{background:"var(--surface)"}}><option value="monthly" style={{background:"var(--surface-dropdown)"}}>monthly</option><option value="once" style={{background:"var(--surface-dropdown)"}}>one-time</option></select></div></div>}
      </div>
      <div>
        <label className="block text-xs font-medium text-white mb-2">Programme Fee</label>
        <div className="flex gap-4 mb-3">{["free","paid"].map(type=><label key={type} className="flex items-center gap-1.5 cursor-pointer text-sm" style={{color:(form.programmeFee?.type||"free")===type?"var(--accent)":"var(--text-muted)"}}><input type="radio" checked={(form.programmeFee?.type||"free")===type} onChange={()=>chF("type",type)} style={{accentColor:"var(--primary)"}}/>{type==="free"?"Free":"Paid"}</label>)}</div>
        {form.programmeFee?.type==="paid"&&<LI label="Amount (numbers only, e.g. 8000) — displays as Rs.8,000" value={form.programmeFee?.amount} onChange={v=>chF("amount",v)} placeholder="8000"/>}
      </div>
    </Sec>

    <Sec title="Seats & Credits"><div className="grid sm:grid-cols-2 gap-4"><LI label="Total Seats (0 = unlimited)" value={String(form.seats||0)} onChange={v=>ch("seats",parseInt(v)||0)} placeholder="0"/><LI label="Academic Credits" value={form.credits} onChange={v=>ch("credits",v)} placeholder="e.g. 6 academic credits"/></div></Sec>
    <Sec title="Overview"><LTA label="Programme Overview" value={form.overview} onChange={v=>ch("overview",v)} rows={5} placeholder="Describe the programme..."/></Sec>
    <Sec title="What You'll Do"><ListEd items={form.responsibilities||[]} onChange={v=>ch("responsibilities",v)} ph="Enter one responsibility..."/></Sec>
    <Sec title="Who Can Apply (Eligibility)"><ListEd items={form.eligibilityCriteria||[]} onChange={v=>ch("eligibilityCriteria",v)} ph="Enter one criterion..."/></Sec>
    <Sec title="Skills Covered"><SkillsEd skills={form.skillsRequired||form.skills||[]} onChange={v=>{ch("skillsRequired",v);ch("skills",v);}}/></Sec>
    <Sec title="Benefits"><ListEd items={form.benefits||[]} onChange={v=>ch("benefits",v)} ph="Enter one benefit..."/></Sec>
    <Sec title="Terms & Conditions"><ListEd items={form.terms||[]} onChange={v=>ch("terms",v)} ph="Enter one term..."/></Sec>
    <Sec title="Selection Process Steps"><ListEd items={form.selectionSteps||[]} onChange={v=>ch("selectionSteps",v)} ph="e.g. Apply"/></Sec>
    <Sec title="Training Structure (Week-by-week)"><StructEd rows={form.trainingStructure||[]} onChange={v=>ch("trainingStructure",v)}/></Sec>
    <Sec title="Project Work & Certificate Criteria">
      <LTA label="Project Work" value={form.projectInfo} onChange={v=>ch("projectInfo",v)} rows={3} placeholder="Describe the project..."/>
      <LTA label="Certificate Criteria" value={form.certificateCriteria} onChange={v=>ch("certificateCriteria",v)} rows={3} placeholder="What do participants need to do?"/>
    </Sec>
    <Sec title="Apply Box (Sidebar CTA)">
      <LI label="Box Title" value={form.applyBox?.title} onChange={v=>chB("title",v)} placeholder="Ready to apply?"/>
      <LTA label="Box Text" value={form.applyBox?.text} onChange={v=>chB("text",v)} rows={2} placeholder="Short call-to-action text..."/>
      <LI label="Button Text" value={form.applyBox?.buttonText} onChange={v=>chB("buttonText",v)} placeholder="Apply Now"/>
    </Sec>
    <Sec title="Plans (Choose Your Plan section)">
      <p className="text-xs" style={{color:"var(--text-muted)"}}>If plans are added, the fee box shows "Starting from…" based on the lowest price.</p>
      <PlansEd tracks={form.tracks||[]} onChange={v=>ch("tracks",v)}/>
    </Sec>

    {!readOnly&&<div className="flex gap-3 pt-2 border-t" style={{borderColor:"var(--border)"}}><button onClick={handleSave} className="btn-primary text-sm"><Save size={14}/>{saved?"Saved!":"Save All Changes"}</button></div>}
  </div>);
}

function CategoriesTab({trainingTypes,isSuperAdmin,addType,updateType,deleteType,moveType}){
  const[newName,setNewName]=useState("");
  const[delErr,setDelErr]=useState("");
  const handleDel=id=>{const r=deleteType(id);if(r&&!r.success)setDelErr(r.error||"Cannot delete.");else setDelErr("");};
  const handleAdd=()=>{const n=newName.trim();if(!n)return;addType(n);setNewName("");};
  return(<div className="rounded-[16px] border p-5 flex flex-col gap-5" style={{background:"var(--surface)",borderColor:"var(--border)"}}>
    <div><h3 className="font-heading font-semibold text-white text-sm mb-1">Categories</h3><p className="text-xs" style={{color:"var(--text-muted)"}}>Filter tabs on the Programmes page. Categories with active programmes cannot be deleted.</p></div>
    {delErr&&<div className="p-3 rounded-xl text-xs border" style={{background:"rgba(248,113,113,0.08)",borderColor:"rgba(248,113,113,0.3)",color:"var(--error)"}}>{delErr}</div>}
    <div className="flex flex-col gap-2">
      {[...trainingTypes].sort((a,b)=>a.order-b.order).map(t=>(
        <div key={t.id} className="flex items-center gap-2 p-3 rounded-xl border" style={{background:"rgba(255,255,255,0.03)",borderColor:"var(--border)"}}>
          <div className="flex flex-col gap-0.5"><button onClick={()=>moveType(t.id,-1)} className="p-0.5 hover:text-white" style={{color:"var(--text-muted)"}}><ArrowUp size={11}/></button><button onClick={()=>moveType(t.id,1)} className="p-0.5 hover:text-white" style={{color:"var(--text-muted)"}}><ArrowDown size={11}/></button></div>
          <input type="text" value={t.name} onChange={e=>updateType(t.id,{name:e.target.value})} className="input-field text-sm flex-1" style={{background:"var(--surface)",fontSize:"12px"}}/>
          <button onClick={()=>updateType(t.id,{hidden:!t.hidden})} className="p-1.5 rounded hover:bg-white/10" style={{color:t.hidden?"var(--error)":"var(--text-muted)"}}>{t.hidden?<Eye size={13}/>:<EyeOff size={13}/>}</button>
          {isSuperAdmin&&<button onClick={()=>handleDel(t.id)} className="p-1.5 rounded hover:bg-red-500/10" style={{color:"var(--error)"}}><Trash2 size={13}/></button>}
        </div>
      ))}
    </div>
    {isSuperAdmin&&<div className="flex gap-2"><input type="text" value={newName} onChange={e=>setNewName(e.target.value)} onKeyDown={e=>e.key==="Enter"&&handleAdd()} placeholder="New category name..." className="input-field text-sm flex-1" style={{background:"var(--surface-raised)"}}/><button onClick={handleAdd} className="btn-primary text-sm shrink-0"><Plus size={13}/>Add Category</button></div>}
  </div>);
}

export default function ProgrammeContent(){
  const{programmes,applications,trainingTypes,isSuperAdmin,computeStatus,
    addProgramme,updateProgramme,deleteProgramme,duplicateProgramme,
    togglePublished,closeProgramme,openProgramme,
    addType,updateType,deleteType,moveType}=useProgrammeContentStore();
  const[selected,setSelected]=useState(programmes[0]?.id||null);
  const[confirmDel,setConfirmDel]=useState(null);
  const[activeTab,setActiveTab]=useState("programmes");
  const[search,setSearch]=useState("");
  const selectedProg=programmes.find(p=>p.id===selected)||null;

  const handleSave=useCallback(data=>{if(selected)updateProgramme(selected,data);},[selected,updateProgramme]);
  const handleNew=()=>{const id=addProgramme({title:"",category:"Software Development",typeId:"internship"});if(id)setSelected(id);};
  const handleDup=id=>{const nid=duplicateProgramme(id);if(nid)setSelected(nid);};
  const handleDel=()=>{if(!confirmDel)return;deleteProgramme(confirmDel);setConfirmDel(null);setSelected(programmes.find(p=>p.id!==confirmDel)?.id||null);};

  const filteredProgs=search?programmes.filter(p=>p.title?.toLowerCase().includes(search.toLowerCase())||p.organisation?.toLowerCase().includes(search.toLowerCase())):programmes;

  return(<div className="flex flex-col gap-5">
    <div className="flex items-start justify-between gap-4 flex-wrap">
      <div><h2 className="font-heading font-semibold text-white text-xl">Programme Pages</h2><p className="text-xs mt-0.5" style={{color:"var(--text-muted)"}}>Manage content pages and categories shown on /programmes.</p></div>
      <div className="flex gap-2">{["programmes","categories"].map(t=><button key={t} onClick={()=>setActiveTab(t)} className="px-4 py-2 rounded-xl text-xs font-semibold capitalize transition-all" style={activeTab===t?{background:"var(--primary)",color:"#fff"}:{background:"rgba(255,255,255,0.05)",color:"var(--text-muted)",border:"1px solid var(--border)"}}>{t==="programmes"?"Programme Pages":"Categories"}</button>)}</div>
    </div>

    {activeTab==="categories"&&<CategoriesTab trainingTypes={trainingTypes} isSuperAdmin={isSuperAdmin} addType={addType} updateType={updateType} deleteType={deleteType} moveType={moveType}/>}

    {activeTab==="programmes"&&(<>
      <div className="flex gap-3 items-center">
        <input type="text" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search programmes..." className="input-field text-sm flex-1 max-w-sm" style={{background:"var(--surface)"}}/>
        {isSuperAdmin&&<button onClick={handleNew} className="btn-primary text-sm shrink-0"><Plus size={14}/>New Programme</button>}
      </div>
      <div className="flex gap-5 items-start" style={{minHeight:"60vh"}}>
        <div className="w-56 shrink-0 flex flex-col gap-1.5">
          {filteredProgs.map(p=>{const st=computeStatus(p,applications);return(
            <div key={p.id} onClick={()=>setSelected(p.id)} className="rounded-xl border p-3 cursor-pointer transition-all" style={{background:selected===p.id?"var(--tint-sm)":"var(--surface)",borderColor:selected===p.id?"var(--border-tint-hover)":"var(--border)"}}>
              <div className="flex items-start justify-between gap-1 mb-1">
                <p className="text-xs font-semibold text-white leading-tight truncate">{p.title}</p>
                <span className="shrink-0 text-[9px] font-bold px-1.5 py-0.5 rounded" style={st==="Open"?{background:"rgba(34,197,94,0.14)",color:"#22C55E"}:st==="Closed"?{background:"rgba(248,113,113,0.1)",color:"var(--error)"}:{background:"rgba(160,160,172,0.12)",color:"var(--text-muted)"}}>{st}</span>
              </div>
              <p className="text-[10px]" style={{color:"var(--text-muted)"}}>{trainingTypes.find(t=>t.id===p.typeId)?.name||p.category}</p>
              {selected===p.id&&isSuperAdmin&&(<div className="flex gap-1 mt-2 pt-2 border-t" style={{borderColor:"var(--border)"}}>
                <button title="Duplicate" onClick={e=>{e.stopPropagation();handleDup(p.id);}} className="p-1 rounded hover:bg-white/10" style={{color:"var(--text-muted)"}}><Copy size={12}/></button>
                <button title={p.published?"Unpublish":"Publish"} onClick={e=>{e.stopPropagation();togglePublished(p.id);}} className="p-1 rounded hover:bg-white/10" style={{color:p.published?"#22C55E":"var(--text-muted)"}}>{p.published?<EyeOff size={12}/>:<Eye size={12}/>}</button>
                <button title="Delete" onClick={e=>{e.stopPropagation();setConfirmDel(p.id);}} className="p-1 rounded hover:bg-red-500/10" style={{color:"var(--error)"}}><Trash2 size={12}/></button>
                <Link title="Preview" to={"/programmes/"+p.id} target="_blank" onClick={e=>e.stopPropagation()} className="p-1 rounded hover:bg-white/10" style={{color:"var(--text-muted)"}}><ExternalLink size={12}/></Link>
              </div>)}
            </div>
          );})}
          {filteredProgs.length===0&&<p className="text-xs text-center py-8" style={{color:"var(--text-muted)"}}>No programmes found.</p>}
        </div>
        <div className="flex-1 min-w-0 overflow-y-auto">
          {selectedProg
            ?<ProgrammeEditor key={selectedProg.id} prog={selectedProg} isSuperAdmin={isSuperAdmin} computeStatus={computeStatus} trainingTypes={trainingTypes} applications={applications} onSave={handleSave} closeProg={closeProgramme} openProg={openProgramme}/>
            :<div className="flex items-center justify-center h-64 rounded-[16px] border" style={{borderColor:"var(--border)",borderStyle:"dashed"}}><p className="text-sm" style={{color:"var(--text-muted)"}}>Select a programme to edit</p></div>}
        </div>
      </div>
    </>)}

    <ConfirmationDialog open={!!confirmDel} title="Delete Programme?" description="This permanently deletes the programme and all its applications." confirmLabel="Delete" dangerous onConfirm={handleDel} onClose={()=>setConfirmDel(null)}/>
  </div>);
}


