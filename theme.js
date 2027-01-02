const css=`
:root{--navy:#0a1a44;--blue:#2563eb;--gold:#ffce1f;--grad:linear-gradient(135deg,#0a1a44,#1d4ed8)}
body{background:radial-gradient(circle at 100% 0,#dbe7ff,transparent 45%),radial-gradient(circle at 0 60%,#fff3c4,transparent 35%),#f4f7fd;background-attachment:fixed;min-height:100vh}
#login{background:radial-gradient(circle at 15% 10%,#3b82f6,transparent 40%),radial-gradient(circle at 90% 90%,#7c3aed,transparent 40%),#0a1a44}
.box{background:rgba(255,255,255,.96);border-radius:28px;border:0;box-shadow:0 25px 60px #0006;animation:up .6s both}
.box img{border-radius:50%;box-shadow:0 0 0 5px var(--gold),0 10px 30px #1d4ed866}
.box h1{margin-top:16px;font-weight:800}
.warn{background:#eef3ff;border-radius:14px}
header{background:var(--grad);box-shadow:0 6px 20px #0a1a4455;border-radius:0 0 22px 22px;z-index:5}
header img{box-shadow:0 0 0 3px var(--gold)}
h2{font-weight:800;font-size:1.5rem}
h2::after{content:'';display:block;width:48px;height:5px;border-radius:5px;background:var(--gold)}
.card{border:0;border-radius:20px;box-shadow:0 8px 24px #1e3a8a1a;line-height:1.7}
main .grid>*,main>.card,#found>.card,#fees>.card{animation:up .4s both}
.grid>.card:has(>strong){color:#fff;background:var(--grad);min-height:105px}
.grid>.card:nth-child(2):has(>strong){background:linear-gradient(135deg,#047857,#10b981)}
.grid>.card:nth-child(3):has(>strong){background:linear-gradient(135deg,#6d28d9,#a855f7)}
.grid>.card:nth-child(4):has(>strong){background:linear-gradient(135deg,#b45309,#f59e0b)}
.grid>.card:nth-child(5):has(>strong){background:linear-gradient(135deg,#0e7490,#06b6d4)}
.grid>.card:nth-child(6):has(>strong){background:linear-gradient(135deg,#b91c1c,#f43f5e)}
button.card{border:0;border-left:6px solid var(--gold);min-height:80px}
.btn{background:var(--grad);border-radius:14px;box-shadow:0 8px 18px #1d4ed844}
button:active{transform:scale(.96)}
input,select,textarea{border-radius:14px!important;border:1.5px solid #d5def0!important;background:#fff}
input:focus,select:focus,textarea:focus{outline:3px solid #2563eb44;border-color:var(--blue)!important}
a{color:var(--blue);font-weight:600}
nav button::before{content:attr(data-icon);display:block;font-size:1.35rem}
@media(max-width:799px){
nav{left:8px;right:8px;bottom:8px;border-radius:22px;border:0;box-shadow:0 8px 30px #0a1a4433;padding:5px;z-index:5}
nav button{border-radius:16px}
nav button.on{background:var(--grad);color:#fff;box-shadow:none}
main{padding-bottom:110px}}
@media(min-width:800px){nav button::before{display:inline;margin-right:10px}}
@keyframes up{from{opacity:0;transform:translateY(14px)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');

const icons={Dashboard:'🏠',Students:'👨‍🎓',Folders:'📁',More:'✨',Admission:'📝',Fees:'💰',Attendance:'✅',Notice:'📢',Profile:'👤',Password:'🔒',Material:'📚'};
const nav=document.getElementById('nav');
const paint=()=>nav.querySelectorAll('button').forEach(b=>b.dataset.icon=icons[b.textContent]||'•');
new MutationObserver(paint).observe(nav,{childList:true});
paint();
document.querySelector('#login .warn')?.remove();
document.getElementById('form').insertAdjacentHTML('afterend','<button type="button" id="forgot" style="background:none;color:#1d4ed8;font-weight:600;padding:12px">Forget Password?</button>');

document.getElementById('forgot').onclick=async()=>{
 const id=document.getElementById('email').value.trim(),msg=document.getElementById('msg');
 if(!id){msg.textContent='पहले अपना Email या Student ID लिखें।';return}
 if(!id.includes('@')){msg.textContent='नया Password पाने के लिए Coaching में Sir से संपर्क करें।';return}
 try{
  const {getApp}=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
  const {getAuth,sendPasswordResetEmail}=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js');
  await sendPasswordResetEmail(getAuth(getApp()),id);
  msg.textContent='अगर यह Admin Email सही है, तो reset link भेज दिया गया है। Spam folder भी देखें।';
 }catch(err){msg.textContent='Link नहीं भेजा जा सका। ('+err.code+')'}
};
{
const style=`
.hero{background:linear-gradient(120deg,#0a1a44,#1d4ed8,#7c3aed,#0a1a44);background-size:300% 300%;animation:flow 8s ease infinite;color:#fff;border-radius:24px;padding:20px;margin-bottom:16px;box-shadow:0 14px 30px #1d4ed855}
.hero b{display:block;font-size:1.6rem;font-weight:800}
#login{position:relative;overflow:hidden}
.box{position:relative;z-index:1}
.sym{position:absolute;color:#ffffff30;font-weight:800;pointer-events:none;animation:float 6s ease-in-out infinite alternate}
.box img{animation:float 3s ease-in-out infinite alternate}
@keyframes flow{50%{background-position:100% 50%}}
@keyframes float{to{transform:translateY(-14px) rotate(8deg)}}
body.dark{background:#070d1f;color:#e8eeff}
body.dark .card:not(.grid>.card:has(>strong)),body.dark nav{background:#121c38;color:#e8eeff}
body.dark input,body.dark select,body.dark textarea{background:#0e1730;color:#e8eeff;border-color:#2b3a66!important}
body.dark .box,body.dark .warn{background:#fff;color:#0a1a44}
body.dark .box input{background:#fff;color:#0a1a44}
body.dark .warn{background:#fff3c4}
body.dark nav button{color:#aab8e0}
body.dark a{color:#8db4ff}
`;
document.head.insertAdjacentHTML('beforeend','<style>'+style+'</style>');

const login=document.getElementById('login');
['π','√','∑','∞','÷','×','∫','x²','θ','%'].forEach((s,i)=>login.insertAdjacentHTML('beforeend',`<span class="sym" style="left:${(i*37)%90}%;top:${(i*53)%90}%;font-size:${1.8+i%3}rem;animation-delay:-${i}s">${s}</span>`));

const out=document.getElementById('out');
out.insertAdjacentHTML('beforebegin','<button id="mode" aria-label="Dark mode">🌙</button>');
const mode=document.getElementById('mode');
const setDark=on=>{document.body.classList.toggle('dark',on);mode.textContent=on?'☀️':'🌙'};
try{setDark(localStorage.getItem('dark')==='1')}catch{}
mode.onclick=()=>{const on=!document.body.classList.contains('dark');setDark(on);try{localStorage.setItem('dark',on?'1':'0')}catch{}};

const main=document.getElementById('main');
new MutationObserver(()=>{
 const h=main.querySelector(':scope>h2');
 if(!h||h.textContent!=='Admin Dashboard'||main.querySelector('.hero'))return;
 const hour=new Date().getHours(),hello=hour<12?'Good Morning ☀️':hour<17?'Good Afternoon 🌤️':'Good Evening 🌙';
 main.insertAdjacentHTML('afterbegin',`<div class="hero"><b>${hello}</b>TENSION FREE MATHEMATICS CLASSES<br><small>${new Date().toLocaleDateString('hi-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</small></div>`);
 main.querySelectorAll('.card strong').forEach(el=>{
  const m=el.textContent.match(/^(₹?)(\d+)$/);
  if(!m)return;
  let n=0;const end=Number(m[2]),step=Math.max(1,Math.ceil(end/30));
  const t=setInterval(()=>{n=Math.min(end,n+step);el.textContent=m[1]+n.toLocaleString('en-IN');if(n>=end)clearInterval(t)},25);
 });
}).observe(main,{childList:true});
}
{
const input=document.getElementById('pass'),wrap=document.createElement('div');
wrap.style.position='relative';
input.before(wrap);
wrap.append(input);
input.style.paddingRight='56px';
wrap.insertAdjacentHTML('beforeend','<button type="button" aria-label="Password दिखाएँ" style="position:absolute;right:6px;top:0;bottom:12px;width:46px;background:none;font-size:1.3rem">👁️</button>');
const eye=wrap.lastElementChild;
eye.onclick=()=>{
 const show=input.type==='password';
 input.type=show?'text':'password';
 eye.textContent=show?'🙈':'👁️';
 eye.setAttribute('aria-label',show?'Password छिपाएँ':'Password दिखाएँ');
};
}
{
const input=document.getElementById('pass'),eye=input.parentElement.querySelector('button');
const icon=off=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#64748b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>${off?'<path d="M4 4l16 16"/>':''}</svg>`;
eye.innerHTML=icon(true);
eye.onclick=()=>{
 const show=input.type==='password';
 input.type=show?'text':'password';
 eye.innerHTML=icon(!show);
 eye.setAttribute('aria-label',show?'Password छिपाएँ':'Password दिखाएँ');
};
}
