const MON={jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,oct:9,nov:10,dec:11},NAMES=Object.keys(MON);
const COL={OBG:"#d81b60",Medicine:"#3949ab",Surgery:"#d32f2f",Ophthalmology:"#0288d1",ENT:"#8e24aa",Paediatrics:"#e65f00",Psychiatry:"#a67c00",Anaesthesiology:"#388e3c",Orthopaedics:"#8d5a44",Radiodiagnosis:"#6b7280",Dermatology:"#00897b"};
const col=d=>COL[d]||"#"+[...d].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7).toString(16).padStart(6,"0").slice(-6);
const $=id=>document.getElementById(id),P=n=>String(n).padStart(2,"0"),ds=d=>d.getFullYear()+"-"+P(d.getMonth()+1)+"-"+P(d.getDate());
const st=t=>{const m=/^(\d+)(?::(\d+))?\s*(AM|PM)?/.exec(t);if(!m)return 9999;let h=+m[1],p=m[3]||(/PM$/.test(t)?"PM":"AM");if(p=="PM"&&h<12)h+=12;if(p=="AM"&&h==12)h=0;return h*60+(+m[2]||0)};
const nk=n=>n.toLowerCase().replace(/^dr\.?\s*/,"").replace(/[^a-z]/g,""),nm=n=>n.replace(/^Dr\.?\s*/i,"Dr. ");
const M=window.MONTH,[Y,MO]=M.key.split("-"),MI=MON[MO],YM=Y+"-"+P(MI+1),DIM=new Date(+Y,MI+1,0).getDate(),ROOT="../../",MM=window.MONTHS||[];
const A=[];for(const d in M.D)for(const r of M.D[d])A.push({dt:YM+"-"+P(r[0]),time:r[1],s:st(r[1]),dept:d,topic:r[2],meth:r[3],fac:r[4]});
// Holiday = Mon-Sat with no published class (placeholder rows ignored)
const PUB=new Set(A.filter(r=>!/announced/.test(r.fac)).map(r=>r.dt)),HOL=[];
for(let d=1;d<=DIM;d++){const dt=YM+"-"+P(d);if(new Date(dt+"T00:00").getDay()&&!PUB.has(dt))HOL.push(dt)}
for(let i=A.length;i--;)if(HOL.includes(A[i].dt))A.splice(i,1);
const todayS=()=>ds(new Date());
const pm=new URLSearchParams(location.search).get("d")||"";
let cur=/^\d{4}-\d{2}-\d{2}$/.test(pm)?pm:todayS(),subj="",view="day";
if(cur.slice(0,7)!=YM)cur=YM+"-01";
function goDate(dt){if(dt.slice(0,7)==YM){cur=dt;render();return}const p=dt.slice(0,4)+"/"+NAMES[+dt.slice(5,7)-1];if(MM.some(m=>m.path==p))location.href=ROOT+p+"/?d="+dt}
const ix=MM.findIndex(m=>m.path==Y+"/"+MO),pv=ix>0?MM[ix-1]:0,nx2=ix>=0?MM[ix+1]:0;
$("mn").innerHTML=(pv?`<a href="${ROOT+pv.path}/">‹ ${pv.title}</a>`:"<span></span>")+"<span></span>"+(nx2?`<a href="${ROOT+nx2.path}/">${nx2.title} ›</a>`:"<span></span>");
function setView(v){view=v;$("tday").className="tab"+(v=="day"?" on":"");$("tall").className="tab"+(v=="all"?" on":"");$("dc").style.display=v=="day"?"flex":"none";$("tmon").className="tab"+(v=="months"?" on":"");$("q").parentNode.style.display=$("chips").style.display=v=="months"?"none":"flex";render()}
function shift(n){const d=new Date(cur+"T00:00");d.setDate(d.getDate()+n);goDate(ds(d))}
function build(){
 const subs=[...new Set(A.map(r=>r.dept))];
 $("chips").innerHTML="";
 ["All",...subs].forEach(s=>{const b=document.createElement("button");b.className="chip"+((s=="All"&&!subj)||s==subj?" on":"");b.textContent=s;if(s!="All")b.style.setProperty("--k",col(s));b.onclick=()=>{subj=s=="All"?"":s;build()};$("chips").appendChild(b)});
 const tf=$("tf"),c=tf.value,fm={};
 A.forEach(r=>r.fac.split(", ").forEach(n=>{if(!/announced/.test(n))fm[nk(n)]=fm[nk(n)]||nm(n)}));
 tf.innerHTML='<option value="">All teachers</option>'+Object.entries(fm).sort((a,b)=>a[1].slice(4).localeCompare(b[1].slice(4))).map(([k,n])=>`<option value="${k}">${n}</option>`).join("");
 tf.value=fm[c]?c:"";render()}
function fmt(d){return new Date(d+"T00:00").toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"})}
function render(){
 const q=$("q").value.toLowerCase(),t=$("tf").value,td=todayS();
 $("h1").textContent="📅 Class Schedule – "+M.title;document.title=M.title+" – Class Schedule";
if(view=="months"){$("dl").style.display="none";$("pend").textContent="";const L=$("list");L.innerHTML="";MM.forEach(m=>{const a=document.createElement("a");a.className="c";a.textContent="📅 "+m.title;a.href=ROOT+m.path+"/";if(m.path==Y+"/"+MO)a.onclick=e=>{e.preventDefault();setView("all")};L.appendChild(a)});return}
 const pn=Object.keys(M.D).filter(d=>M.D[d].every(r=>/announced/.test(r[4])));
 $("pend").textContent=pn.length?"⏳ Not yet published: "+pn.join(", "):"";
 $("dp").value=cur;$("dl").style.display=view=="day"?"block":"none";$("dl").textContent=fmt(cur)+(cur==td?" · Today":"")+(HOL.includes(cur)?" · 🎉 Holiday":"");
 let rows=A.filter(r=>(view=="all"||r.dt==cur)&&(!subj||r.dept==subj)&&(!t||r.fac.split(", ").some(n=>nk(n)==t))&&(!q||(r.topic+" "+r.fac).toLowerCase().includes(q)));
 if(view=="all"&&!subj&&!t&&!q)rows=rows.concat(HOL.map(d=>({dt:d,hol:1,s:-1,dept:""})));
 rows.sort((a,b)=>a.dt<b.dt?-1:a.dt>b.dt?1:a.s-b.s||a.dept.localeCompare(b.dept));
 const L=$("list");L.innerHTML="";
 if(!rows.length){L.innerHTML='<div class="empty">'+(view=="day"&&HOL.includes(cur)?"🎉 Holiday – no classes":view=="day"&&!new Date(cur+"T00:00").getDay()?"Sunday – weekly off":"No classes found")+'</div>';
  if(view=="day"){const nx=A.map(r=>r.dt).filter(d=>d>cur).sort()[0];if(nx){const b=document.createElement("button");b.className="nx";b.textContent="Jump to next class day: "+fmt(nx);b.onclick=()=>{cur=nx;render()};L.firstChild.append(document.createElement("br"),b)}}
  return}
 let last="";
 rows.forEach(r=>{
  if(view=="all"&&r.dt!=last){last=r.dt;const h=document.createElement("div");h.className="day"+(r.dt==td?" today":"");h.textContent=fmt(r.dt)+(r.dt==td?" · Today":"");L.appendChild(h)}
  const c=document.createElement("div");c.className="c";
  if(r.hol){c.style.setProperty("--k","var(--bd)");c.innerHTML='<div class="tp">🎉 Holiday – no classes</div>';L.appendChild(c);return}
  c.style.setProperty("--k",col(r.dept));
  c.innerHTML=`<div class="t"><span>🕐 ${r.time}${r.meth?" · "+r.meth:""}</span><span class="s">${r.dept}</span></div><div class="tp">${r.topic}</div><div class="tc">👨‍⚕️ ${r.fac}</div>`;
  L.appendChild(c)})}
$("tday").onclick=()=>setView("day");$("tall").onclick=()=>setView("all");$("tmon").onclick=()=>setView("months");
$("prev").onclick=()=>shift(-1);$("next").onclick=()=>shift(1);$("tdb").onclick=()=>goDate(todayS());
$("dp").onchange=e=>{if(e.target.value)goDate(e.target.value)};
$("q").oninput=render;$("tf").onchange=render;
build();setView("day");
