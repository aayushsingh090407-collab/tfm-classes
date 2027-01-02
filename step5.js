import {getApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getFirestore,collection,doc,getDocs,runTransaction,query,where,orderBy,limit,startAfter,getCountFromServer,getAggregateFromServer,sum} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const db=getFirestore(getApp()),students=collection(db,'students');
let all={},last=null;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const today=()=>new Date().toLocaleDateString('en-CA');

pages.admin.Fees=()=>{setTimeout(()=>loadFees(true));return '<h2>Pending Fees</h2><div id="sum"></div><br><input id="fq" placeholder="Student ID (या नाम के पहले 4 अक्षर)"><button class="btn" onclick="loadFees(true)">खोजें</button><br><div id="fees">Loading...</div><button class="btn" id="fnext" onclick="loadFees(false)" hidden>और देखें</button>'};

const card=([id,s])=>`<div class="card"><b>${esc(s.name)}</b> (${s.studentId})<br>${s.cls} ${s.medium} • ${s.batch}<br><b>Due ₹${s.due}</b> • तारीख: ${s.dueDate} ${s.dueDate<today()?'⚠️ Overdue':''}
<button class="btn" onclick="payForm('${id}')">Payment जोड़ें</button>
<button class="btn" onclick="reminder('${id}')">WhatsApp Reminder</button><div id="x${id}"></div></div>`;

window.loadFees=async reset=>{
 try{
  const q=$('fq').value.trim().toUpperCase();
  if(reset){all={};last=null;$('fees').innerHTML='Loading...'}
  const parts=q?[where('studentId','>=',q),where('studentId','<=',q+'\uf8ff')]:[where('dueDate','>',''),orderBy('dueDate'),...(last?[startAfter(last)]:[])];
  const snap=await getDocs(query(students,...parts,limit(50)));
  snap.forEach(d=>{if(d.data().due>0)all[d.id]=d.data()});
  last=snap.docs.at(-1);
  if(!$('fees'))return;
  $('fees').innerHTML=Object.entries(all).map(card).join('<br>')||empty('कोई Fee Pending नहीं है।');
  $('fnext').hidden=!!q||snap.size<50;
  if(reset&&!q){
   const [n,t]=await Promise.all([getCountFromServer(query(students,where('due','>',0))),getAggregateFromServer(students,{t:sum('due')})]);
   if($('sum'))$('sum').innerHTML=cards([['Pending Students',n.data().count],['कुल Due','₹'+t.data().t]]);
  }
 }catch(err){alert('Fees नहीं खुली: '+err.message)}
};

window.payForm=id=>{
 $('x'+id).innerHTML=`<br><form onsubmit="pay(event,'${id}')"><input name="amount" type="number" min="1" max="${all[id].due}" placeholder="जमा रकम" required><label>अगली Due Date (बाकी रहे तो)</label><input name="next" type="date"><button class="btn">Payment Save करें</button></form>`;
};
window.pay=async(e,id)=>{
 e.preventDefault();
 const f=e.target,amount=Number(f.elements.amount.value),next=f.elements.next.value,btn=f.querySelector('button');
 if(amount<all[id].due&&!next)return alert('अगली Due Date भरें।');
 if(!confirm(all[id].name+' से ₹'+amount+' जमा करें?'))return;
 btn.disabled=true;
 try{
  await runTransaction(db,async t=>{
   const ref=doc(db,'students',id),s=(await t.get(ref)).data();
   if(amount>s.due)throw new Error('रकम Due से ज़्यादा है।');
   t.update(ref,{paidFee:s.paidFee+amount,due:s.due-amount,dueDate:s.due-amount>0?next:''});
   t.set(doc(collection(db,'students',id,'payments')),{amount,date:today()});
  });
  alert('Payment Save हो गया।');location.reload();
 }catch(err){alert('Save नहीं हुआ: '+err.message);btn.disabled=false}
};
window.reminder=id=>{
 const s=all[id],text=`नमस्ते, ${s.name} की ₹${s.due} Fee बाकी है। Due Date: ${s.dueDate}। कृपया समय पर जमा करें।\n- TENSION FREE MATHEMATICS CLASSES, Hemra`;
 $('x'+id).innerHTML=`<br><textarea id="t${id}" rows="5">${esc(text)}</textarea><button class="btn" onclick="sendWA('${id}','mobile')">Student को भेजें</button><button class="btn" onclick="sendWA('${id}','parentMobile')">Parent को भेजें</button>`;
};
window.sendWA=(id,key)=>window.open('https://wa.me/91'+all[id][key]+'?text='+encodeURIComponent($('t'+id).value),'_blank');
