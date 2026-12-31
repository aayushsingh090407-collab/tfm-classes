import {getApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getFirestore,collection,doc,getDocs,runTransaction} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const db=getFirestore(getApp());
let all={};

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const today=()=>new Date().toLocaleDateString('en-CA');

document.head.insertAdjacentHTML('beforeend','<style>nav button{font-size:.8rem;padding-left:2px;padding-right:2px}</style>');

pages.admin.Fees=()=>{loadFees();return '<h2>Pending Fees</h2><div id="fees">Loading...</div>'};

async function loadFees(){
 try{
  const snap=await getDocs(collection(db,'students'));
  all={};snap.forEach(d=>all[d.id]=d.data());
  const pending=Object.entries(all).filter(([,s])=>s.due>0).sort((a,b)=>String(a[1].dueDate).localeCompare(String(b[1].dueDate)));
  if(!$('fees'))return;
  $('fees').innerHTML=cards([['Pending Students',pending.length],['कुल Due','₹'+pending.reduce((t,[,s])=>t+s.due,0)]])+'<br>'+(pending.map(([id,s])=>
   `<div class="card"><b>${esc(s.name)}</b> (${s.studentId})<br>${s.cls} ${s.medium} • ${s.batch}<br><b>Due ₹${s.due}</b> • तारीख: ${s.dueDate} ${s.dueDate<today()?'⚠️ Overdue':''}
   <button class="btn" onclick="payForm('${id}')">Payment जोड़ें</button>
   <button class="btn" onclick="reminder('${id}')">WhatsApp Reminder</button>
   <div id="x${id}"></div></div>`).join('<br>')||empty('कोई Fee Pending नहीं है।'));
 }catch(err){alert('Fees नहीं खुली: '+err.code)}
}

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
  alert('Payment Save हो गया।');
  location.reload();
 }catch(err){alert('Save नहीं हुआ: '+err.message);btn.disabled=false}
};

window.reminder=id=>{
 const s=all[id];
 const text=`नमस्ते, ${s.name} की ₹${s.due} Fee बाकी है। Due Date: ${s.dueDate}। कृपया समय पर जमा करें।\n- TENSION FREE MATHEMATICS CLASSES, Hemra`;
 $('x'+id).innerHTML=`<br><textarea id="t${id}" rows="5">${esc(text)}</textarea><button class="btn" onclick="sendWA('${id}','mobile')">Student को भेजें</button><button class="btn" onclick="sendWA('${id}','parentMobile')">Parent को भेजें</button>`;
};

window.sendWA=(id,key)=>window.open('https://wa.me/91'+all[id][key]+'?text='+encodeURIComponent($('t'+id).value),'_blank');
