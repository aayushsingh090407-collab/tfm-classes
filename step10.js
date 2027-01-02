import {getApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getFirestore,collection,doc,getDocs,updateDoc,deleteDoc,runTransaction,query,where,orderBy,limit,startAfter,getCountFromServer} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const db=getFirestore(getApp()),students=collection(db,'students');
let all=[],last=null,timer,turn=0;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const opt=(a,v)=>a.map(x=>`<option ${x===v?'selected':''}>${x}</option>`).join('');
const find=id=>all.find(s=>s.id===id);
const done=m=>{alert(m);location.reload()};
const run=async f=>{try{await f()}catch(err){alert('नहीं हुआ: '+err.message)}};
const rows=snap=>snap.docs.map(d=>({id:d.id,...d.data()}));

const card=s=>`<div class="card"><b>${esc(s.name)}</b> (${s.studentId}) • ${s.status}<br>${s.cls} ${s.medium} • ${s.batch}<br>Mobile: ${s.mobile} • Parent: ${s.parentMobile}<br>Fee ₹${s.totalFee} • Paid ₹${s.paidFee} • <b>Due ₹${s.due}</b>${(s.history||[]).map(h=>`<br><small>पहले: ${h.cls} ${h.medium} • ${h.batch} (बदला ${h.date})</small>`).join('')}
<button class="btn" onclick="editS('${s.id}')">✏️ Edit</button>
${s.cls==='11th'&&s.status==='Active'?`<button class="btn" onclick="promoteS('${s.id}')">⬆️ 12th में Promote</button>`:''}
<button class="btn" onclick="statusS('${s.id}')">${s.status==='Active'?'🎓 Batch Complete':'↩️ फिर Active'}</button>
<button class="btn" onclick="deleteS('${s.id}')">🗑️ Delete</button><div id="e${s.id}"></div></div>`;

async function page(reset){
 const mine=++turn,q=$('q').value.trim().toUpperCase();
 if(reset){all=[];last=null}
 const parts=q?[where('studentId','>=',q),where('studentId','<=',q+'\uf8ff')]:[orderBy('name'),...(last?[startAfter(last)]:[])];
 const snap=await getDocs(query(students,...parts,limit(50)));
 if(mine!==turn||!$('found'))return;
 all=all.concat(rows(snap));last=snap.docs.at(-1);
 $('found').innerHTML=all.map(card).join('<br>')||empty('कोई Student नहीं।');
 $('next').hidden=!!q||snap.size<50;
}
window.findStudent=()=>{clearTimeout(timer);timer=setTimeout(()=>run(()=>page(true)),500)};
window.moreStudents=()=>run(()=>page(false));
pages.admin.Students=()=>{setTimeout(()=>run(()=>page(true)));return '<h2>All Students</h2><input id="q" placeholder="Student ID या नाम के पहले 4 अक्षर" oninput="findStudent()"><div id="found">Loading...</div><button class="btn" id="next" onclick="moreStudents()" hidden>और देखें</button>'};

window.editS=id=>{
 const s=find(id),inp=(n,l)=>`<label>${l}</label><input name="${n}" value="${esc(s[n])}" required>`,sel=(n,a)=>`<select name="${n}">${opt(a,s[n])}</select>`;
 $('e'+id).innerHTML=`<form onsubmit="saveS(event,'${id}')">${inp('name','नाम')}${inp('mobile','Mobile')}${inp('parentMobile','Parent Mobile')}${inp('address','पता')}${inp('course','Course')}${sel('cls',['11th','12th'])}${sel('medium',['Hindi','English'])}${sel('batch',batches)}<button class="btn">Save करें</button></form>`;
};
window.saveS=(e,id)=>{
 e.preventDefault();
 const v=Object.fromEntries(new FormData(e.target));
 if(![v.mobile,v.parentMobile].every(m=>/^[6-9]\d{9}$/.test(m)))return alert('Mobile 10 अंक का सही number भरें।');
 run(async()=>{await updateDoc(doc(db,'students',id),v);done('बदलाव save हो गया।')});
};
window.statusS=id=>{
 const status=find(id).status==='Active'?'Completed':'Active';
 if(confirm('Status '+status+' करें?'))run(async()=>{await updateDoc(doc(db,'students',id),{status});done('हो गया।')});
};
window.promoteS=id=>{
 $('e'+id).innerHTML=`<form onsubmit="savePromote(event,'${id}')"><label>12th का Batch</label><select name="batch">${opt(batches,find(id).batch)}</select><input name="fee" type="number" min="0" placeholder="12th की Course Fee" required><label>Due Date</label><input name="dueDate" type="date" required><button class="btn">Promote करें</button></form>`;
};
window.savePromote=(e,id)=>{
 e.preventDefault();
 const v=Object.fromEntries(new FormData(e.target)),fee=Number(v.fee);
 if(!confirm('12th में Promote करें? पुराना Due नई Fee में जुड़ा रहेगा।'))return;
 run(async()=>{
  await runTransaction(db,async t=>{
   const ref=doc(db,'students',id),s=(await t.get(ref)).data();
   if(s.cls!=='11th')throw new Error('यह पहले ही Promote हो चुका है।');
   const due=s.due+fee;
   t.update(ref,{cls:'12th',batch:v.batch,totalFee:s.totalFee+fee,originalFee:(s.originalFee??s.totalFee)+fee,due,dueDate:due>0?v.dueDate:'',history:[...(s.history||[]),{cls:s.cls,medium:s.medium,batch:s.batch,date:new Date().toLocaleDateString('en-CA')}]});
  });
  done('Promote हो गया।');
 });
};
window.deleteS=id=>{
 const s=find(id);
 if(prompt('इससे Fee और Attendance हमेशा के लिए मिट जाएगी। पक्का हो तो Student ID लिखें: '+s.studentId)!==s.studentId)return;
 run(async()=>{
  for(const sub of ['payments','attendance'])for(const d of (await getDocs(collection(db,'students',id,sub))).docs)await deleteDoc(d.ref);
  await deleteDoc(doc(db,'students',id));
  done('Student delete हो गया।');
 });
};
window.openBatch=(cls,medium,batch)=>run(async()=>{
 const list=rows(await getDocs(query(students,where('cls','==',cls),where('medium','==',medium),where('batch','==',batch),where('status','==','Active'))));
 $('main').innerHTML=`<h2>${cls} ${medium} • ${batch}</h2>`+(list.map(s=>empty(`<b>${esc(s.name)}</b> (${s.studentId})<br>Due ₹${s.due}`)).join('<br>')||empty('कोई Active Student नहीं।'));
});

const count=async(...f)=>(await getCountFromServer(query(students,...f))).data().count;
pages.admin.More=()=>{run(async()=>{
 const groups=['11th Hindi','11th English','12th Hindi','12th English'];
 const byClass=await Promise.all(groups.map(g=>{const [c,m]=g.split(' ');return count(where('cls','==',c),where('medium','==',m),where('status','==','Active'))}));
 const byBatch=await Promise.all(batches.map(b=>count(where('batch','==',b),where('status','==','Active'))));
 const list=(names,n)=>names.map((k,i)=>`${k}: <b>${n[i]}</b>`).join('<br>');
 if($('rep'))$('rep').innerHTML=empty('<b>Class Wise</b><br>'+list(groups,byClass))+'<br>'+empty('<b>Batch Wise</b><br>'+list(batches,byBatch));
});return '<h2>Reports</h2><div id="rep">Loading...</div>'};
