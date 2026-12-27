
let TLDRS={};
function tldrBlock(p){
  const t=TLDRS[String(p.id)];
  if(!t||(!t[0]&&!t[1]))return "";
  return `<div class="tldr-box"><span class="tldr-ko"><span class="tldr-badge">TL;DR</span>${esc(t[0]||t[1])}</span>${t[1]&&t[0]?`<span class="tldr-en">${esc(t[1])}</span>`:""}</div>`;
}
function loadTldrs(){
  return fetch("tldrs.json").then(r=>r.ok?r.json():{}).then(d=>{
    TLDRS=d||{};
    for(const p of papers){
      const t=TLDRS[String(p.id)];
      if(t)p.search+=" "+normalize((t[0]||"")+" "+(t[1]||""));
    }
    render();
  }).catch(()=>{});
}

"use strict";
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const esc = x => String(x ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;", "<":"&lt;", ">":"&gt;",'"':"&quot;", "'":"&#39;"})[c]);
const normalize = x => String(x).normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[‐‑–—-]/g," ").replace(/\s+/g," ").trim();
const collator = new Intl.Collator("en",{numeric:true, sensitivity:"base"});
const dateText = s => s ? new Date(s+"T12:00:00").toLocaleDateString("en-US",{weekday:"short", month:"short", day:"numeric"}) : "";
const fmt = n => n.toLocaleString("en-US");
const key = "aprl:wafr:2026";
const size = 24;
let papers, filtered, saved, timer;
const fields = {type:"Presentation", date:"Day", session:"Session", award:"Award", keywords:"Keyword", affiliations:"Institution", authors:"Author", terms:"Title term"};
const values = (p,k) => Array.isArray(p[k]) ? p[k] : p[k] ? [p[k]] : [];
const label = (k,v) => k==="date" ? dateText(v) : v;
const summary = (rows,k) => {
  const map = new Map();
  for(const p of rows) for(const v of new Set(values(p,k))) map.set(v,(map.get(v)||0)+1);
  return [...map].sort(([a,n],[b,m])=>m-n||collator.compare(a,b));
};
const stops = new Set("a an the of to and or with in out about from via for as by on into it its at that this their are is do can you how what when where not more using based towards toward through under over between study approach analysis new learning robot robots robotic robotics human interaction humanoid humanoids system systems data model models multi real time end autonomous vehicle vehicles driving traffic".split(" "));
function prepare(p) {
  p.search = normalize(Object.entries(p).filter(([k])=>k!=="url").map(([,v])=>v).flat().join(" "));
  p.terms = [...new Set((p.title.toLowerCase().match(/[\p{L}\d]+/gu)||[]).filter(w=>(w.length>=3||["3d","ai","rl","vr","ar"].includes(w)) && !stops.has(w) && !/^\d+$/.test(w)))];
  return p;
}
function backdrop(){
  let s = '<defs><linearGradient id="hue"><stop stop-color="#177bff" stop-opacity="0"/><stop offset=".42" stop-color="#12695e"/><stop offset="1" stop-color="#ff8724"/></linearGradient></defs>';
  for(let i=0; i<32; i++) {
    const t=i/31;
    s+=`<path d="M0,${178-108*t} C195,${225+78*t} 185,${-90+270*t} 370,${62+124*t} S565,${275-340*t} 660,${133-116*t}" fill="none" stroke="url(#hue)" stroke-width="1.1" opacity=".35"/>`;
  }
  $("#art").innerHTML=s;
}
function state(){
  const q = new URLSearchParams(location.search);
  q.set("tab",location.hash.slice(1)||"papers");
  return Object.fromEntries(q);
}
function change(patch={},replace=false,up=false){
  const u=new URL(location.href);
  for(const [k,v] of Object.entries(patch)){
    if(k==="tab") u.hash=v==="papers" ? "" : v;
    else if(v) u.searchParams.set(k,v);
    else u.searchParams.delete(k);
  }
  if(!("page" in patch))u.searchParams.delete("page");
  if(!replace)history.replaceState({scroll:scrollY},"",location.href);
  history[replace?"replaceState":"pushState"]({scroll:up?0:scrollY},"",u);
  render();
  if(up)$(matchMedia("(max-width:740px)").matches?".content":".tabs").scrollIntoView();
}
function reset(){
  change(Object.fromEntries(["q","order",...Object.keys(fields)].map(k=>[k,""])));
}
function notice(msg){
  clearTimeout(timer);
  $("#toast").textContent=msg;
  $("#toast").hidden=false;
  timer=setTimeout(()=>$("#toast").hidden=true,2200);
}
function makeFilters(){
  const options=[];
  for(const [k,title] of Object.entries(fields)){
    if(k==="terms") continue;
    const vals=summary(papers,k);
    if(vals.length<2 && k!=="award") continue;
    if(!vals.length)continue;
    if(k!=="type")vals.sort(([a],[b])=>collator.compare(a,b));
    options.push(`<label>${title}<select data-choice="${k}"><option value="">All · ${fmt(vals.length)}</option>${vals.map(([v,n])=>`<option value="${esc(v)}">${esc(label(k,v))} (${n})</option>`).join("")}</select></label>`);
  }
  $("#filters").innerHTML=options.join("");
}
function pick(k,v,text,css="tag"){
  return `<button class="${css}" data-field="${k}" data-value="${esc(v)}">${esc(text||v)}</button>`;
}
function paper(p){
  const isSaved=saved.has(p.id);
  const authors=p.authors.map(v=>pick("authors",v,v,"author")).join(", ");
  const details=(p.affiliations||[]).map(esc).join(" · ");
  const tags=(p.keywords||[]).map(v=>pick("keywords",v)).join("");
  const time=[dateText(p.date),p.time,p.room].filter(Boolean).join(" · ");
  const session=[p.code,p.session].filter(Boolean).join(" · ");
  return `<article class="paper">
  <div class="meta">${p.type?pick("type",p.type,p.type,"badge"):""}${p.award?pick("award",p.award,p.award,"badge award"):""}<span>${esc(time)}</span> <span>· #${esc(p.id)}</span></div>
  <button class="bookmark" data-save="${esc(p.id)}" aria-pressed="${isSaved}" aria-label="${isSaved?"Unsave":"Save"} paper ${esc(p.id)}"><svg width="18" height="18" viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4-6 4Z"/></svg></button>
  <h3>${esc(p.title)}</h3>
  <div class="authors">${authors}</div>
  ${tldrBlock(p)}
  ${details?`<p class="details">${details}</p>`:""}
  ${tags?`<div class="tags">${tags}</div>`:""}
  <div class="bottom">${session?pick("session",p.session,session,"link"):"<span></span>"}${p.url?`<a href="${esc(p.url)}" target="_blank" rel="noopener">${p.url.includes("doi.org/")?"DOI":"Source"} ↗</a>`:""}</div>
  </article>`;
}
function trends(){
  return [["keywords","Programme keywords"],["terms","Frequent title terms"],["affiliations","Institutions"],["authors","Authors"],["session","Sessions"],["type","Presentation types"]].map(([k,title])=>{
    const top=summary(filtered,k).slice(0,12);
    if(!top.length || (k==="type"&&top.length===1))return "";
    const description=k==="terms"?"Lowercase title words, excluding common terms.":"Exact labels as indexed.";
    return `<section class="chart"><h3>${title}</h3><p>${description} Counts show matching papers. Select a bar to browse.</p>${top.map(([v,n])=>`<button class="bar" style="--n:${100*n/top[0][1]}%" data-field="${k}" data-value="${esc(v)}"><span>${esc(v)}</span><b>${fmt(n)}</b></button>`).join("")}</section>`;
  }).join("");
}
function sessions(){
  const groups=new Map();
  for(const p of filtered){
    if(!p.session)continue;
    const id=JSON.stringify([p.date,p.code,p.session,p.room]);
    if(!groups.has(id))groups.set(id,[]);
    groups.get(id).push(p);
  }
  return [...groups.values()].map(rows=>{
    const p=rows[0];
    const times=rows.flatMap(r=>r.time?.match(/\d\d:\d\d/g)||[]).sort();
    const window=[dateText(p.date),[...new Set([times[0],times.at(-1)])].filter(Boolean).join("–"),p.room].filter(Boolean).join(" · ");
    return `<button class="block" data-field="session" data-value="${esc(p.session)}" data-date="${esc(p.date)}" data-code="${esc(p.code)}"><div class="label">${esc(window)}</div><h3>${esc([p.code,p.session].filter(Boolean).join(" · "))}</h3><p>${rows.length} ${rows.length===1?"paper":"papers"} →</p></button>`;
  }).join("") || '<p>No scheduled sessions for this selection.</p>';
}
function render(){
  const s=state();
  const list=!["sessions","trends"].includes(s.tab);
  const words=normalize(s.q||"").split(" ");
  filtered=papers.filter(p=>(s.tab!=="saved"||saved.has(p.id))&&words.every(w=>p.search.includes(w))&&
    Object.keys(fields).every(k=>!s[k]||values(p,k).includes(s[k])));
  if(list&&["title","author"].includes(s.order)){
    const get=p=>s.order==="title"?p.title:p.authors[0]||"";
    filtered.sort((a,b)=>collator.compare(get(a),get(b)));
  }
  const n=filtered.length, pages=Math.ceil(n/size);
  const page=Math.max(1,Math.min(pages,parseInt(s.page,10)||1));
  $$(".tabs button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.tab===s.tab));
  $$("[data-choice]").forEach(e=>e.value=s[e.dataset.choice]||"");
  $("#active").innerHTML=Object.entries(fields).filter(([k])=>s[k]).map(([k,name])=>pick(k,"",name+" · "+label(k,s[k])+" ×","chip")).join("");
  $("#saved").textContent=saved.size;
  if($("#query").value!==(s.q||""))$("#query").value=s.q||"";
  $("#order").value=s.order||"";
  $("#order").hidden=!list;
  $("#csv").disabled=!n;
  $("#total").innerHTML=`${fmt(n)} ${n===1?"paper":"papers"} <small>of ${fmt(papers.length)}</small>`;
  $("#results").innerHTML=!n?
    `<div class="empty"><h3>${s.tab==="saved"&&!saved.size?"No saved papers yet":"No matches"}</h3><p>${s.tab==="saved"&&!saved.size?"Select a bookmark on a paper to save it in this browser.":"Try fewer words or reset your filters."}</p><button class="link" id="again">${s.tab==="saved"&&!saved.size?"Browse papers":"Reset filters"}</button></div>`:
    s.tab==="trends"?trends():s.tab==="sessions"?sessions():filtered.slice((page-1)*size,page*size).map(paper).join("");
  $("#pages").innerHTML=list&&pages>1?`<button class="btn" data-page="${page-1}" ${page===1?"disabled":""}>← Prev</button><span>${page} / ${pages}</span><button class="btn" data-page="${page+1}" ${page===pages?"disabled":""}>Next →</button>`:"";
}
function exportCSV(){
  const cols=["id","title","authors","affiliations","session","code","date","time","room","type","keywords","award","url"].filter(k=>filtered.some(p=>p[k]));
  const quote=v=>'"'+v.replace(/^[=+\-@\t\r]/,"'$&").replace(/"/g,'""')+'"';
  const lines=filtered.map(p=>cols.map(k=>quote(values(p,k).join(" | "))).join(","));
  const url=URL.createObjectURL(new Blob(["\ufeff"+[cols.join(","),...lines].join("\r\n")],{type:"text/csv;charset=utf-8"}));
  const a=document.createElement("a");
  a.download="wafr2026.csv";
  a.href=url;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),3000);
}
function bind(){
  $("#toggle").onclick=e=>{
    const open=$("aside").classList.toggle("open");
    e.target.setAttribute("aria-expanded",open);
    e.target.textContent=open?"Hide filters −":"Show filters ＋";
  };
  $("#query").oninput=e=>change({q:e.target.value},true);
  $("#clear").onclick=reset;
  $("#order").onchange=e=>change({order:e.target.value});
  $("#filters").onchange=e=>change({[e.target.dataset.choice]:e.target.value});
  $("#csv").onclick=exportCSV;
  $("#share").onclick=async()=>{
    try{await navigator.clipboard.writeText(location.href);notice(state().tab==="saved"?"Link copied. Bookmarks stay on this device.":"Link copied");}
    catch{prompt("Copy this view link",location.href);}
  };
  document.addEventListener("click",e=>{
    const b=e.target.closest("button");
    if(!b)return;
    const d=b.dataset;
    if(b.id==="again")return state().tab==="saved"&&!saved.size?change({tab:"papers"}):reset();
    if(d.tab)return change({tab:d.tab});
    if(d.page)return change({page:d.page},false,true);
    if(d.field){
      const patch={[d.field]:d.value};
      if(d.value)patch.tab=state().tab==="saved"?"saved":"papers";
      if(d.date)patch.date=d.date;
      if(d.field==="session")patch.code=d.code||"";
      return change(patch,false,true);
    }
    if(d.save){
      const had=saved.has(d.save);
      if(had)saved.delete(d.save);else saved.add(d.save);
      try{localStorage.setItem(key,JSON.stringify([...saved]));notice(had?"Removed from saved":"Saved in this browser");}
      catch{notice("Storage unavailable. Changes last until reload.");}
      render();
      $$("[data-save]").find(el=>el.dataset.save===d.save)?.focus({preventScroll:true});
    }
  });
  history.scrollRestoration="manual";
  window.onpopstate=e=>{render();scrollTo(0,e.state?.scroll||0);};
}
async function start(){
  backdrop();
  const response=await fetch("data.json");
  if(!response.ok)throw Error(response.statusText);
  papers=(await response.json()).map(prepare);
  try{saved=new Set(JSON.parse(localStorage.getItem(key)||"[]").filter(id=>papers.some(p=>p.id===id)));}
  catch{saved=new Set();}
  const n=summary(papers,"session").length;
  $('[data-tab="sessions"]').hidden=!n;
  const stats=[[papers.length,"Papers"],[summary(papers,"authors").length,"Author names"],n?[n,"Sessions"]:[summary(papers,"affiliations").length,"Institutions"]];
  $("#stats").innerHTML=stats.map(([v,k])=>`<div><b>${fmt(v)}</b><small>${k}</small></div>`).join("");
  makeFilters();
  bind();
  render();
  loadTldrs();
}
start().catch(err=>{$("#total").textContent="Could not load papers. Reload to try again.";console.error(err);});
