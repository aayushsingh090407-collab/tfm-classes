import {getApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getFirestore,collection,query,where,getCountFromServer,getAggregateFromServer,sum} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const students=collection(getFirestore(getApp()),'students');
let turn=0;
const opt=(a,l)=>`<option value="">${l}</option>`+a.map(x=>`<option>${x}</option>`).join('');
const count=async f=>(await getCountFromServer(query(students,...f))).data().count;
const total=async k=>(await getAggregateFromServer(students,{t:sum(k)})).data().t;

document.head.insertAdjacentHTML('beforeend','<style>.bar{height:12px;background:#8884;border-radius:8px;margin:4px 0 10px;overflow:hidden}.bar i{display:block;height:100%;background:linear-gradient(90deg,#1d4ed8,#7c3aed)}</style>');

const chart=(title,rows,money='')=>{
 const max=Math.max(1,...rows.map(r=>r[1]));
 return '<br>'+empty(`<b>${title}</b><br>`+rows.map(([k,v])=>`${k}: <b>${money}${v.toLocaleString('en-IN')}</b><div class="bar"><i style="width:${v*100/max}%"></i></div>`).join(''));
};

window.drawDash=async()=>{
 const mine=++turn;
 try{
  const picked=[['cls',$('fc').value],['medium',$('fm').value],['batch',$('fb').value]].filter(x=>x[1]).map(([k,v])=>where(k,'==',v));
  const today=new Date().toLocaleDateString('en-CA');
  const [all,active,completed,fresh,paid,due]=await Promise.all([count(picked),count([...picked,where('status','==','Active')]),count([...picked,where('status','==','Completed')]),count([...picked,where('admissionDate','==',today)]),total('paidFee'),total('due')]);
  const groups=['11th Hindi','11th English','12th Hindi','12th English'];
  const byClass=await Promise.all(groups.map(g=>{const [c,m]=g.split(' ');return count([where('cls','==',c),where('medium','==',m)])}));
  const byBatch=await Promise.all(batches.map(b=>count([where('batch','==',b)])));
  if(mine!==turn||!$('dash'))return;
  $('dash').innerHTML=cards([['Total Students',all],['Active Students',active],['Completed',completed],['आज के Admission',fresh],['Fee Collection (कुल)','₹'+paid],['Pending Fees (कुल)','₹'+due]])
  +chart('Fees (कुल)',[['जमा',paid],['बाकी',due]],'₹')
  +chart('Class Wise (कुल)',groups.map((g,i)=>[g,byClass[i]]))
  +chart('Batch Wise (कुल)',batches.map((b,i)=>[b,byBatch[i]]));
 }catch(err){alert('Dashboard नहीं खुला: '+err.message)}
};

pages.admin.Dashboard=()=>{
 setTimeout(drawDash);
 return `<h2>Admin Dashboard</h2><select id="fc" onchange="drawDash()">${opt(['11th','12th'],'सभी Class')}</select><select id="fm" onchange="drawDash()">${opt(['Hindi','English'],'सभी Medium')}</select><select id="fb" onchange="drawDash()">${opt(batches,'सभी Batch')}</select><div id="dash">Loading...</div>`;
};
