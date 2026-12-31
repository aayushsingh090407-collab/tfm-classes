import {getApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getFirestore,collection,doc,getDocs,updateDoc,deleteDoc,runTransaction} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const db=getFirestore(getApp());
let all=[];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const opt=(a,v)=>a.map(x=>`<option ${x===v?'selected':''}>${x}</option>`).join('');
const load=async()=>{all=(await getDocs(collection(db,'students'))).docs.map(d=>({id:d.id,...d.data()}))};
const find=id=>all.find(s=>s.id===id);
const done=m=>{alert(m);location.reload()};
const run=async f=>{try{await f()}catch(err){alert('नहीं हुआ: '+err.message)}};

const card=s=>`<div class="card"><b>${esc(s.name)}</b> (${s.studentId}) • ${s.status}<br>${s.cls} ${s.medium} • ${s.batch}<br>Mobile: ${s.mobile} • Parent: ${s.parentMobile}<br>Fee ₹${s.totalFee} • Paid ₹${s.paidFee} • <b>Due ₹${s.due}</b>${(s.history||[]).map(h=>`<br><small>पहले: ${h.cls} ${h.medium} • ${h.batch} (बदला ${h.date})</small>`).join('')}
<button class="btn" onclick="editS('${s.id}')">✏️ Edit</button>
${s.cls==='11th'&&s.status==='Active'?`<button class="btn" onclick="promoteS('${s.id}')">⬆️ 12th में Promote</button>`:''}
<button class="btn" onclick="statusS('${s.id}')">${s.status==='Active'?'🎓 Batch Complete':'↩️ फिर Active'}</button>
<button class="btn" onclick="deleteS('${s.id}')">🗑️ Delete</button><div id="e${s.id}"></div></div>`;

window.findStudent=()=>{
 const q=$('q').value.toLowerCase(),st=$('st').value;
 $('found').innerHTML=all.filter(s=>(st==='All'||s.status===st)&&(s.name+' '+s.studentId).toLowerCase().includes(q)).map(card).join('<br>')||empty('कोई Student नहीं।');
};
pages.admin.Students=()=>{run(async()=>{await load();if($('q'))findStudent()});return `<h2>All Students</h2><input id="q" placeholder="नाम या ID खोजें" oninput="findStudent()"><select id="st" onchange="findStudent()">${opt(['Active','Completed','All'],'Active')}</select><div id="found">Loading...</div>`};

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
 await load();
 $('main').innerHTML=`<h2>${cls} ${medium} • ${batch}</h2>`+(all.filter(s=>s.cls===cls&&s.medium===medium&&s.batch===batch&&s.status==='Active').map(s=>empty(`<b>${esc(s.name)}</b> (${s.studentId})<br>Due ₹${s.due}`)).join('<br>')||empty('कोई Active Student नहीं।'));
});

pages.admin.More=()=>{run(async()=>{
 await load();
 const count=key=>{const c={};all.filter(s=>s.status==='Active').forEach(s=>c[key(s)]=(c[key(s)]||0)+1);return Object.entries(c).sort().map(([k,n])=>`${k}: <b>${n}</b>`).join('<br>')||'कोई नहीं'};
 if($('rep'))$('rep').innerHTML=empty('<b>Class Wise</b><br>'+count(s=>s.cls+' '+s.medium))+'<br>'+empty('<b>Batch Wise</b><br>'+count(s=>s.batch+' • '+s.cls+' '+s.medium));
});return '<h2>Reports</h2><div id="rep">Loading...</div>'};
