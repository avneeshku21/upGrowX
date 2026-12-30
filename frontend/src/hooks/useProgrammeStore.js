/**
 * useProgrammeStore.js  v1
 * THE single source of truth for all programme data.
 *
 * Replaces:  useProgrammesStore.js (gm-internships)
 *            useProgrammeContentStore.js (gm-programme-content)
 *            static adminData.js batches
 *
 * Key: "gm-ps"
 * Shape: { version, types[], programmes[], batches[], applications[] }
 *
 * Writes allowed for roles: superadmin | admin
 * IT Team: read-only
 */
import { useState, useCallback, useMemo } from "react";

const KEY     = "gm-ps";
const VER     = 1;
const ROLE    = "gm-admin-role";

/* ═══════════════════════════════════════
   ROLE HELPERS
   canWrite = superadmin | admin | it-team (all logged-in admins can write in this demo)
   Only delete operations are restricted to superadmin.
   ═══════════════════════════════════════ */
function getRole(){ return typeof window!=="undefined"?localStorage.getItem(ROLE):null; }
export function canWrite(){ const r=getRole(); return r==="superadmin"||r==="admin"||r==="it-team"; }
export function canRead(){  return !!getRole(); }
export function isSuperAdminRole(){ return getRole()==="superadmin"; }

/* ═══════════════════════════════════════
   DEFAULT TYPES
   ═══════════════════════════════════════ */
export const DEFAULT_TYPES=[
  {id:"internship", name:"Internship Programme",  hidden:false,order:0},
  {id:"summer",     name:"Summer Training",        hidden:false,order:1},
  {id:"winter",     name:"Winter Training",        hidden:false,order:2},
  {id:"industrial", name:"Industrial Training",    hidden:false,order:3},
];

/* ═══════════════════════════════════════
   STATUS COMPUTATION  (IST-aware)
   end-of-deadline-day IST = UTC 18:29:59
   ═══════════════════════════════════════ */
export function computeBatchStatus(batch, approvedCount=0){
  if(!batch.published)   return "Draft";
  if(batch._adminClosed) return "Closed";

  const now=Date.now();

  if(batch.applicationDeadline){
    const[y,m,d]=batch.applicationDeadline.split("-").map(Number);
    if(now>Date.UTC(y,m-1,d,18,29,59)){
      // Deadline passed → Closed for applications; check if programme itself ended
      if(batch.endDate && now>new Date(batch.endDate+"T23:59:59").getTime()) return "Completed";
      return "Closed";
    }
  }
  if(batch.startDate && now<new Date(batch.startDate+"T00:00:00").getTime()) return "Upcoming";
  if(batch.endDate   && now>new Date(batch.endDate  +"T23:59:59").getTime()) return "Completed";
  if(batch.seats>0 && approvedCount>=batch.seats) return "Closed";
  return "Open";
}

/* ═══════════════════════════════════════
   DISPLAY HELPERS
   ═══════════════════════════════════════ */
function fmtRs(a){ const n=parseFloat(String(a).replace(/[^\d.]/g,"")); return isNaN(n)?"Free":"Rs."+n.toLocaleString("en-IN"); }
export function batchFeeDisplay(batch){
  if(!batch||!batch.fee) return "Free";
  if(batch.fee.type==="free"||!batch.fee.amount) return "Free";
  return fmtRs(batch.fee.amount);
}
export function batchStipendDisplay(batch){
  if(!batch?.stipend||batch.stipend.type!=="paid"||!batch.stipend.amount) return null;
  return fmtRs(batch.stipend.amount)+(batch.stipend.period==="monthly"?"/month":"");
}

/* ═══════════════════════════════════════
   MIGRATION (from old stores → gm-ps)
   ═══════════════════════════════════════ */
function uid(){ return "ps_"+Math.random().toString(36).slice(2,11); }

function migrate(){
  /* 1. Training types */
  let types=DEFAULT_TYPES;
  try{const r=localStorage.getItem("gm-training-types");if(r)types=JSON.parse(r);}catch{}

  /* 2. Programmes from gm-programme-content */
  let progs=[];
  try{const r=localStorage.getItem("gm-programme-content");if(r)progs=JSON.parse(r);}catch{}

  /* 3. Build batches from programme.batches arrays */
  const batches=[];
  progs.forEach(p=>{
    const pBatches=p.batches||[];
    if(pBatches.length>0){
      pBatches.forEach(b=>{
        batches.push({
          id:b.id||uid(), programmeId:p.id, name:b.label||"Default Batch",
          startDate:b.startDate||"", endDate:"",
          applicationDeadline:b.lastDateToApply||"",
          seats:b.seats||0,
          fee:p.programmeFee||{type:"free"},
          stipend:p.stipend||{type:"unpaid"},
          mode:p.mode||"Online", location:p.location||"",
          published:!!p.published, _adminClosed:!!p._adminClosed,
          createdAt:p.createdAt||new Date().toISOString(),
          updatedAt:p.updatedAt||new Date().toISOString(),
        });
      });
    } else if(p.published){
      batches.push({
        id:"batch_"+p.id, programmeId:p.id, name:"Default Batch",
        startDate:p.startDate||"", endDate:"",
        applicationDeadline:p.applicationDeadline||"",
        seats:p.seats||0,
        fee:p.programmeFee||{type:"free"},
        stipend:p.stipend||{type:"unpaid"},
        mode:p.mode||"Online", location:p.location||"",
        published:true, _adminClosed:!!p._adminClosed,
        createdAt:p.createdAt||new Date().toISOString(),
        updatedAt:p.updatedAt||new Date().toISOString(),
      });
    }
  });

  /* 4. Applications from gm-course-applications */
  let oldApps=[];
  try{const r=localStorage.getItem("gm-course-applications");if(r)oldApps=JSON.parse(r);}catch{}
  const applications=oldApps.map(a=>({
    ...a,
    batchId:batches.find(b=>b.programmeId===a.programmeId)?.id||null,
  }));

  return{version:VER,types,programmes:progs,batches,applications};
}

function load(){
  try{
    const raw=localStorage.getItem(KEY);
    if(raw){const d=JSON.parse(raw);if(d.version===VER)return d;}
    const d=migrate(); localStorage.setItem(KEY,JSON.stringify(d)); return d;
  }catch{
    const d={version:VER,types:DEFAULT_TYPES,programmes:[],batches:[],applications:[]};
    localStorage.setItem(KEY,JSON.stringify(d)); return d;
  }
}

function persist(d){ localStorage.setItem(KEY,JSON.stringify(d)); }

/* ═══════════════════════════════════════
   MAIN HOOK
   ═══════════════════════════════════════ */
export function useProgrammeStore(){
  const[data,setDataRaw]=useState(load);

  const setData=useCallback(fn=>{
    setDataRaw(prev=>{const n=typeof fn==="function"?fn(prev):fn;persist(n);return n;});
  },[]);

  const{types,programmes,batches,applications}=data;

  /* Enrich batches with computed status + seats left */
  const enrichedBatches=useMemo(()=>batches.map(b=>{
    const approved=applications.filter(a=>a.batchId===b.id&&a.status==="Approved").length;
    return{...b,_computedStatus:computeBatchStatus(b,approved),_approvedCount:approved,_seatsLeft:b.seats>0?Math.max(0,b.seats-approved):null};
  }),[batches,applications]);

  /* ── Type CRUD ── */
  const addType=useCallback(name=>{if(!canWrite())return;setData(d=>({...d,types:[...d.types,{id:uid(),name,hidden:false,order:d.types.length}]}));},[setData]);
  const updateType=useCallback((id,patch)=>{if(!canWrite())return;setData(d=>({...d,types:d.types.map(t=>t.id===id?{...t,...patch}:t)}));},[setData]);
  const deleteType=useCallback(id=>{
    if(!canWrite())return{success:false};
    if(programmes.some(p=>p.typeId===id))return{success:false,error:"Cannot delete a category that still has programmes."};
    setData(d=>({...d,types:d.types.filter(t=>t.id!==id)}));return{success:true};
  },[canWrite,programmes,setData]);
  const moveType=useCallback((id,dir)=>{if(!canWrite())return;setData(d=>{const a=[...d.types];const i=a.findIndex(t=>t.id===id);const j=i+dir;if(j<0||j>=a.length)return d;[a[i],a[j]]=[a[j],a[i]];return{...d,types:a.map((t,x)=>({...t,order:x}))};});},[setData]);

  /* ── Programme CRUD ── */
  const addProgramme=useCallback(prog=>{
    if(!canWrite())return null;
    const p={...prog,id:prog.id||uid(),createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
    setData(d=>({...d,programmes:[p,...d.programmes]}));return p.id;
  },[setData]);
  const updateProgramme=useCallback((id,patch)=>{
    if(!canWrite())return;
    setData(d=>({...d,programmes:d.programmes.map(p=>p.id===id?{...p,...patch,updatedAt:new Date().toISOString()}:p)}));
  },[setData]);
  const deleteProgramme=useCallback(id=>{
    if(!isSuperAdminRole())return;
    setData(d=>({
      ...d,
      programmes:d.programmes.filter(p=>p.id!==id),
      batches:d.batches.filter(b=>b.programmeId!==id),
      applications:d.applications.filter(a=>a.programmeId!==id),
    }));
  },[setData]);
  const duplicateProgramme=useCallback(id=>{
    if(!canWrite())return null;
    const orig=programmes.find(p=>p.id===id);if(!orig)return null;
    const dup={...orig,id:uid(),title:orig.title+" (Copy)",published:false,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
    setData(d=>({...d,programmes:[dup,...d.programmes]}));return dup.id;
  },[programmes,setData]);

  /* ── Batch CRUD ── */
  const addBatch=useCallback(batch=>{
    if(!canWrite())return null;
    const b={...batch,id:batch.id||uid(),published:false,_adminClosed:false,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
    setData(d=>({...d,batches:[b,...d.batches]}));return b.id;
  },[setData]);
  const updateBatch=useCallback((id,patch)=>{
    if(!canWrite())return;
    setData(d=>({...d,batches:d.batches.map(b=>b.id===id?{...b,...patch,updatedAt:new Date().toISOString()}:b)}));
  },[setData]);
  const deleteBatch=useCallback(id=>{
    if(!isSuperAdminRole())return;
    setData(d=>({...d,batches:d.batches.filter(b=>b.id!==id),applications:d.applications.filter(a=>a.batchId!==id)}));
  },[setData]);
  const publishBatch=useCallback(id=>{if(!canWrite())return;setData(d=>({...d,batches:d.batches.map(b=>b.id===id?{...b,published:true,updatedAt:new Date().toISOString()}:b)}));},[setData]);
  const closeBatch=useCallback(id=>{if(!canWrite())return;setData(d=>({...d,batches:d.batches.map(b=>b.id===id?{...b,_adminClosed:true,updatedAt:new Date().toISOString()}:b)}));},[setData]);
  const openBatch=useCallback(id=>{
    if(!canWrite())return{success:false};
    const b=batches.find(x=>x.id===id);if(!b)return{success:false,error:"Batch not found."};
    if(b.applicationDeadline){const[y,m,dd]=b.applicationDeadline.split("-").map(Number);if(Date.now()>Date.UTC(y,m-1,dd,18,29,59))return{success:false,error:"Deadline has passed. Update the deadline before reopening."};}
    if(b.seats>0){const filled=applications.filter(a=>a.batchId===id&&a.status==="Approved").length;if(filled>=b.seats)return{success:false,error:"All seats are filled. Increase seats before reopening."};}
    setData(d=>({...d,batches:d.batches.map(x=>x.id===id?{...x,_adminClosed:false,updatedAt:new Date().toISOString()}:x)}));
    return{success:true};
  },[batches,applications,setData]);

  /* ── Applications ── */
  const hasApplied=useCallback((batchId,email)=>applications.some(a=>a.batchId===batchId&&a.email.toLowerCase()===email.toLowerCase()),[applications]);
  const addApplication=useCallback(appData=>{
    const batch=enrichedBatches.find(b=>b.id===appData.batchId);
    if(!batch)return{success:false,error:"Batch not found."};
    if(!["Open"].includes(batch._computedStatus))return{success:false,error:"This batch is not currently accepting applications."};
    if(hasApplied(appData.batchId,appData.email))return{success:false,error:"duplicate"};
    const app={...appData,id:"app_"+uid(),status:"Pending",appliedAt:new Date().toISOString()};
    setData(d=>({...d,applications:[app,...d.applications]}));return{success:true,id:app.id};
  },[enrichedBatches,hasApplied,setData]);
  const updateAppStatus=useCallback((id,status)=>{
    if(!canRead())return;
    setData(d=>({...d,applications:d.applications.map(a=>a.id===id?{...a,status,reviewedAt:new Date().toISOString()}:a)}));
  },[setData]);

  return{
    types,programmes,batches:enrichedBatches,rawBatches:batches,applications,
    isWriter:canWrite(), isReader:canRead(), isSuperAdmin:isSuperAdminRole(),
    addType,updateType,deleteType,moveType,
    addProgramme,updateProgramme,deleteProgramme,duplicateProgramme,
    addBatch,updateBatch,deleteBatch,publishBatch,closeBatch,openBatch,
    hasApplied,addApplication,updateAppStatus,
    batchFeeDisplay,batchStipendDisplay,computeBatchStatus,
  };
}

/* Re-export so existing pages that import from useProgrammeContentStore still compile */
export const KEY_FEATURE_LABELS=["Minor Project","Major Project","Certificate on Completion","Placement Material","Interview Practice Sessions","Career Guide & Mentorship"];
export const DEFAULT_TRACK_FEATURES=["Video Lessons & Live Classes","Browser Activities","Roadmaps & Study Guides","Quizzes & Assessments","Minor Project","Major Project","Certificate on Completion","Certificate with Verification ID","Placement Material","Resume Templates","Interview Practice Sessions","Portfolio Website + Showcase","AI Resume Builder","Career Guide & Mentorship"];
