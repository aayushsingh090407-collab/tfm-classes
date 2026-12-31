import {getApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {getFirestore,collection,doc,getDoc,getDocs,writeBatch} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const db=getFirestore(getApp());
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const today=()=>new Date().toLocaleDateString('en-CA');
const opt=a=>a.map(x=>`<option>${x}</option>`).join('');
let sheetDate;

document.head.insertAdjacentHTML('beforeend','<style>@media(max-width:799px){nav{overflow-x:auto}nav button{flex:1 0 auto;padding-left:8px!important;padding-right:8px!important}}</style>');

pages.admin.Attendance=()=>`<h2>Attendance</h2><select id="ac">${opt(['11th','12th'])}</select><select id="am">${opt(['Hindi','English'])}</select><select id="ab">${opt(batches)}</select>
<label>तारीख</label><input id="ad" type="date" value="${today()}" max="${today()}"><button class="btn" onclick="sheet()">Attendance लगाएँ</button>
<br><label>महीना</label><input id="mo" type="month" value="${today().slice(0,7)}"><button class="btn" onclick="report()">Monthly Report</button><br><div id="att"></div>`;

async function group(){
 const c=$('ac').value,m=$('am').value,b=$('ab').value;
 const snap=await getDocs(collection(db,'students'));
 return snap.docs.map(d=>({id:d.id,...d.data()})).filter(s=>s.cls===c&&s.medium===m&&s.batch===b&&s.status==='Active').sort((x,y)=>x.name.localeCompare(y.name));
}

window.sheet=async()=>{
 try{
  sheetDate=$('ad').value;
  if(!sheetDate)return alert('तारीख चुनें।');
  $('att').innerHTML='Loading...';
  const list=await group();
  const old=await Promise.all(list.map(s=>getDoc(doc(db,'students',s.id,'attendance',sheetDate))));
  if(!list.length){$('att').innerHTML=empty('इस Batch में कोई Student नहीं है।');return}
  $('att').innerHTML=`<h2>${sheetDate}</h2><button class="btn" onclick="allPresent()">सब Present</button><br>`+list.map((s,i)=>{
   const v=old[i].exists()?old[i].data().status:'';
   return `<div class="card"><b>${esc(s.name)}</b> (${s.studentId})<select data-id="${s.id}"><option value="">— चुनें —</option><option ${v==='Present'?'selected':''}>Present</option><option ${v==='Absent'?'selected':''}>Absent</option></select></div>`;
  }).join('<br>')+'<button class="btn" onclick="saveAtt()">Save करें</button>';
 }catch(err){alert(err.message)}
};

window.allPresent=()=>document.querySelectorAll('#att select').forEach(x=>x.value='Present');

window.saveAtt=async()=>{
 const marked=[...document.querySelectorAll('#att select')].filter(x=>x.value);
 if(!marked.length)return alert('किसी को Present या Absent चुनें।');
 try{
  const batch=writeBatch(db);
  marked.forEach(x=>batch.set(doc(db,'students',x.dataset.id,'attendance',sheetDate),{date:sheetDate,status:x.value}));
  await batch.commit();
  alert(marked.length+' Students की Attendance save हो गई।');
 }catch(err){alert('Save नहीं हुआ: '+err.message)}
};

const inMonth=async(database,id,month)=>(await getDocs(collection(database,'students',id,'attendance'))).docs.map(d=>d.data()).filter(a=>a.date.startsWith(month)).sort((a,b)=>a.date.localeCompare(b.date));
const total=a=>{const p=a.filter(x=>x.status==='Present').length;return `Present: ${p} • Absent: ${a.length-p} • ${a.length?Math.round(p*100/a.length):0}%`};

window.report=async()=>{
 try{
  const month=$('mo').value;
  if(!month)return alert('महीना चुनें।');
  $('att').innerHTML='Loading...';
  const list=await group();
  const data=await Promise.all(list.map(s=>inMonth(db,s.id,month)));
  $('att').innerHTML=`<h2>Report ${month}</h2>`+(list.map((s,i)=>empty(`<b>${esc(s.name)}</b> (${s.studentId})<br>${total(data[i])}`)).join('<br>')||empty('कोई Student नहीं।'));
 }catch(err){alert(err.message)}
};

pages.student.Attendance=()=>{mine();return '<h2>मेरी Attendance</h2><div id="mine">Loading...</div>'};

async function mine(){
 const app=getApp('student'),user=getAuth(app).currentUser;
 if(!user)return;
 const a=await inMonth(getFirestore(app),user.uid,'');
 if($('mine'))$('mine').innerHTML=empty(total(a)+'<br><br>'+(a.reverse().map(x=>`${x.date}: <b>${x.status}</b>`).join('<br>')||'अभी कोई Record नहीं।'));
}
