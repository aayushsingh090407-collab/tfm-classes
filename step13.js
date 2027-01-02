import {getApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth,createUserWithEmailAndPassword,signOut,deleteUser} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {getFirestore,collection,doc,getDocs,query,where,writeBatch} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const db=getFirestore(getApp());

const oldMore=pages.admin.More;
pages.admin.More=()=>oldMore()+`<br><form class="card" onsubmit="resetPass(event)"><b>🔑 Student Password Reset</b><input name="sid" placeholder="Student ID" required><button class="btn">Reset करें</button><div id="resetOut"></div></form>`;

window.resetPass=async e=>{
 e.preventDefault();
 const sid=e.target.elements.sid.value.trim().toUpperCase(),btn=e.target.querySelector('button'),email=sid.toLowerCase()+'@tfm.local';
 btn.disabled=true;
 try{
  const found=(await getDocs(query(collection(db,'students'),where('studentId','==',sid)))).docs[0];
  if(!found)throw new Error('यह Student ID नहीं मिली।');
  if(!confirm('क्या आपने Firebase Users page से '+email+' delete कर दिया है?'))return;
  const second=getAuth(getApp('second'));
  const chars='abcdefghjkmnpqrstuvwxyz23456789';
  const password=Array.from(crypto.getRandomValues(new Uint32Array(8)),n=>chars[n%chars.length]).join('');
  let user;
  try{user=(await createUserWithEmailAndPassword(second,email,password)).user}
  catch(err){throw new Error(err.code==='auth/email-already-in-use'?'पहले Firebase Users page से '+email+' delete करें।':err.message)}
  const subs=[];
  try{
   for(const name of ['payments','attendance'])(await getDocs(collection(found.ref,name))).forEach(d=>subs.push({name,d}));
   for(let i=0;i<subs.length;i+=400){
    const w=writeBatch(db);
    subs.slice(i,i+400).forEach(({name,d})=>w.set(doc(db,'students',user.uid,name,d.id),d.data()));
    await w.commit();
   }
   const w=writeBatch(db);
   w.set(doc(db,'students',user.uid),{...found.data(),mustChangePassword:true});
   w.delete(found.ref);
   await w.commit();
  }catch(err){await deleteUser(user);throw err}
  for(let i=0;i<subs.length;i+=400){
   const w=writeBatch(db);
   subs.slice(i,i+400).forEach(({d})=>w.delete(d.ref));
   await w.commit();
  }
  await signOut(second);
  $('resetOut').innerHTML=`<div class="warn">ID: <b>${found.data().studentId}</b><br>नया Temporary Password: <b>${password}</b><br>इसे अभी लिख लें।</div>`;
 }catch(err){alert(err.message)}
 finally{btn.disabled=false}
};
