import {getApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getFirestore,collection,getDocs} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const db=getFirestore(getApp());
let all=[];
const opt=(a,label)=>`<option value="">${label}</option>`+a.map(x=>`<option>${x}</option>`).join('');

document.head.insertAdjacentHTML('beforeend','<style>.bar{height:12px;background:#8884;border-radius:8px;margin:4px 0 10px;overflow:hidden}.bar i{display:block;height:100%;border-radius:8px;background:linear-gradient(90deg,#1d4ed8,#7c3aed)}</style>');

const chart=(title,rows,money='')=>{
 const max=Math.max(1,...rows.map(r=>r[1]));
 return '<br>'+empty(`<b>${title}</b><br>`+(rows.map(([k,v])=>`${k}: <b>${money}${v.toLocaleString('en-IN')}</b><div class="bar"><i style="width:${v*100/max}%"></i></div>`).join('')||'कोई data नहीं'));
};

window.drawDash=()=>{
 const c=$('fc').value,m=$('fm').value,b=$('fb').value;
 const list=all.filter(s=>(!c||s.cls===c)&&(!m||s.medium===m)&&(!b||s.batch===b));
 const sum=k=>list.reduce((t,s)=>t+(s[k]||0),0);
 const group=key=>{const g={};list.forEach(s=>g[key(s)]=(g[key(s)]||0)+1);return Object.entries(g).sort()};
 const today=new Date().toLocaleDateString('en-CA');
 $('dash').innerHTML=cards([['Total Students',list.length],['Active Students',list.filter(s=>s.status==='Active').length],['Completed',list.filter(s=>s.status==='Completed').length],['आज के Admission',list.filter(s=>s.admissionDate===today).length],['Fee Collection','₹'+sum('paidFee')],['Pending Fees','₹'+sum('due')]])
 +chart('Fees',[['जमा',sum('paidFee')],['बाकी',sum('due')]],'₹')
 +chart('Class Wise Students',group(s=>s.cls+' '+s.medium))
 +chart('Batch Wise Students',group(s=>s.batch))
 +chart('महीने के Admission',group(s=>String(s.admissionDate).slice(0,7)).slice(-6));
};

async function load(){
 try{
  all=(await getDocs(collection(db,'students'))).docs.map(d=>d.data());
  if($('dash'))drawDash();
 }catch(err){alert('Dashboard नहीं खुला: '+err.message)}
}

pages.admin.Dashboard=()=>{
 load();
 return `<h2>Admin Dashboard</h2><select id="fc" onchange="drawDash()">${opt(['11th','12th'],'सभी Class')}</select><select id="fm" onchange="drawDash()">${opt(['Hindi','English'],'सभी Medium')}</select><select id="fb" onchange="drawDash()">${opt(batches,'सभी Batch')}</select><div id="dash">Loading...</div>`;
};
