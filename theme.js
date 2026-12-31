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
