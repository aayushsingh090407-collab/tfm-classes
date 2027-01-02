import {getApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {getFirestore,collection,doc,getDoc,getDocs,writeBatch,query,where} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const db=getFirestore(getApp());
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const today=()=>new Date().toLocaleDateString('en-CA');
const opt=a=>a.map(x=>`<option>${x}</option>`).join('');
const blank='-'.repeat(31);
const ref=(database,id,month)=>doc(database,'students',id,'attendance',month);
let sheetDate,records={};

document.head.insertAdjacentHTML('beforeend','<style>@media(max-width:799px){nav{overflow-x:auto}nav button{flex:1 0 auto}}</style>');

pages.admin.Attendance=()=>`<h2>Attendance</h2><select id="ac">${opt(['11th','12th'])}</select><select id="am">${opt(['Hindi','English'])}</select><select id="ab">${opt(batches)}</select>
<label>तारीख</label><input id="ad" type="date" value="${today()}" max="${today()}"><button class="btn" onclick="sheet()">Attendance लगाएँ</button>
<br><label>महीना</label><input id="mo" type="month" value="${today().slice(0,7)}"><button class="btn" onclick="report()">Monthly Report</button><br><div id="att"></div>`;

async function group(){
 const snap=await getDocs(query(collection(db,'students'),where('cls','==',$('ac').value),where('medium','==',$('am').value),where('batch','==',$('ab').value),where('status','==','Active')));
 return snap.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>a.name.localeCompare(b.name));
}
const monthOf=async(list,month)=>Promise.all(list.map(async s=>(await getDoc(ref(db,s.id,month))).data()?.d||blank));

window.sheet=async()=>{
 try{
  sheetDate=$('ad').value;
  if(!sheetDate)return alert('तारीख चुनें।');
  $('att').innerHTML='Loading...';
  const list=await group(),data=await monthOf(list,sheetDate.slice(0,7)),i=Number(sheetDate.slice(8))-1;
  records={};list.forEach((s,n)=>records[s.id]=data[n]);
  if(!list.length){$('att').innerHTML=empty('इस Batch में कोई Student नहीं है।');return}
  $('att').innerHTML=`<h2>${sheetDate}</h2><button class="btn" onclick="allPresent()">सब Present</button><br>`+list.map((s,n)=>`<div class="card"><b>${esc(s.name)}</b> (${s.studentId})<select data-id="${s.id}"><option value="">— चुनें —</option><option value="P" ${data[n][i]==='P'?'selected':''}>Present</option><option value="A" ${data[n][i]==='A'?'selected':''}>Absent</option></select></div>`).join('<br>')+'<button class="btn" onclick="saveAtt()">Save करें</button>';
 }catch(err){alert(err.message)}
};

window.allPresent=()=>document.querySelectorAll('#att select').forEach(x=>x.value='P');

window.saveAtt=async()=>{
 const marked=[...document.querySelectorAll('#att select')].filter(x=>x.value);
 if(!marked.length)return alert('किसी को Present या Absent चुनें।');
 const month=sheetDate.slice(0,7),i=Number(sheetDate.slice(8))-1;
 try{
  for(let n=0;n<marked.length;n+=400){
   const w=writeBatch(db);
   marked.slice(n,n+400).forEach(x=>{
    const id=x.dataset.id,old=records[id];
    records[id]=old.slice(0,i)+x.value+old.slice(i+1);
    w.set(ref(db,id,month),{month,d:records[id]});
   });
   await w.commit();
  }
  alert(marked.length+' Students की Attendance save हो गई।');
 }catch(err){alert('Save नहीं हुआ: '+err.message)}
};

const total=d=>{const p=d.split('P').length-1,a=d.split('A').length-1;return `Present: ${p} • Absent: ${a} • ${p+a?Math.round(p*100/(p+a)):0}%`};

window.report=async()=>{
 try{
  const month=$('mo').value;
  if(!month)return alert('महीना चुनें।');
  $('att').innerHTML='Loading...';
  const list=await group(),data=await monthOf(list,month);
  $('att').innerHTML=`<h2>Report ${month}</h2>`+(list.map((s,n)=>empty(`<b>${esc(s.name)}</b> (${s.studentId})<br>${total(data[n])}`)).join('<br>')||empty('कोई Student नहीं।'));
 }catch(err){alert(err.message)}
};

pages.student.Attendance=()=>{mine();return '<h2>मेरी Attendance</h2><div id="mine">Loading...</div>'};

async function mine(){
 const app=getApp('student'),user=getAuth(app).currentUser;
 if(!user)return;
 const months=(await getDocs(collection(getFirestore(app),'students',user.uid,'attendance'))).docs.map(d=>d.data()).filter(m=>m.d).sort((a,b)=>b.month.localeCompare(a.month));
 if($('mine'))$('mine').innerHTML=months.map(m=>empty(`<b>${m.month}</b><br>${total(m.d)}<br>`+[...m.d].map((v,i)=>v==='-'?'':`${i+1} तारीख: ${v==='P'?'Present':'Absent'}<br>`).reverse().join(''))).join('<br>')||empty('अभी कोई Record नहीं।');
}
