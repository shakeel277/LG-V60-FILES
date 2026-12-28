"use strict";
// Comments, reviews, shared files and feedback. The app, the website and its post pages all use this file.
// The server runs in the owner's Google account. This side holds only a signed note that says who is writing.
const Hub=(()=>{
const NS="http://www.w3.org/2000/svg",NO={url:"",client:""};let C=NO,me=null;
const O={L:en=>en,store:{get:k=>{try{return JSON.parse(localStorage.getItem("v60_"+k)||"null")}catch(e){return null}},set:(k,v)=>{try{v===null?localStorage.removeItem("v60_"+k):localStorage.setItem("v60_"+k,JSON.stringify(v))}catch(e){}}},toast:()=>{},signIn:null,app:"Website",say:null};
const L=(a,b)=>O.L(a,b);
const ICONS={star:'<path d="M12 2.800l2.850 5.780 6.380.930-4.610 4.500 1.090 6.350L12 17.360l-5.710 3 1.090-6.350L2.770 9.510l6.380-.930z"/>',message:'<path d="M21 11.500a8.400 8.400 0 0 1-12.300 7.400L3 21l2.100-5.700A8.400 8.400 0 1 1 21 11.500z"/>',send:'<path d="m22 2-7 20-4-9-9-4zM22 2 11 13"/>',trash:'<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"/>',flag:'<path d="M4 22V4M4 4s1-1 4-1 5 2 8 2 4-1 4-1v11s-1 1-4 1-5-2-8-2-4 1-4 1"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="m5 12.500 4.500 4.500L19 7"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',reply:'<path d="m9 17-5-5 5-5M4 12h11a5 5 0 0 1 5 5v2"/>',upload:'<path d="M12 16V4M7 9l5-5 5 5M4 17v3h16v-3"/>'};
const ico=(n,c)=>{const s=document.createElementNS(NS,"svg");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("class","ic hb-i"+(c?" "+c:""));s.setAttribute("aria-hidden","true");s.innerHTML=ICONS[n];return s};
const h=(tag,o,...kids)=>{const e=document.createElement(tag);for(const[k,v]of Object.entries(o||{})){if(v===undefined||v===null||v===false)continue;if(k==="class")e.className=v;else if(k.startsWith("on"))e.addEventListener(k.slice(2),v);else if(k==="value"||k==="disabled"||k==="hidden")e[k]=v;else e.setAttribute(k,v===true?"":v)}e.append(...kids.flat(9).filter(x=>x!==null&&x!==undefined&&x!==false));return e};
// The app draws these with its own button; the website's own .btn looks different in every theme, so there they get a name of their own.
let BTN="btn ";
const btn=(cls,icon,text,f,more)=>h("button",{type:"button",class:BTN+cls,onclick:f,...more},icon&&ico(icon),h("span",{},text));
let uid=0;const field=(label,control,hint)=>{control.id=control.id||"hb"+ ++uid;return h("div",{class:"field"},h("label",{for:control.id},label),control,hint&&h("p",{class:"hint"},hint))};
const day=t=>{const d=(Date.now()-t)/60000;return d<2?L("Just now","Abhi"):d<60?Math.floor(d)+L(" min ago"," min pehle"):d<1440?Math.floor(d/60)+L(" h ago"," ghante pehle"):new Date(t).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})};

// ===== the server =====
const fail=code=>Object.assign(new Error(code),{code});
const TEXT={net:()=>L("No connection to the server. Try again in a moment.","Server se raabta nahi hua. Thori der baad koshish karein."),login:()=>L("Please sign in again.","Dobara sign in karein."),slow:()=>L("That was a lot in a short time. Wait a few minutes.","Thori der me bohat zyada bhej diya. Kuch minute ruk kar koshish karein."),twice:()=>L("You have already sent exactly this.","Yeh aap pehle hi bhej chuke hain."),ban:()=>L("This account can no longer write here.","Yeh account ab yahan nahi likh sakta."),gone:()=>L("It is not there any more.","Yeh ab maujood nahi."),name:()=>L("Please choose another name.","Koi aur naam chunein."),form:()=>L("Something is missing. Check the fields.","Kuch reh gaya hai. Khane dekh lein."),busy:()=>L("The server is busy. Try again.","Server masroof hai. Dobara koshish karein."),off:()=>""};
const text=e=>(TEXT[e.code]||(()=>L("It did not work. Try again later.","Nahi hua. Baad me koshish karein.")))();
async function talk(url,o){
 let r;try{r=await fetch(url,{cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer",...o});if(!r.ok)throw 0;r=await r.json()}catch(e){throw fail("net")}
 if(r.error)throw fail(r.error);return r
}
const ask=q=>talk(C.url+"?"+new URLSearchParams(q)),post=(x,url)=>talk(url||C.url,{method:"POST",body:JSON.stringify(x)});
const SERVER=/^https:\/\/script\.google\.com\/macros\/s\/[\w-]{20,200}\/exec$/,CLIENT=/^[\w-]{10,120}\.apps\.googleusercontent\.com$/;
function setup(conf,o){Object.assign(O,o);C=conf&&SERVER.test(conf.url||"")&&CLIENT.test(conf.client||"")?{url:conf.url,client:conf.client}:NO;me=C.url?O.store.get("me"):null;if(me&&(typeof me.s!=="string"||typeof me.n!=="string"))me=null}
const on=()=>!!C.url;
function keep(x){me=x?{s:x.s,n:x.n,u:x.u,o:x.o}:null;O.store.set("me",me);document.querySelectorAll(".hb").forEach(e=>e.paint&&e.paint())}
let going=null;
const signIn=()=>going=going||(O.signIn||webSignIn)().then(x=>{if(x)keep(x);return x}).finally(()=>{going=null});
// Everything that needs a name goes through here. A note that has run out asks for a new sign-in once.
async function act(x){if(!me&&!await signIn())throw fail("off");try{return await post({...x,s:me.s})}catch(e){if(e.code==="login"){keep(null)}throw e}}
const swap=(code,v)=>post({a:"swap",code,v});

// ===== Google's own button, on the website =====
let gsi;
const google=()=>gsi=gsi||new Promise((ok,no)=>{const s=h("script",{src:"https://accounts.google.com/gsi/client",async:true});s.onload=()=>ok(window.google.accounts.id);s.onerror=()=>{gsi=null;no(fail("net"))};document.head.append(s)});
async function button(box,nonce,done){const g=await google();g.initialize({client_id:C.client,nonce,callback:r=>done(r.credential),ux_mode:"popup",auto_select:false});g.renderButton(box,{theme:document.documentElement.dataset.mode==="light"?"outline":"filled_black",size:"large",shape:"pill",text:"signin_with",width:Math.max(200,Math.min(300,box.clientWidth||innerWidth-90))})}
const hex=b=>Array.from(b,x=>x.toString(16).padStart(2,"0")).join("");
const WHO=()=>L("Your first name appears next to what you write. Only Dark can see your email address.","Aap ka pehla naam aap ki likhi hui baat ke sath sab ko dikhega. Email sirf Dark dekh sakte hain.");
function webSignIn(){return new Promise(ok=>{
 // Google's button lives in a small page of its own (login.html): the home page uses the name window.open for its posts, and Google needs the browser's.
 const f=h("iframe",{class:"hb-frame",src:"login.html#w=1&l="+L("en","ur"),title:L("Sign in with Google","Google se sign in")}),note=h("p",{class:"hint",role:"status"}),d=dialog(L("Sign in with Google","Google se sign in"),h("p",{},WHO()),f,note);let done=null;
 const hear=e=>{if(e.source!==f.contentWindow||e.origin!==location.origin||!e.data)return;if(e.data.v60say!==undefined)note.textContent=e.data.v60say;if(e.data.v60login){done=e.data.v60login;d.close()}};
 addEventListener("message",hear);d.addEventListener("close",()=>{removeEventListener("message",hear);ok(done)})
})}
function dialog(title,...body){const d=h("dialog",{class:"hb hb-dlg","aria-label":title},h("div",{class:"hb-in"},h("header",{},h("h2",{},title),h("button",{type:"button",class:"hb-x","aria-label":L("Close","Band karein"),onclick:()=>d.close()},ico("x"))),...body));d.addEventListener("click",e=>{if(e.target===d)d.close()});d.addEventListener("close",()=>d.remove());document.body.append(d);d.showModal();return d}

// ===== who is writing =====
function mine(){return h("div",{class:"hb-me"},h("span",{class:"hb-face"},me.n.slice(0,1).toUpperCase()),h("b",{},me.n),h("button",{type:"button",class:"mini",onclick:account},L("Account","Account")))}
function account(){
 const n=h("input",{type:"text",maxlength:"30",value:me.n,autocomplete:"off"}),say=h("p",{class:"hint",role:"status"}),body=[field(L("Name everyone sees","Naam jo sab ko dikhega"),n),h("div",{class:"hb-row"},btn("go","check",L("Save","Save karein"),async()=>{try{keep(await act({a:"name",n:n.value}));shut()}catch(e){say.textContent=text(e)}}),btn("",null,L("Sign out","Sign out"),()=>{keep(null);shut()})),say,btn("bad wide","trash",L("Delete everything I wrote","Mera likha hua sab mitayein"),async e=>{const b=e.currentTarget;if(!b.dataset.sure){b.dataset.sure="1";b.lastChild.textContent=L("Tap again to delete everything","Sab mitane ke liye dobara dabayein");return}try{await act({a:"forget"});keep(null);shut();O.toast(L("Everything you wrote is deleted","Aap ka likha hua sab mit gaya"))}catch(x){say.textContent=text(x)}})];
 let shut;if(O.sheet)shut=O.sheet(L("Your account","Aap ka account"),h("div",{class:"hb"},body));else{const d=dialog(L("Your account","Aap ka account"),...body);shut=()=>d.close()}
}
const stars=(n,cls)=>h("span",{class:"hb-stars "+(cls||""),role:"img","aria-label":n+L(" of 5 stars"," / 5 star")},[1,2,3,4,5].map(i=>ico("star",i<=Math.round(n)?"on":"")));

// ===== reviews and comments under a post =====
let known={};
async function sums(){try{known=(await ask({a:"sum"})).sum||{}}catch(e){}return known}
const sumOf=id=>known[id]||null;
function comments(id,title){
 const m={t:"",s:0},box=h("section",{class:"hb hb-talk","aria-label":L("Reviews","Reviews")}),head=h("header",{}),write=h("div",{class:"hb-write"}),list=h("div",{class:"hb-list"});let data=null,bad="",all=false,busy=false;
 const load=async()=>{try{data=await ask({a:"talk",post:id});known[id]=data.sum;bad=""}catch(e){bad=text(e)}paint()};
 const item=c=>{const own=me&&(c.u===me.u);return h("article",{class:"hb-c"+(c.wait?" wait":"")},h("span",{class:"hb-face"},c.n.slice(0,1).toUpperCase()),h("div",{},h("div",{class:"hb-by"},h("b",{},c.n),!!c.o&&h("span",{class:"hb-tag"},L("Owner","Owner")),h("small",{},c.wait?L("Waiting for Dark","Dark ki ijazat ka intezar"):day(c.at))),c.s>0&&stars(c.s),c.t&&h("p",{},c.t),c.r&&h("div",{class:"hb-r"},ico("reply"),h("div",{},h("b",{},"Dark"),h("p",{},c.r.t)))),
  h("button",{type:"button",class:"hb-x","aria-label":own?L("Delete my comment","Mera comment mitayein"):L("Report this comment","Is comment ki shikayat karein"),onclick:async e=>{const b=e.currentTarget;if(!b.dataset.sure){b.dataset.sure="1";b.classList.add("sure");O.toast(own?L("Tap again to delete it","Mitane ke liye dobara dabayein"):L("Tap again to report it to Dark","Dark ko shikayat ke liye dobara dabayein"));setTimeout(()=>{delete b.dataset.sure;b.classList.remove("sure")},4000);return}
   try{await act({a:own?"remove":"flag",id:c.id});if(own){data.list=data.list.filter(x=>x.id!==c.id);O.toast(L("Deleted","Mit gaya"));load()}else O.toast(L("Thank you, Dark will look at it","Shukriya, Dark isay dekhenge"));paint()}catch(x){O.toast(text(x))}}},ico(own?"trash":"flag")))};
 const pick=()=>{const g=h("div",{class:"hb-pick",role:"radiogroup","aria-label":L("Your stars","Aap ke star")});const draw=()=>g.replaceChildren(...[1,2,3,4,5].map(i=>h("button",{type:"button",role:"radio","aria-checked":String(m.s===i),"aria-label":i+L(" of 5 stars"," / 5 star"),class:i<=m.s?"on":"",onclick:()=>{m.s=m.s===i?0:i;draw();g.children[i-1].focus({preventScroll:true})}},ico("star"))));draw();return g};
 const paintWrite=()=>{
  if(!me){write.replaceChildren(btn("go wide","user",L("Sign in with Google to write","Likhne ke liye Google se sign in karein"),()=>signIn().catch(e=>O.toast(text(e)))));return}
  const t=h("textarea",{rows:"3",maxlength:"800",placeholder:L("How does it run on your V60?","Aap ke V60 par kaisi chal rahi hai?"),oninput:()=>{m.t=t.value}});t.value=m.t;
  const go=btn("go wide","send",L("Post","Post karein"),async()=>{if(busy)return;if(!m.s&&m.t.trim().length<2){O.toast(L("Choose stars or write something","Star chunein ya kuch likhein"));return}busy=true;go.disabled=true;try{const r=await act({a:"comment",post:id,t:m.t,stars:m.s,title});if(!data)data={list:[],sum:[0,0,0]};data.list.unshift({...r.me,wait:r.state==="wait"});m.t="";m.s=0;O.toast(r.state==="wait"?L("Sent. Links and numbers are checked by Dark first.","Bhej diya. Link aur number wale comment pehle Dark dekhte hain."):L("Posted","Post ho gaya"));busy=false;paint(true);if(r.state!=="wait")load()}catch(e){busy=false;go.disabled=false;O.toast(text(e))}});
  write.replaceChildren(mine(),pick(),field(L("Review or comment","Review ya comment"),t),go)
 };
 const paint=w=>{
  const s=data&&data.sum||[0,0,0];head.replaceChildren(h("h2",{},ico("message"),L("Reviews","Reviews")),s[2]>0?h("span",{class:"hb-avg"},stars(s[1]),h("b",{},s[1].toFixed(1)),h("small",{},"("+s[2]+")")):"");
  const l=data?data.list:[];list.replaceChildren(...(bad&&!data?[h("p",{class:"hint"},bad)]:!data?[h("p",{class:"hint",role:"status"},L("Loading reviews","Reviews aa rahe hain"))]:!l.length?[h("p",{class:"hint"},L("No review yet. Be the first.","Abhi koi review nahi. Pehla aap likhein."))]:[...(all?l:l.slice(0,5)).map(item),l.length>5&&!all?btn("wide",null,L("Show all ","Sab dekhein: ")+l.length,()=>{all=true;paint()}):""]).filter(Boolean));if(w!==false)paintWrite()
 };
 box.paint=()=>paint();box.append(head,write,list);paint();load();return box
}

// ===== share a file, or send feedback =====
const TYPES=()=>[["module","Module"],["rom","ROM"],["app","App"],["tool","Tool"],["guide","Guide"],["other",L("Something else","Kuch aur")]],FEED=()=>[["idea",L("Idea","Idea")],["bug",L("Problem","Masla")],["ask",L("Question","Sawal")],["other",L("Something else","Kuch aur")]];
const draft={r:{type:"module",title:"",t:"",maker:"",links:[""]},f:{type:"idea",t:""}};
const STATE=()=>({new:[L("Waiting for Dark","Dark ne abhi nahi dekhi"),"clock"],ok:[L("Approved, it is live","Approve ho gayi, live hai"),"check"],no:[L("Not accepted","Qabool nahi hui"),"x"]});
function form(kind){
 const m=draft[kind],box=h("div",{class:"hb hb-form"}),input=(k,label,o)=>{const e=h(o.rows?"textarea":"input",{type:o.rows?undefined:o.type||"text",rows:o.rows,maxlength:String(o.max),placeholder:o.ph,inputmode:o.mode,autocomplete:"off",autocapitalize:o.mode==="url"?"none":undefined,oninput:()=>{m[k]=e.value}});e.value=m[k];return field(label,e,o.hint)};let sent=false,list=null;
 const select=(label,l)=>{const s=h("select",{onchange:()=>{m.type=s.value}},l.map(([v,t])=>h("option",{value:v},t)));s.value=m.type;return field(label,s)};
 const loadMine=async()=>{if(!me)return;try{list=(await act({a:"mine"})).list.filter(x=>x.kind===kind)}catch(e){list=null}paintMine()},past=h("div",{class:"hb-past"});
 const paintMine=()=>past.replaceChildren(...(me&&list&&list.length?[h("h3",{},kind==="r"?L("What you sent","Aap ki bheji hui files"):L("Your messages","Aap ke paighaam")),...list.map(x=>{const[t,i]=kind==="r"?STATE()[x.state]||STATE().new:[day(x.at),"message"];return h("div",{class:"hb-mine is-"+x.state},ico(i),h("div",{},h("b",{},x.title||x.t.slice(0,80)),h("small",{},t),x.r&&h("p",{},"Dark: "+x.r.t)))})]:[]));
 const links=()=>{const d=h("div",{class:"hb-links"});const draw=()=>d.replaceChildren(...m.links.map((u,n)=>{const e=h("input",{type:"text",inputmode:"url",autocapitalize:"none",autocomplete:"off",maxlength:"500",placeholder:"https://",value:u,oninput:()=>{m.links[n]=e.value}});return field(L("Link ","Link ")+(n+1),e,!n&&L("Drive, MediaFire, Mega, GitHub or Telegram. It must start with https://","Drive, MediaFire, Mega, GitHub ya Telegram. Shuru me https:// ho."))}),m.links.length<4?btn("wide","plus",L("Another link","Aur link"),()=>{m.links.push("");draw();d.querySelectorAll("input")[m.links.length-1].focus()}):"");draw();return d};
 const paint=()=>{
  if(!me){box.replaceChildren(h("p",{},kind==="r"?L("Did you build or find something good for the V60? Send it to Dark. He checks it, and when he approves it, it appears in the app and on the website with the maker's name.","V60 ke liye kuch banaya ya acha mila? Dark ko bhejein. Wo dekh kar approve karenge, phir yeh banane wale ke naam ke sath app aur website par aa jayegi."):L("An idea, a problem or a question: it goes straight to Dark.","Koi idea, masla ya sawal: seedha Dark ke paas jata hai.")),btn("go wide","user",L("Sign in with Google","Google se sign in karein"),()=>signIn().then(x=>x&&loadMine()).catch(e=>O.toast(text(e)))),h("p",{class:"hint"},WHO()));return}
  if(sent){box.replaceChildren(h("div",{class:"hb-ok"},ico("check"),h("b",{},kind==="r"?L("Sent to Dark","Dark ko bhej di gayi"):L("Thank you","Shukriya")),h("p",{},kind==="r"?L("Nobody else can see it yet. When Dark approves it, it goes live with the maker's name.","Abhi yeh kisi ko nazar nahi aati. Dark approve karenge to banane wale ke naam ke sath live ho jayegi."):L("Dark has your message.","Aap ka paighaam Dark ke paas pohanch gaya."))),btn("wide","plus",kind==="r"?L("Send another one","Ek aur bhejein"):L("Write again","Phir likhein"),()=>{sent=false;paint()}),past);return}
  const go=btn("go wide",kind==="r"?"upload":"send",kind==="r"?L("Send to Dark","Dark ko bhejein"):L("Send","Bhejein"),async()=>{
   if(kind==="r"){const bad=m.title.trim().length<3?L("Write a title.","Title likhein."):!m.links.some(u=>/^https:\/\/[^\s/]+\.[^\s/]+/i.test(u.trim()))?L("Add at least one link that starts with https://","Kam az kam ek link lagayein jo https:// se shuru ho."):!m.maker.trim()?L("Who made it? Write the name.","Kis ne banaya? Naam likhein."):m.t.trim().length<5?L("Write what it does.","Likhein ke yeh kya karti hai."):"";if(bad){O.toast(bad);return}}else if(m.t.trim().length<5){O.toast(L("Write a few words.","Kuch likhein."));return}
   go.disabled=true;try{await act({a:"send",kind,app:O.app,d:{...m,links:(m.links||[]).map(u=>u.trim()).filter(Boolean)}});Object.assign(m,kind==="r"?{title:"",t:"",maker:"",links:[""]}:{t:""});sent=true;paint();loadMine()}catch(e){go.disabled=false;O.toast(text(e))}});
  box.replaceChildren(mine(),...(kind==="r"?[select(L("What is it","Kya cheez hai"),TYPES()),input("title",L("Title","Title"),{max:90,ph:"Dual SIM fix for V600AM"}),input("t",L("Description","Description"),{rows:5,max:2000,hint:L("What it does, which models and Android versions, and how to install it.","Yeh kya karti hai, kaunse model aur Android par chalti hai, aur install kaise hoti hai.")}),links(),input("maker",L("Made by","Kis ne banaya"),{max:60,hint:L("This name is shown as the credit.","Credit me yahi naam aayega.")})]:[select(L("What is it about","Kis bare me"),FEED()),input("t",L("Message","Paighaam"),{rows:6,max:1500})]),go,past);paintMine()
 };
 box.paint=paint;paint();loadMine();return box
}

const CSS=`
.hb{--c:var(--hb-card,var(--card,#1a1733));--l:var(--hb-line,var(--line,#8884));--k:var(--hb-ink,var(--ink,#fff));--m:var(--hb-mut,var(--mut,#aaa));--a:var(--hb-acc,var(--acc,#b58bff));--st:#f2b01e;color:var(--k)}:root[data-mode=light] .hb{--st:#b26a00}
.hb .hb-i{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.hb p{margin:0;overflow-wrap:anywhere;white-space:pre-line}.hb .hint{color:var(--m);font-size:.88rem}
.hb-talk{display:grid;gap:14px;min-width:0}.hb-talk>header{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 14px}.hb-talk>header h2{display:flex;align-items:center;gap:10px;margin:0;font-size:1.1rem}.hb-talk>header h2 .hb-i{color:var(--a)}
.hb-stars{display:inline-flex;gap:1px;color:var(--m)}.hb-stars .hb-i{width:16px;height:16px;stroke-width:1.700}.hb-stars .on{color:var(--st);fill:currentColor}.hb-avg{display:flex;align-items:center;gap:7px}.hb-avg small{color:var(--m)}
.hb-write{display:grid;gap:10px}.hb-me{display:flex;align-items:center;gap:10px}.hb-me b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hb-face{display:grid;place-items:center;width:36px;height:36px;flex:none;border-radius:50%;background:color-mix(in srgb,var(--a) 24%,transparent);font-weight:800}
.hb-pick{display:flex;gap:2px}.hb .hb-pick button{display:grid;place-items:center;width:46px;height:46px;padding:0;border:0;border-radius:50%;background:none;color:var(--m);cursor:pointer}.hb-pick .hb-i{width:29px;height:29px;stroke-width:1.600;transition:transform .2s cubic-bezier(.3,1.7,.5,1)}.hb .hb-pick .on{color:var(--st)}.hb-pick .on .hb-i{fill:currentColor;transform:scale(1.08)}
.hb-list{display:grid}.hb-c{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;padding:12px 0;border-top:1px solid var(--l)}.hb-c>div{display:grid;gap:3px;min-width:0;justify-items:start}.hb-by{display:flex;flex-wrap:wrap;align-items:center;gap:2px 8px}.hb-by small{color:var(--m);font-size:.8rem}.hb-tag{padding:1px 8px;border-radius:99px;background:color-mix(in srgb,var(--a) 22%,transparent);font-size:.75rem;font-weight:700}.hb-c.wait{opacity:.75}
.hb-r{display:flex;gap:8px;margin-top:5px;padding:9px 12px;border-radius:12px;background:color-mix(in srgb,var(--a) 11%,transparent)}.hb-r .hb-i{width:17px;height:17px;margin-top:2px;color:var(--a)}
.hb .hb-x{display:grid;place-items:center;width:44px;height:44px;margin:-5px -8px 0 0;padding:0;border:0;border-radius:50%;background:none;color:var(--m);cursor:pointer}.hb-x .hb-i{width:18px;height:18px}.hb .hb-x.sure{color:#fff;background:#c22a2a}
.hb-form{display:grid;gap:13px;min-width:0}.hb-links{display:grid;gap:12px}.hb-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}.hb-past{display:grid;gap:8px}.hb-past h3{margin:8px 0 0;font-size:1rem}.hb-mine{display:flex;gap:11px;padding:11px 0;border-top:1px solid var(--l)}.hb-mine>div{display:grid;min-width:0}.hb-mine .hb-i{margin-top:2px;color:var(--m)}.hb-mine.is-ok .hb-i{color:#1f9d5b}.hb-mine small{color:var(--m)}
.hb-ok{display:grid;justify-items:center;gap:6px;padding:14px 0;text-align:center}.hb-ok .hb-i{width:52px;height:52px;padding:12px;border-radius:50%;background:#1f8a50;color:#fff;stroke-width:3}.hb-ok b{font-size:1.2rem}.hb-frame{display:block;width:100%;height:60px;border:0;background:none;color-scheme:normal}`;
// The website has no button and field styles of its own for this, the app does.
const WEB=`
html:root:root:root body .hb .hb-i{margin:0}
.hb-web .hb-b{display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:48px;padding:10px 18px;border:1px solid var(--l);border-radius:14px;background:var(--c);color:var(--k);font:inherit;font-weight:700;cursor:pointer}.hb-web .hb-b.wide{width:100%}.hb-web .hb-b.go{border-color:transparent;background:var(--g,#6b2fd6);color:#fff}.hb-web .hb-b.bad{color:#d33a3a}.hb-web .hb-b:disabled{opacity:.6}.hb-web .mini{min-height:44px;padding:0 6px;border:0;background:none;color:var(--a);font:inherit;font-weight:700;cursor:pointer}
.hb-web .field{display:grid;gap:6px;min-width:0}.hb-web label{font-weight:700;font-size:.92rem}.hb-web :is(input,select,textarea){width:100%;min-height:48px;padding:11px 13px;border:1px solid var(--l);border-radius:12px;background:color-mix(in srgb,var(--k) 5%,transparent);color:var(--k);font:inherit;font-size:16px}.hb-web option{color:#111;background:#fff}.hb-web textarea{resize:vertical}.hb-web :is(button,input,select,textarea):focus-visible{outline:3px solid var(--a);outline-offset:2px}
dialog.hb-dlg{width:min(480px,calc(100vw - 24px));max-height:min(88dvh,760px);margin:auto;padding:0;border:1px solid var(--l);border-radius:24px;background:var(--panel,var(--bg,#14112a));overflow:auto;overscroll-behavior:contain}dialog.hb-dlg::backdrop{background:#000a}.hb-in{display:grid;gap:14px;padding:18px}.hb-in>header{display:flex;align-items:center;justify-content:space-between;gap:12px}.hb-in>header h2{margin:0;font-size:1.2rem}`;
{const s=document.createElement("style");s.textContent=CSS;document.head.append(s)}
function web(){BTN="hb-b ";const s=document.createElement("style");s.textContent=WEB.replace(/\.hb-web /g,"html:root:root .hb ");document.head.append(s)}
return{setup,on,web,ask,post,act,text,signIn,swap,button,dialog,sums,sumOf,stars,comments,form,account,ico,SERVER,CLIENT,WHO,keep,me:()=>me,get conf(){return C}}
})();
