import {getApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {getFirestore,collection,doc,getDoc,getDocs,setDoc,deleteDoc,query,where,Bytes} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const db=getFirestore(getApp()),PART=700000,MAX=5*1024*1024;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const sorted=snap=>snap.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>b.time-a.time);
let folder,target,files={};

const card=(m,student)=>{files[m.id]=m;return `<div class="card"><small>${esc(m.type)} • ${esc(m.subject)} • ${esc(m.chapter)}</small><br><b>${esc(m.title)}</b><br><small>${m.date}</small>${m.link?`<br><a href="${esc(m.link)}" target="_blank" rel="noopener">🔗 Link खोलें</a>`:''}${m.parts?`<button class="btn" onclick="getPdf('${m.id}',${student})">📄 PDF लाएँ</button><div id="f${m.id}"></div>`:''}</div>`};

window.openMaterial=name=>{
 folder=name;
 const [cls,medium]=name.split(' ');
 target=cls+'|'+medium;
 $('main').innerHTML=`<h2>${name}</h2><form onsubmit="addMaterial(event)">
<select name="type">${['PDF Notes','Video Lecture','Homework','Important Information','Exam Material','Study Document','Class Notice'].map(x=>`<option>${x}</option>`).join('')}</select>
<input name="subject" placeholder="Subject" value="Mathematics" required>
<input name="chapter" placeholder="Chapter" required>
<input name="title" placeholder="Title" required>
<label>PDF चुनें (5 MB तक)</label><input id="pdf" type="file" accept="application/pdf">
<input name="link" type="url" placeholder="Video link (ज़रूरी नहीं)">
<button class="btn" id="add">Upload करें</button></form><br><div id="materials">Loading...</div>`;
 list();
};

async function list(){
 try{
  const a=sorted(await getDocs(query(collection(db,'materials'),where('target','==',target))));
  if($('materials'))$('materials').innerHTML=a.map(m=>card(m,false)+`<button class="btn" onclick="removeMaterial('${m.id}')">हटाएँ</button>`).join('<br>')||empty('यह Folder अभी खाली है।');
 }catch(err){alert(err.message)}
}

window.addMaterial=async e=>{
 e.preventDefault();
 const v=Object.fromEntries(new FormData(e.target)),file=$('pdf').files[0],btn=$('add');
 if(v.link&&!v.link.startsWith('https://'))return alert('Link https:// से शुरू होना चाहिए।');
 if(file&&file.type!=='application/pdf')return alert('सिर्फ़ PDF चुनें।');
 if(file&&file.size>MAX)return alert('PDF 5 MB से बड़ी है। पहले compress करें।');
 btn.disabled=true;
 const ref=doc(collection(db,'materials'));
 let done=0;
 try{
  const data=file?new Uint8Array(await file.arrayBuffer()):null;
  const parts=data?Math.ceil(data.length/PART):0;
  for(;done<parts;done++){
   btn.textContent=`Upload हो रहा है ${done+1}/${parts}...`;
   await setDoc(doc(ref,'chunks',String(done)),{data:Bytes.fromUint8Array(data.slice(done*PART,(done+1)*PART))});
  }
  await setDoc(ref,{...v,target,parts,date:new Date().toLocaleDateString('en-CA'),time:Date.now()});
  alert('Upload हो गया।');openMaterial(folder);
 }catch(err){
  for(let i=0;i<done;i++)await deleteDoc(doc(ref,'chunks',String(i)));
  alert('Upload नहीं हुआ: '+err.message);btn.disabled=false;btn.textContent='Upload करें';
 }
};

window.removeMaterial=async id=>{
 if(!confirm('यह Material हटाएँ?'))return;
 try{
  for(let i=0;i<(files[id].parts||0);i++)await deleteDoc(doc(db,'materials',id,'chunks',String(i)));
  await deleteDoc(doc(db,'materials',id));openMaterial(folder);
 }catch(err){alert(err.message)}
};

window.getPdf=async(id,student)=>{
 const box=$('f'+id),m=files[id],data=[];
 const source=student?getFirestore(getApp('student')):db;
 try{
  for(let i=0;i<m.parts;i++){
   box.textContent=`Download हो रहा है ${i+1}/${m.parts}...`;
   data.push((await getDoc(doc(source,'materials',id,'chunks',String(i)))).data().data.toUint8Array());
  }
  const url=URL.createObjectURL(new Blob(data,{type:'application/pdf'}));
  box.innerHTML=`<a class="btn" href="${url}" download="${esc(m.title)}.pdf">⬇️ Save करके खोलें</a>`;
 }catch(err){box.textContent='PDF नहीं खुली: '+err.message}
};

pages.student.Material=()=>{mine();return '<h2>Study Material</h2><div id="myMaterial">Loading...</div>'};

async function mine(){
 const app=getApp('student'),user=getAuth(app).currentUser;
 if(!user)return;
 try{
  const sdb=getFirestore(app),s=(await getDoc(doc(sdb,'students',user.uid))).data();
  const a=sorted(await getDocs(query(collection(sdb,'materials'),where('target','==',s.cls+'|'+s.medium))));
  if($('myMaterial'))$('myMaterial').innerHTML=a.map(m=>card(m,true)).join('<br>')||empty('अभी कोई Material नहीं।');
 }catch(err){alert('Material नहीं खुला: '+err.code)}
}
