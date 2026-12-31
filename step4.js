import {initializeApp,getApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth,initializeAuth,browserSessionPersistence,signInWithEmailAndPassword,onAuthStateChanged,updatePassword,signOut} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {getFirestore,doc,getDoc,getDocs,collection,updateDoc} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const app=getApp(),adminAuth=getAuth(app);
const sApp=initializeApp(app.options,'student');
const auth=initializeAuth(sApp,{persistence:browserSessionPersistence}),db=getFirestore(sApp);
let me,payments=[];

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const passForm='<form onsubmit="changePass(event)"><input id="n1" type="password" placeholder="नया Password (कम से कम 8)" minlength="8" required><input id="n2" type="password" placeholder="नया Password दोबारा" minlength="8" required><button class="btn">Password बदलें</button></form>';

pages.student={
 Profile:()=>'<h2>मेरा Profile</h2>'+empty(`<b>${esc(me.name)}</b><br>Student ID: ${me.studentId}<br>Class ${me.cls} ${me.medium} • ${me.batch}<br>Course: ${esc(me.course)}<br>Mobile: ${me.mobile}<br>Parent: ${me.parentMobile}<br>पता: ${esc(me.address)}<br>Admission: ${me.admissionDate}`),
 Fees:()=>'<h2>मेरी Fees</h2>'+cards([['Total Fee','₹'+me.totalFee],['Paid','₹'+me.paidFee],['Due','₹'+me.due]])+'<br>'+empty('अगली Due Date: '+(me.due>0?esc(me.dueDate):'कोई Due नहीं')+'<br><br><b>Payment History</b><br>'+(payments.map(p=>`${p.date}: ₹${p.amount}`).join('<br>')||'कोई Payment नहीं')),
 Password:()=>'<h2>Password बदलें</h2>'+passForm
};

$('email').type='text';
$('email').placeholder='Email (Admin) या Student ID';
document.querySelector('#login .warn').textContent='Admin / Student Login';

$('form').onsubmit=async e=>{
 e.preventDefault();
 const name=$('email').value.trim(),pass=$('pass').value,isStudent=!name.includes('@');
 $('msg').textContent='Login हो रहा है...';$('go').disabled=true;
 try{
  await signInWithEmailAndPassword(isStudent?auth:adminAuth,isStudent?name.toLowerCase()+'@tfm.local':name,pass);
  if(isStudent)$('msg').textContent='';
 }catch(err){$('msg').textContent='Login नहीं हुआ। ID और Password जाँचें। ('+err.code+')'}
 $('go').disabled=false;
};

$('out').onclick=async()=>{await signOut(auth.currentUser?auth:adminAuth);location.reload()};

onAuthStateChanged(auth,async user=>{
 if(!user)return;
 try{
  const snap=await getDoc(doc(db,'students',user.uid));
  if(!snap.exists())throw new Error('Student record नहीं मिला।');
  me=snap.data();
  payments=(await getDocs(collection(db,'students',user.uid,'payments'))).docs.map(d=>d.data()).sort((a,b)=>b.date.localeCompare(a.date));
  $('pass').value='';
  openApp('student');
  if(me.mustChangePassword){
   $('nav').innerHTML='';
   $('main').innerHTML='<h2>पहले अपना Password बदलें</h2>'+passForm;
  }
 }catch(err){$('msg').textContent=err.message;await signOut(auth)}
});

window.changePass=async e=>{
 e.preventDefault();
 if($('n1').value!==$('n2').value)return alert('दोनों Password एक जैसे नहीं हैं।');
 try{
  await updatePassword(auth.currentUser,$('n1').value);
  if(me.mustChangePassword){
   await updateDoc(doc(db,'students',auth.currentUser.uid),{mustChangePassword:false});
   me.mustChangePassword=false;
   openApp('student');
  }else e.target.reset();
  alert('Password बदल गया।');
 }catch(err){alert('Password नहीं बदला: '+err.code)}
};
