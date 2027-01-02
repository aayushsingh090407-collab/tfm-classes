import {initializeApp,getApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth,initializeAuth,inMemoryPersistence,createUserWithEmailAndPassword,onAuthStateChanged,signOut,deleteUser} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {getFirestore,collection,doc,getDocs,writeBatch,serverTimestamp,query,where} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const app=getApp(),auth=getAuth(app),db=getFirestore(app);
const second=initializeAuth(initializeApp(app.options,'second'),{persistence:inMemoryPersistence});
let list=[],current='Dashboard';

document.head.insertAdjacentHTML('beforeend','<style>select,textarea{width:100%;padding:12px;border:1px solid #dbe3f0;border-radius:10px;font:inherit;margin-bottom:12px;background:#fff}</style>');

const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const today=()=>new Date().toLocaleDateString('en-CA');
const sum=k=>list.reduce((a,s)=>a+(s[k]||0),0);
const row=s=>`<div class="card"><b>${esc(s.name)}</b> (${s.studentId})<br>Class ${s.cls} ${s.medium} • ${s.batch}<br>Course: ${esc(s.course)}<br>Mobile: ${s.mobile} • Parent: ${s.parentMobile}<br>Admission: ${s.admissionDate}<br>Fee ₹${s.totalFee} • Paid ₹${s.paidFee} • <b>Due ₹${s.due}</b></div>`;
const rows=a=>a.length?a.map(row).join('<br>'):empty('अभी कोई Student नहीं है।');
const options=a=>a.map(x=>`<option>${x}</option>`).join('');
const input=(name,label,extra='')=>`<input name="${name}" placeholder="${label}" required ${extra}>`;

async function load(mobile){list=mobile?(await getDocs(query(collection(db,'students'),where('mobile','==',mobile)))).docs.map(d=>d.data()):[]}

pages.admin.Dashboard=()=>'<h2>Admin Dashboard</h2>'+cards([['Total Students',list.length],['Active Students',list.filter(s=>s.status==='Active').length],['Completed',list.filter(s=>s.status==='Completed').length],['आज के Admission',list.filter(s=>s.admissionDate===today()).length],['Fee Collection','₹'+sum('paidFee')],['Pending Fees','₹'+sum('due')]]);

pages.admin.Students=()=>'<h2>All Students</h2><input placeholder="नाम या Student ID खोजें" oninput="findStudent(this.value)"><div id="found">'+rows(list)+'</div>';

window.findStudent=q=>{q=q.toLowerCase();$('found').innerHTML=rows(list.filter(s=>(s.name+' '+s.studentId).toLowerCase().includes(q)))};

pages.admin.Admission=()=>'<h2>नया Admission</h2><div id="result"></div><form onsubmit="admit(event)">'
+input('name','Student का पूरा नाम (English में)')
+input('mobile','Student Mobile (10 अंक)','type="tel" pattern="[6-9][0-9]{9}" maxlength="10"')
+input('parentMobile','Parent Mobile (10 अंक)','type="tel" pattern="[6-9][0-9]{9}" maxlength="10"')
+'<textarea name="address" placeholder="पूरा पता" required></textarea>'
+`<select name="cls">${options(['11th','12th'])}</select><select name="medium">${options(['Hindi','English'])}</select><select name="batch">${options(batches)}</select>`
+input('course','Course Name')
+input('totalFee','Total Course Fee','type="number" min="0"')
+input('paidFee','अभी जमा Fee (नहीं तो 0)','type="number" min="0"')
+'<label>अगली Due Date</label><input name="dueDate" type="date">'
+'<button class="btn" id="save">Admission Save करें</button></form>';

window.admit=async e=>{
 e.preventDefault();
 const form=e.target,v=Object.fromEntries(new FormData(form)),btn=$('save');
 v.name=v.name.trim().replace(/\s+/g,' ');
 v.totalFee=Number(v.totalFee);v.paidFee=Number(v.paidFee);v.due=v.totalFee-v.paidFee;
 const letters=v.name.replace(/[^a-z]/gi,'').toUpperCase();
 if(!letters)return alert('नाम English में लिखें।');
 if(v.due<0)return alert('जमा Fee, Total Fee से ज़्यादा है।');
 if(v.due>0&&!v.dueDate)return alert('अगली Due Date भरें।');
 btn.disabled=true;btn.textContent='Save हो रहा है...';
 try{
  await load(v.mobile);
  if(list.some(s=>s.name.toLowerCase()===v.name.toLowerCase()&&s.mobile===v.mobile))throw new Error('यह Student पहले से मौजूद है।');
  const chars='abcdefghjkmnpqrstuvwxyz23456789';
  const password=Array.from(crypto.getRandomValues(new Uint32Array(8)),n=>chars[n%chars.length]).join('');
  let user,id;
  for(let i=0;i<5&&!user;i++){
   id=letters.slice(0,4).padEnd(4,'X')+(1000+Math.floor(Math.random()*9000));
   try{user=(await createUserWithEmailAndPassword(second,id.toLowerCase()+'@tfm.local',password)).user}
   catch(err){if(err.code!=='auth/email-already-in-use')throw err}
  }
  if(!user)throw new Error('ID नहीं बनी, दोबारा Save करें।');
  try{
   const batch=writeBatch(db);
   batch.set(doc(db,'students',user.uid),{...v,studentId:id,admissionDate:today(),status:'Active',mustChangePassword:true,createdAt:serverTimestamp()});
   if(v.paidFee>0)batch.set(doc(collection(db,'students',user.uid,'payments')),{amount:v.paidFee,date:today()});
   await batch.commit();
  }catch(err){await deleteUser(user);throw err}
  await signOut(second);
  form.reset();
  $('result').innerHTML=`<div class="warn"><b>Admission हो गया!</b><br>Student ID: <b>${id}</b><br>Temporary Password: <b>${password}</b><br>इसे अभी लिख लें, दोबारा नहीं दिखेगा।</div>`;
  scrollTo(0,0);
  await load();
 }catch(err){alert(err.message)}
 btn.disabled=false;btn.textContent='Admission Save करें';
};

const oldFolder=window.openFolder;
window.openFolder=n=>{
 if(!n.startsWith('Class'))return oldFolder(n);
 const [,cls,medium]=n.split(' ');
 $('main').innerHTML=`<h2>${n}</h2><div class="grid">`+batches.map(b=>`<button class="card" onclick="openBatch('${cls}','${medium}','${b}')">📁 ${b} Batch</button>`).join('')+'</div>';
};
window.openBatch=(cls,medium,b)=>{
 $('main').innerHTML=`<h2>${cls} ${medium} • ${b}</h2>`+rows(list.filter(s=>s.cls===cls&&s.medium===medium&&s.batch===b));
};

onAuthStateChanged(auth,async user=>{
 if(!user||!['7bGO1FknjkUgZZ8xGMnQ8J5dfbF2','Viac1oX9G1SCIPS2gy1QCbkPgTS2'].includes(user.uid))return;
 try{await load();show(current)}catch(err){alert('Data नहीं खुला: '+err.code)}
});
$('nav').addEventListener('click',e=>{if(e.target.tagName==='BUTTON')current=e.target.textContent});
