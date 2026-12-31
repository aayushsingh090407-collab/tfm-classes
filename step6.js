import {getApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {getFirestore,doc,getDoc,runTransaction} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const db=getFirestore(getApp());
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

const oldPayForm=window.payForm;
window.payForm=id=>{
 oldPayForm(id);
 $('x'+id).insertAdjacentHTML('beforeend',`<br><form onsubmit="giveOffer(event,'${id}')"><b>🎁 Offer / Discount</b><input name="title" placeholder="Offer का नाम (जैसे New Year Offer)" required><select name="type"><option value="rs">₹ रकम</option><option value="pct">% प्रतिशत</option></select><input name="value" type="number" min="1" placeholder="कितनी छूट" required><button class="btn">Offer लगाएँ</button></form>`);
};

window.giveOffer=async(e,id)=>{
 e.preventDefault();
 const f=e.target,title=f.elements.title.value.trim(),type=f.elements.type.value,value=Number(f.elements.value.value),btn=f.querySelector('button');
 btn.disabled=true;
 try{
  const ref=doc(db,'students',id);
  const calc=s=>type==='pct'?Math.round((s.originalFee??s.totalFee)*value/100):value;
  const s=(await getDoc(ref)).data(),off=calc(s);
  if(off<1||off>s.due)throw new Error('छूट Due (₹'+s.due+') से ज़्यादा नहीं हो सकती।');
  if(!confirm(s.name+' को ₹'+off+' की छूट दें?')){btn.disabled=false;return}
  await runTransaction(db,async t=>{
   const n=(await t.get(ref)).data();
   if(off>n.due)throw new Error('Due बदल गया है, दोबारा कोशिश करें।');
   t.update(ref,{originalFee:n.originalFee??n.totalFee,totalFee:n.totalFee-off,due:n.due-off,dueDate:n.due-off>0?n.dueDate:'',discount:(n.discount||0)+off,offers:[...(n.offers||[]),{title,amount:off,date:new Date().toLocaleDateString('en-CA')}]});
  });
  alert('Offer लग गया।');
  location.reload();
 }catch(err){alert(err.message);btn.disabled=false}
};

const oldFees=pages.student.Fees;
pages.student.Fees=()=>{showOffers();return oldFees()+'<div id="offers"></div>'};

async function showOffers(){
 const app=getApp('student'),user=getAuth(app).currentUser;
 if(!user)return;
 const s=(await getDoc(doc(getFirestore(app),'students',user.uid))).data();
 if($('offers')&&s.offers)$('offers').innerHTML='<br>'+empty('<b>🎁 आपके Offer</b><br>असली Fee: ₹'+s.originalFee+'<br>'+s.offers.map(o=>`${esc(o.title)}: ₹${o.amount} की छूट (${o.date})`).join('<br>'));
}
