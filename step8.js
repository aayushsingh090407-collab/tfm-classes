import {getApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {getFirestore,collection,doc,getDoc,getDocs,addDoc,deleteDoc,query,where} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const db=getFirestore(getApp());
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const classList=['11th|Hindi','11th|English','12th|Hindi','12th|English'];
const label=t=>t==='all'?'सभी Students':t.replaceAll('|',' • ');
const card=n=>`<div class="card"><b>${esc(n.title)}</b><br>${esc(n.message).replace(/&#10;/g,'<br>')}<br><small>${n.date} • ${label(n.target)}</small></div>`;
const sorted=snap=>snap.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>b.time-a.time);

pages.admin.Notice=()=>{list();return `<h2>नया Notice</h2><form onsubmit="publish(event)">
<select name="title">${['Holiday Notice','Exam Notice','Fee Reminder','New Notes Uploaded','Class Timing Update','Important Notice'].map(x=>`<option>${x}</option>`).join('')}</select>
<textarea name="message" rows="4" placeholder="Notice लिखें" required></textarea>
<select name="cls"><option value="all">सभी Students</option>${classList.map(c=>`<option value="${c}">${label(c)}</option>`).join('')}</select>
<select name="batch"><option value="">सभी Batch</option>${batches.map(b=>`<option>${b}</option>`).join('')}</select>
<button class="btn">Publish करें</button></form><br><h2>पुराने Notice</h2><div id="notices">Loading...</div>`};

async function list(){
 try{
  const a=sorted(await getDocs(collection(db,'notices')));
  if($('notices'))$('notices').innerHTML=a.map(n=>card(n)+`<button class="btn" onclick="removeNotice('${n.id}')">हटाएँ</button>`).join('<br>')||empty('कोई Notice नहीं।');
 }catch(err){alert(err.message)}
}

window.publish=async e=>{
 e.preventDefault();
 const v=Object.fromEntries(new FormData(e.target));
 const target=v.cls!=='all'&&v.batch?v.cls+'|'+v.batch:v.cls;
 if(v.cls==='all'&&v.batch)return alert('Batch के लिए पहले Class चुनें।');
 if(!confirm(label(target)+' को Notice भेजें?'))return;
 const btn=e.target.querySelector('button');btn.disabled=true;
 try{
  await addDoc(collection(db,'notices'),{title:v.title,message:v.message.trim(),target,date:new Date().toLocaleDateString('en-CA'),time:Date.now()});
  alert('Notice publish हो गया।');show('Notice');
 }catch(err){alert(err.message);btn.disabled=false}
};

window.removeNotice=async id=>{
 if(!confirm('यह Notice हटाएँ?'))return;
 try{await deleteDoc(doc(db,'notices',id));show('Notice')}catch(err){alert(err.message)}
};

pages.student.Notice=()=>{mine();return '<h2>Notice Board</h2><div id="myNotices">Loading...</div>'};

async function mine(){
 const app=getApp('student'),user=getAuth(app).currentUser;
 if(!user)return;
 try{
  const sdb=getFirestore(app),s=(await getDoc(doc(sdb,'students',user.uid))).data();
  const c=s.cls+'|'+s.medium;
  const a=sorted(await getDocs(query(collection(sdb,'notices'),where('target','in',['all',c,c+'|'+s.batch]))));
  if($('myNotices'))$('myNotices').innerHTML=a.map(card).join('<br>')||empty('अभी कोई Notice नहीं।');
 }catch(err){alert('Notice नहीं खुले: '+err.code)}
}
