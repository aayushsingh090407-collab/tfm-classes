const css=`
body{font-family:'Plus Jakarta Sans',Mukta,sans-serif;background:#f5f7fb!important;color:#0f172a}
#login{background:linear-gradient(160deg,#0b1638,#14296b)!important}
.sym{display:none}
.box{border-radius:20px!important;padding:32px 24px!important}
.box img{width:120px!important;animation:none!important;box-shadow:0 0 0 1px #e2e8f0!important}
.box h1{font-size:1.15rem}
header{background:#0f1f4b!important;border-radius:0!important;box-shadow:0 1px 0 #ffffff22!important}
header img{box-shadow:none!important}
h2{font-size:1.2rem!important}h2::after{display:none!important}
.card{border-radius:14px!important;box-shadow:0 1px 3px #0f172a14!important;border:1px solid #e6eaf2!important}
.btn{background:#1e40af!important;box-shadow:none!important;border-radius:10px!important}
input,select,textarea{border-radius:10px!important;border-width:1px!important}
#main .grid>.card:has(>strong){background:#fff;color:#64748b;font-size:.85rem;border-top:3px solid #1e40af!important;min-height:0}
#main .grid>.card>strong{color:#0f172a;font-size:1.6rem}
#main .grid>.card:nth-child(2):has(>strong){border-top-color:#059669!important}
#main .grid>.card:nth-child(4):has(>strong){border-top-color:#d97706!important}
#main .grid>.card:nth-child(6):has(>strong){border-top-color:#dc2626!important}
#main .hero{animation:none;background:#0f1f4b;border-radius:14px;box-shadow:none}
#main .hero b{font-size:1.25rem}
.quick{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:10px}
.quick button{background:#fff;border:1px solid #e6eaf2;color:#1e3a8a;padding:12px 2px;font-size:.75rem;font-weight:700}
.quick svg,#nav svg{display:block;width:22px;height:22px;margin:0 auto 4px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
#nav button::before{display:none}
@media(max-width:799px){
#nav{display:grid;grid-template-columns:repeat(5,1fr);left:0;right:0;bottom:0;border-radius:16px 16px 0 0;padding:6px;overflow:visible;box-shadow:0 -2px 16px #0f172a18}
#nav button{font-size:.68rem;padding:8px 0!important;min-width:0;background:none;color:#64748b}
#nav button.on{color:#1e40af;background:#eaf0ff}
#nav.has-menu button:not(.main,.menu){display:none}
#nav.has-menu.open button{display:block}
#nav.open .menu{color:#1e40af}}
@media(min-width:800px){#nav .menu{display:none}#nav svg{display:inline;margin:0 10px 0 0;vertical-align:middle}}
body.dark{background:#0a0f1f!important;color:#e5e9f5}
body.dark #main .card,body.dark .quick button,body.dark #nav{background:#131b31!important;border-color:#243152!important;color:#e5e9f5}
body.dark #main .card>strong{color:#fff}
`;
document.head.insertAdjacentHTML('beforeend','<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;800&display=swap" rel="stylesheet"><style>'+css+'</style>');

const paths={Dashboard:'M3 11l9-8 9 8v10h-6v-6H9v6H3z',Students:'M16 21v-2a4 4 0 0 0-8 0v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8',Admission:'M12 5v14M5 12h14',Fees:'M6 4h12M6 9h12M8 4c8 0 8 10 0 10H6l8 7',Folders:'M3 6h6l2 3h10v11H3z',Material:'M4 4h7v17H4zM13 4h7v17h-7z',Notice:'M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM10 21h4',Attendance:'M4 5h16v16H4zM8 3v4M16 3v4M8 14l3 3 5-6',Profile:'M20 21a8 8 0 0 0-16 0M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8',Password:'M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3',More:'M4 20V10M12 20V4M20 20v-7',Menu:'M4 7h16M4 12h16M4 17h16'};
const icon=k=>`<svg viewBox="0 0 24 24"><path d="${paths[k]||paths.Menu}"/></svg>`;
const nav=document.getElementById('nav'),main=document.getElementById('main');

function dress(){
 if(nav.querySelector('.menu'))return;
 const all=[...nav.querySelectorAll('button')];
 const admin=all.some(b=>b.textContent==='Dashboard');
 const first=admin?['Dashboard','Students','Admission','Fees']:['Profile','Fees','Material','Notice'];
 nav.classList.remove('open');
 nav.classList.toggle('has-menu',all.length>4);
 all.forEach(b=>{const k=b.textContent;b.classList.toggle('main',first.includes(k));b.insertAdjacentHTML('afterbegin',icon(k))});
 if(all.length>4){
  const m=document.createElement('button');
  m.className='menu';m.innerHTML=icon('Menu')+'Menu';
  m.onclick=e=>{e.stopPropagation();nav.classList.toggle('open')};
  nav.append(m);
 }
}
new MutationObserver(dress).observe(nav,{childList:true});
dress();
nav.addEventListener('click',()=>nav.classList.remove('open'));

new MutationObserver(()=>{
 const h=main.querySelector(':scope>h2');
 if(!h||h.textContent!=='Admin Dashboard'||main.querySelector('.quick'))return;
 main.insertAdjacentHTML('beforeend','<h2 style="margin:18px 0 0">Quick Actions</h2><div class="quick">'+['Admission','Fees','Attendance','Notice'].map(k=>`<button onclick="show('${k}')">${icon(k)}${k}</button>`).join('')+'</div>');
}).observe(main,{childList:true});
