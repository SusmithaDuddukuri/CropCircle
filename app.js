const $=s=>document.querySelector(s),KEY='cropcircle-v2';
const seed=()=>({session:null,
users:[{id:1,name:'Admin',email:'admin@cc.in',pw:'admin123',role:'admin',loc:'Hyderabad'},{id:2,name:'Ravi Kumar',email:'farmer@cc.in',pw:'farmer123',role:'farmer',loc:'Guntur, AP',crops:'Chilli, Cotton'},
{id:3,name:'Dr. Anitha',email:'expert@cc.in',pw:'expert123',role:'expert',loc:'Vijayawada',crops:'Agronomy'},{id:4,name:'GreenMart Foods',email:'buyer@cc.in',pw:'buyer123',role:'buyer',loc:'Chennai'}],
posts:[{id:1,u:2,t:'Pest alert: pink bollworm spotted in cotton near Guntur. Neem oil spray worked for me.',tag:'Pest',likes:[3],c:[['Dr. Anitha','Good catch. Also rotate with a trap crop.']]},{id:2,u:3,t:'Tip: test soil pH before the Kharif season. It saves fertilizer cost.',tag:'Soil',likes:[],c:[]}],
qs:[{id:1,u:2,q:'Yellow leaves on my tomato plants, what should I do?',a:'',by:0}],
groups:[{id:1,n:'Chilli Growers AP',m:1240},{id:2,n:'Organic Farming India',m:3560},{id:3,n:'Drip & Water Saving',m:890},{id:4,n:'Cotton Pest Watch',m:670}],joined:{2:[1]},
listings:[{id:1,u:2,crop:'Dry Chilli',qty:40,price:18200,loc:'Guntur'}],enq:[],
prices:[['Chilli','Guntur',18500,1.8],['Cotton','Adoni',7200,-.6],['Paddy','Krishna',2300,.4],['Tomato','Madanapalle',1800,-4.2],['Turmeric','Duggirala',14200,2.1],['Maize','Kurnool',2150,.9]]});
const store={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
let S=JSON.parse(store.get(KEY)||'null')||seed(),authMode='login';
const save=()=>store.set(KEY,JSON.stringify(S));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const me=()=>S.users.find(u=>u.id===S.session),uname=id=>(S.users.find(u=>u.id===id)||{name:'Deleted user'}).name;
const toast=m=>{const t=$('#toast');t.textContent=m;t.className='s';setTimeout(()=>t.className='',2000)};
const ALL=['farmer','expert','buyer','admin'];
const R={dash:{l:'Dashboard',r:ALL},feed:{l:'Feed',r:ALL},prices:{l:'Mandi Prices',r:ALL},ask:{l:'Ask Experts',r:['farmer','expert','admin']},market:{l:'Marketplace',r:['farmer','buyer','admin']},groups:{l:'Groups',r:['farmer','expert']},users:{l:'Manage Users',r:['admin']},profile:{l:'Profile',r:ALL}};
const can=r=>!!(R[r]&&me()&&R[r].r.includes(me().role));
const tile=(l,v)=>`<div class="tile"><b>${v}</b><span>${l}</span></div>`;
const badge=r=>`<span class="tag role-${r}">${r}</span>`;
const V={
dash(){const u=me(),mp=S.posts.filter(p=>p.u===u.id);let h=`<h2>Welcome, ${esc(u.name)} ${badge(u.role)}</h2>`;
if(u.role==='farmer'){const e=S.enq.filter(x=>S.listings.find(l=>l.id===x.lid&&l.u===u.id));
h+=`<div class="grid">${tile('My posts',mp.length)}${tile('Likes received',mp.reduce((a,p)=>a+p.likes.length,0))}${tile('My questions',S.qs.filter(q=>q.u===u.id).length)}${tile('My listings',S.listings.filter(l=>l.u===u.id).length)}</div>
<div class="card"><b>Buyer enquiries on your produce</b>${e.map(x=>`<p><b>${esc(uname(x.from))}</b> on ${esc(S.listings.find(l=>l.id===x.lid).crop)}: ${esc(x.msg)}</p>`).join('')||'<p class="m">No enquiries yet.</p>'}</div>`}
else if(u.role==='expert'){h+=`<div class="grid">${tile('Pending questions',S.qs.filter(q=>!q.a).length)}${tile('Answered by me',S.qs.filter(q=>q.by===u.id).length)}${tile('My posts',mp.length)}</div><div class="card"><button onclick="go('ask')">Answer questions</button></div>`}
else if(u.role==='buyer'){const e=S.enq.filter(x=>x.from===u.id);h+=`<div class="grid">${tile('Live listings',S.listings.length)}${tile('Enquiries sent',e.length)}</div><div class="card"><b>My enquiries</b>${e.map(x=>`<p>${esc(S.listings.find(l=>l.id===x.lid)?.crop||'Removed')}: ${esc(x.msg)}</p>`).join('')||'<p class="m">None yet. Browse the marketplace.</p>'}</div>`}
else{h+=`<div class="grid">${tile('Users',S.users.length)}${tile('Posts',S.posts.length)}${tile('Pending questions',S.qs.filter(q=>!q.a).length)}${tile('Listings',S.listings.length)}</div><div class="card"><b>Users by role</b><p>${['farmer','expert','buyer','admin'].map(r=>`${badge(r)} ${S.users.filter(x=>x.role===r).length}`).join(' &nbsp; ')}</p></div>`}
return h},
feed(){const u=me(),cp=['farmer','expert','admin'].includes(u.role);
return `<h2>Community Feed</h2>`+(cp?`<div class="card"><textarea id="np" rows="3" placeholder="Share an update..."></textarea><div class="row sp" style="margin-top:10px"><select id="nt" style="width:auto"><option>General</option><option>Pest</option><option>Water</option><option>Soil</option><option>Market</option></select><button onclick="addPost()">Post</button></div></div>`:'<div class="card m">Buyers can read and comment on the feed.</div>')+
S.posts.map(p=>`<div class="card"><div class="row sp"><div class="row"><div class="av">${esc(uname(p.u)[0])}</div><div><b>${esc(uname(p.u))}</b><div class="m"><span class="tag">${esc(p.tag)}</span></div></div></div>${(p.u===u.id||u.role==='admin')?`<button class="d" onclick="delPost(${p.id})">Delete</button>`:''}</div>
<p>${esc(p.t)}</p><button class="${p.likes.includes(u.id)?'on':'g'}" onclick="like(${p.id})">${p.likes.includes(u.id)?'♥':'♡'} ${p.likes.length}</button> <span class="m">${p.c.length} comments</span>
${p.c.map(c=>`<div class="cm"><b>${esc(c[0])}</b>: ${esc(c[1])}</div>`).join('')}<div class="row" style="margin-top:10px"><input id="c${p.id}" placeholder="Add a comment" style="flex:1;width:auto"><button onclick="comment(${p.id})">Send</button></div></div>`).join('')},
prices(){return `<h2>Mandi Prices</h2><div class="card"><div class="row"><input id="pf" placeholder="Search crop or market..." oninput="fp()" style="flex:1"><select id="ps" onchange="fp()" style="width:auto"><option value="n">Sort: Name</option><option value="p">Sort: Price</option><option value="c">Sort: Change</option></select></div></div><div class="card"><table><thead><tr><th>Crop</th><th>Market</th><th>₹/quintal</th><th>Change</th></tr></thead><tbody id="pt"></tbody></table><p class="m">Sample data for demo.</p></div>`},
ask(){const u=me();return `<h2>Ask the Experts</h2>`+(u.role==='farmer'?`<div class="card"><input id="nq" placeholder="Describe your problem"><br><br><button onclick="addQ()">Submit question</button></div>`:'')+
S.qs.map(x=>`<div class="card"><div class="m">Asked by ${esc(uname(x.u))}</div><b>${esc(x.q)}</b><p>${x.a?`<span class="tag role-expert">${esc(uname(x.by))}</span> ${esc(x.a)}`:'<span class="m">Awaiting expert reply...</span>'}</p>
${u.role==='expert'&&!x.a?`<div class="row"><input id="a${x.id}" placeholder="Your answer" style="flex:1;width:auto"><button onclick="answer(${x.id})">Reply</button></div>`:''}${u.role==='admin'?`<button class="d" onclick="delQ(${x.id})">Remove</button>`:''}</div>`).join('')},
market(){const u=me();return `<h2>Marketplace</h2>`+(u.role==='farmer'?`<div class="card"><b>List your produce</b><div class="grid" style="margin-top:10px"><input id="lc" placeholder="Crop"><input id="lq" type="number" placeholder="Quantity (quintals)"><input id="lp" type="number" placeholder="Price ₹/quintal"></div><button onclick="addListing()">Publish listing</button></div>`:'')+
S.listings.map(l=>`<div class="card"><div class="row sp"><div><b>${esc(l.crop)}</b> <span class="m">by ${esc(uname(l.u))}</span><div class="m">${l.qty} quintals · ₹${(+l.price).toLocaleString()}/quintal · ${esc(l.loc||'')}</div></div>${(l.u===u.id||u.role==='admin')?`<button class="d" onclick="delListing(${l.id})">Remove</button>`:''}</div>
${u.role==='buyer'?`<div class="row" style="margin-top:10px"><input id="e${l.id}" placeholder="Message to farmer" style="flex:1;width:auto"><button onclick="enquire(${l.id})">Send enquiry</button></div>`:''}</div>`).join('')||'<div class="card m">No listings.</div>'},
groups(){const j=S.joined[me().id]||[];return `<h2>Groups</h2>`+S.groups.map(g=>`<div class="card row sp"><div><b>${esc(g.n)}</b><div class="m">${(g.m+(j.includes(g.id)?1:0)).toLocaleString()} members</div></div><button class="${j.includes(g.id)?'g':''}" onclick="join(${g.id})">${j.includes(g.id)?'Joined ✓':'Join'}</button></div>`).join('')},
users(){return `<h2>Manage Users</h2><div class="card"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th></th></tr></thead>${S.users.map(x=>`<tr><td>${esc(x.name)}</td><td>${esc(x.email)}</td><td>${x.id===1?badge('admin'):`<select onchange="setRole(${x.id},this.value)" style="width:auto">${ALL.map(r=>`<option ${r===x.role?'selected':''}>${r}</option>`).join('')}</select>`}</td><td>${x.id===1?'':`<button class="d" onclick="delUser(${x.id})">Delete</button>`}</td></tr>`).join('')}</table></div>`},
profile(){const u=me();return `<h2>My Profile</h2><div class="card"><div class="row"><div class="av">${esc(u.name[0])}</div><div><b>${esc(u.name)}</b> ${badge(u.role)}<div class="m">${esc(u.email)}</div></div></div><br><label class="m">Name</label><input id="pn" value="${esc(u.name)}"><br><br><label class="m">Location</label><input id="pv" value="${esc(u.loc||'')}"><br><br><button onclick="saveProf()">Save profile</button></div>`}};
function auth(){const lg=authMode==='login';return `<div class="auth"><div class="hero"><h1>🌾 CropCircle</h1><p>Where farmers, experts and buyers grow together</p></div><div class="authbox">
<div class="tabs"><button class="${lg?'':'g'}" onclick="authMode='login';render()">Sign in</button><button class="${lg?'g':''}" onclick="authMode='reg';render()">Register</button></div>
${lg?'':`<label>Full name</label><input id="an"><label>I am a</label><select id="ar"><option value="farmer">Farmer</option><option value="expert">Expert</option><option value="buyer">Buyer</option></select>`}
<label>Email</label><input id="ae" type="email"><label>Password</label><input id="ap" type="password"><br><br><button style="width:100%" onclick="${lg?'login()':'register()'}">${lg?'Sign in':'Create account'}</button>
${lg?`<p class="m" style="margin-bottom:0">Demo accounts (click to fill):</p><div class="demo"><button class="g" onclick="fill('farmer')">Farmer</button><button class="g" onclick="fill('expert')">Expert</button><button class="g" onclick="fill('buyer')">Buyer</button><button class="g" onclick="fill('admin')">Admin</button></div>`:''}</div></div>`}
function route(){return (location.hash.replace('#/','')||'dash')}
function render(){const root=$('#root');if(!me()){root.innerHTML=auth();return}
let r=route();if(!R[r])r='dash';const ok=can(r),u=me();
root.innerHTML=`<header><a class="logo" href="#/dash">🌾 CropCircle</a><nav>${Object.keys(R).filter(can).map(k=>`<a href="#/${k}" class="${k===r?'on':''}">${R[k].l}</a>`).join('')}</nav><div class="user">${esc(u.name)} ${badge(u.role)}<button onclick="logout()">Sign out</button></div></header>
<main>${ok?V[r]():'<div class="card"><h2>🚫 Access denied</h2><p>Your role does not have permission to view this page.</p><button onclick="go(\'dash\')">Back to dashboard</button></div>'}</main>`;
if(ok&&r==='prices')fp();window.scrollTo(0,0)}
const go=r=>{location.hash='#/'+r};
function fill(r){const u=S.users.find(x=>x.role===r&&x.id<=4);$('#ae').value=u.email;$('#ap').value=u.pw}
function login(){const e=$('#ae').value.trim().toLowerCase(),p=$('#ap').value,u=S.users.find(x=>x.email===e&&x.pw===p);if(!u)return toast('Invalid email or password');S.session=u.id;save();location.hash='#/dash';render();toast('Welcome, '+u.name)}
function register(){const n=$('#an').value.trim(),e=$('#ae').value.trim().toLowerCase(),p=$('#ap').value;if(!n||!/^\S+@\S+\.\S+$/.test(e)||p.length<6)return toast('Enter name, valid email and 6+ char password');
if(S.users.some(x=>x.email===e))return toast('Email already registered');const u={id:Date.now(),name:n,email:e,pw:p,role:$('#ar').value,loc:''};S.users.push(u);S.session=u.id;save();location.hash='#/dash';render();toast('Account created')}
function logout(){S.session=null;save();location.hash='';render();toast('Signed out')}
const need=(r)=>can(r);
function like(id){const p=S.posts.find(x=>x.id===id),i=p.likes.indexOf(me().id);i<0?p.likes.push(me().id):p.likes.splice(i,1);save();render()}
function comment(id){const v=$('#c'+id).value.trim();if(!v)return toast('Write something first');S.posts.find(x=>x.id===id).c.push([me().name,v]);save();render()}
function addPost(){const v=$('#np').value.trim();if(!v)return toast('Post cannot be empty');S.posts.unshift({id:Date.now(),u:me().id,t:v,tag:$('#nt').value,likes:[],c:[]});save();render();toast('Posted')}
function delPost(id){S.posts=S.posts.filter(p=>p.id!==id||(p.u!==me().id&&me().role!=='admin'));save();render()}
function fp(){const q=$('#pf').value.toLowerCase(),s=$('#ps').value;const r=S.prices.filter(x=>(x[0]+x[1]).toLowerCase().includes(q)).sort((a,b)=>s==='p'?b[2]-a[2]:s==='c'?b[3]-a[3]:a[0].localeCompare(b[0]));
$('#pt').innerHTML=r.map(x=>`<tr><td>${x[0]}</td><td>${x[1]}</td><td>₹${x[2].toLocaleString()}</td><td class="${x[3]>=0?'up':'dn'}">${x[3]>=0?'▲':'▼'} ${Math.abs(x[3])}%</td></tr>`).join('')||'<tr><td colspan="4">No results</td></tr>'}
function addQ(){const v=$('#nq').value.trim();if(!v)return toast('Enter a question');S.qs.unshift({id:Date.now(),u:me().id,q:v,a:'',by:0});save();render();toast('Question submitted')}
function answer(id){if(me().role!=='expert')return;const v=$('#a'+id).value.trim();if(!v)return toast('Write an answer');const q=S.qs.find(x=>x.id===id);q.a=v;q.by=me().id;save();render();toast('Answer posted')}
function delQ(id){if(me().role!=='admin')return;S.qs=S.qs.filter(q=>q.id!==id);save();render()}
function addListing(){const c=$('#lc').value.trim(),q=+$('#lq').value,p=+$('#lp').value;if(!c||q<=0||p<=0)return toast('Fill crop, quantity and price');S.listings.unshift({id:Date.now(),u:me().id,crop:c,qty:q,price:p,loc:me().loc});save();render();toast('Listing published')}
function delListing(id){S.listings=S.listings.filter(l=>l.id!==id||(l.u!==me().id&&me().role!=='admin'));save();render()}
function enquire(id){const v=$('#e'+id).value.trim();if(!v)return toast('Write a message');S.enq.push({id:Date.now(),lid:id,from:me().id,msg:v});save();render();toast('Enquiry sent')}
function join(id){const j=S.joined[me().id]=S.joined[me().id]||[],i=j.indexOf(id);i<0?j.push(id):j.splice(i,1);save();render()}
function setRole(id,r){if(me().role!=='admin'||id===1)return;S.users.find(u=>u.id===id).role=r;save();render();toast('Role updated')}
function delUser(id){if(me().role!=='admin'||id===1||id===me().id)return toast('Cannot delete this user');S.users=S.users.filter(u=>u.id!==id);save();render()}
function saveProf(){const u=me();u.name=$('#pn').value.trim()||u.name;u.loc=$('#pv').value;save();render();toast('Profile saved')}
addEventListener('hashchange',render);render();
