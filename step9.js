import {getApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {getFirestore,collection,doc,getDoc,getDocs,addDoc,deleteDoc,query,where} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const db=getFirestore(getApp());
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const card=m=>`<div class="card"><small>${esc(m.type)} • ${esc(m.subject)} • ${esc(m.chapter)}</small><br><b>${esc(m.title)}</b><br><small>${m.date}</small>${m.link?`<br><a href="${esc(m.link)}" target="_blank" rel="noopener">📄 खोलें / Download</a>`:''}</div>`;
const sorted=snap=>snap.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>b.time-a.time);
let folder,target;

window.openMaterial=name=>{
 folder=name;
 const [cls,medium]=name.split(' ');
 target=cls+'|'+medium;
 $('main').innerHTML=`<h2>${name}</h2><form onsubmit="addMaterial(event)">
<select name="type">${['PDF Notes','Video Lecture','Homework','Important Information','Exam Material','Study Document','Class Notice'].map(x=>`<option>${x}</option>`).join('')}</select>
<input name="subject" placeholder="Subject" value="Mathematics" required>
<input name="chapter" placeholder="Chapter" required>
<input name="title" placeholder="Title" required>
<input name="link" type="url" placeholder="Drive / YouTube link (ज़रूरी नहीं)">
<button class="btn">Add करें</button></form><br><div id="materials">Loading...</div>`;
 list();
};

async function list(){
 try{
  const a=sorted(await getDocs(query(collection(db,'materials'),where('target','==',target))));
  if($('materials'))$('materials').innerHTML=a.map(m=>card(m)+`<button class="btn" onclick="removeMaterial('${m.id}')">हटाएँ</button>`).join('<br>')||empty('यह Folder अभी खाली है।');
 }catch(err){alert(err.message)}
}

window.addMaterial=async e=>{
 e.preventDefault();
 const v=Object.fromEntries(new FormData(e.target)),btn=e.target.querySelector('button');
 if(v.link&&!v.link.startsWith('https://'))return alert('Link https:// से शुरू होना चाहिए।');
 btn.disabled=true;
 try{
  await addDoc(collection(db,'materials'),{...v,target,date:new Date().toLocaleDateString('en-CA'),time:Date.now()});
  openMaterial(folder);
 }catch(err){alert(err.message);btn.disabled=false}
};

window.removeMaterial=async id=>{
 if(!confirm('यह Material हटाएँ?'))return;
 try{await deleteDoc(doc(db,'materials',id));openMaterial(folder)}catch(err){alert(err.message)}
};

pages.student.Material=()=>{mine();return '<h2>Study Material</h2><div id="myMaterial">Loading...</div>'};

async function mine(){
 const app=getApp('student'),user=getAuth(app).currentUser;
 if(!user)return;
 try{
  const sdb=getFirestore(app),s=(await getDoc(doc(sdb,'students',user.uid))).data();
  const a=sorted(await getDocs(query(collection(sdb,'materials'),where('target','==',s.cls+'|'+s.medium))));
  if($('myMaterial'))$('myMaterial').innerHTML=a.map(card).join('<br>')||empty('अभी कोई Material नहीं।');
 }catch(err){alert('Material नहीं खुला: '+err.code)}
}
