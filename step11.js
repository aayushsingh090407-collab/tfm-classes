import {getApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {getFirestore,collection,doc,getDocs,setDoc,writeBatch} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const db=getFirestore(getApp());
let info={},students=[];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const today=()=>new Date().toLocaleDateString('en-CA');

async function loadBatches(){
 info={};
 (await getDocs(collection(db,'batches'))).forEach(d=>info[d.id]=d.data());
 const names=[...new Set([...batches,...Object.keys(info)])].sort();
 batches.splice(0,batches.length,...names);
}
onAuthStateChanged(getAuth(getApp()),user=>{
 if(user&&['7bGO1FknjkUgZZ8xGMnQ8J5dfbF2','Viac1oX9G1SCIPS2gy1QCbkPgTS2'].includes(user.uid))loadBatches().catch(err=>alert(err.message));
});

window.openBatches=async()=>{
 $('main').innerHTML='<h2>Batch Management</h2>Loading...';
 try{
  await loadBatches();
  students=(await getDocs(collection(db,'students'))).docs.map(d=>({id:d.id,...d.data()}));
  const count=(b,s)=>students.filter(x=>x.batch===b&&x.status===s).length;
  $('main').innerHTML=`<h2>Batch Management</h2>
<form class="card" onsubmit="saveBatch(event)"><b>नया Batch / Date बदलें</b>
<input name="name" placeholder="Batch (जैसे 2028-29)" pattern="20[0-9]{2}-[0-9]{2}" required>
<label>Start Date</label><input name="start" type="date" required>
<label>End Date</label><input name="end" type="date" required>
<button class="btn">Save करें</button></form><br>`+batches.map(b=>{
   const i=info[b]||{};
   return `<div class="card"><b>${b}</b><br>Start: ${i.start||'तय नहीं'} • End: ${i.end||'तय नहीं'}${i.end&&i.end<today()&&count(b,'Active')?'<br>⚠️ End Date निकल चुकी है':''}<br>Active: <b>${count(b,'Active')}</b> • Completed: <b>${count(b,'Completed')}</b>
<button class="btn" onclick="editBatch('${b}')">Date बदलें</button>
<button class="btn" onclick="batchHistory('${b}')">Students / History</button>
<button class="btn" onclick="completeBatch('${b}')">Batch Complete करें</button><div id="h${b}"></div></div>`;
  }).join('<br>');
 }catch(err){alert(err.message)}
};

window.editBatch=b=>{
 const f=document.querySelector('#main form'),i=info[b]||{};
 f.elements.name.value=b;f.elements.start.value=i.start||'';f.elements.end.value=i.end||'';
 scrollTo(0,0);
};

window.saveBatch=async e=>{
 e.preventDefault();
 const v=Object.fromEntries(new FormData(e.target));
 if(v.end<=v.start)return alert('End Date, Start Date के बाद होनी चाहिए।');
 try{await setDoc(doc(db,'batches',v.name),{start:v.start,end:v.end});alert('Batch save हो गया।');openBatches()}
 catch(err){alert(err.message)}
};

window.batchHistory=b=>{
 $('h'+b).innerHTML='<br>'+(students.filter(s=>s.batch===b||(s.history||[]).some(h=>h.batch===b)).map(s=>`${esc(s.name)} (${s.studentId}) • ${s.cls} ${s.medium} • ${s.batch===b?s.status:'आगे '+s.batch+' में'}`).join('<br>')||'कोई Student नहीं।');
};

window.completeBatch=async b=>{
 const list=students.filter(s=>s.batch===b&&s.status==='Active');
 if(!list.length)return alert('इस Batch में कोई Active Student नहीं है।');
 if(!confirm(b+' के '+list.length+' Students (सभी Class और Medium) को Completed करें?'))return;
 try{
  const w=writeBatch(db);
  list.forEach(s=>w.update(doc(db,'students',s.id),{status:'Completed'}));
  await w.commit();
  alert('Batch Complete हो गया। Record सुरक्षित है।');location.reload();
 }catch(err){alert(err.message)}
};

const oldMore=pages.admin.More;
pages.admin.More=()=>'<button class="btn" onclick="openBatches()">📅 Batch Management</button><br>'+oldMore();
