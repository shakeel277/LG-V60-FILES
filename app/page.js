"use strict";
/* The live part of a ROM's own page: night and light, download counts, votes, bug reports, reviews and the video. The page itself is plain HTML. */
(()=>{
const $=id=>document.getElementById(id),NS="http://www.w3.org/2000/svg",root=document.documentElement,id=document.body.dataset.id,name=document.body.dataset.title||"",live=$("live");
const h=(tag,o,...kids)=>{const e=document.createElement(tag);for(const k in o||{})if(o[k]!=null&&o[k]!==false)k==="class"?e.className=o[k]:e.setAttribute(k,o[k]);e.append(...kids.flat(9).filter(x=>x!=null&&x!==false));return e};
const ico=n=>{const s=document.createElementNS(NS,"svg"),u=document.createElementNS(NS,"use");s.setAttribute("class","ic");s.setAttribute("aria-hidden","true");u.setAttribute("href","/app/icons.svg#i-"+n);s.append(u);return s};
const box=(icon,title,...kids)=>h("section",{class:"box"},h("h2",{},ico(icon),title),...kids);
const mode=$("mode");if(mode)mode.onclick=()=>{const l=root.dataset.mode==="light";l?delete root.dataset.mode:root.dataset.mode="light";try{localStorage.setItem("v60_mode2",l?"dark":"light")}catch(e){}};
/* The player is loaded only when somebody wants to see the video. */
document.addEventListener("click",e=>{const a=e.target.closest("a.film");if(!a||!/^[\w-]{11}$/.test(a.dataset.film||""))return;e.preventDefault();const f=h("iframe",{class:"film",src:"https://www.youtube-nocookie.com/embed/"+a.dataset.film+"?autoplay=1&rel=0",title:"Video of "+name,allow:"autoplay; encrypted-media; picture-in-picture; fullscreen",allowfullscreen:"",referrerpolicy:"strict-origin-when-cross-origin"});a.replaceWith(f)});
if(!live||!id)return;
/* Downloads and votes: a free counter adds one per phone or computer. It gets only the name of the post. */
const COUNT="https://abacus.jasoncameron.dev/",count=async(kind,key)=>{const r=await fetch(COUNT+kind+"/lgv60.dev/"+key,{cache:"no-store"});if(r.status===404)return 0;if(!r.ok)throw new Error("count");return(await r.json()).value||0},key=String(id).replace(/[^A-Za-z0-9_-]/g,"").slice(0,48),mem=(k,v)=>{try{if(v)localStorage.setItem(k,JSON.stringify(v));return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}};
const s={},row=h("div",{class:"votes"}),note=h("p",{role:"status"}),mine=()=>(mem("v60_votes")||{})[id];
const send=async k=>{if(mine())return;mem("v60_votes",{...(mem("v60_votes")||{}),[id]:k});s[k]=(s[k]||0)+1;paint();try{s[k]=await count("hit",k+"-"+key)}catch(e){const v=mem("v60_votes")||{};delete v[id];mem("v60_votes",v);s[k]--}paint()};
const paint=()=>{const v=mine(),ok=s.ok||0,n=ok+(s.bad||0);row.replaceChildren(...[["ok","thumbs-up","It works"],["bad","thumbs-down","Problem"]].map(([k,i,t])=>{const b=h("button",{type:"button","aria-pressed":String(v===k)},ico(i),t+(s.dl===undefined?"":" "+(s[k]||0)));b.disabled=!!v&&v!==k;b.onclick=()=>send(k);return b}));
 note.textContent=s.off?"The counts are not available right now.":s.dl===undefined?"Counting":(n?"It worked for "+ok+" of "+n+". ":"No votes yet. ")+"Downloaded on "+s.dl+(s.dl===1?" device.":" devices.")};
live.append(box("thumbs-up","Did it work on your phone?",row,note));paint();
Promise.all(["dl","ok","bad"].map(k=>count("get",k+"-"+key))).then(([d,o,x])=>{s.dl=Math.max(d,s.dl||0);s.ok=Math.max(o,s.ok||0);s.bad=Math.max(x,s.bad||0)}).catch(()=>{s.off=true}).finally(paint);
$("post").addEventListener("click",e=>{const a=e.target.closest("a[data-get]");if(!a)return;const l=mem("v60_dl")||[];if(l.includes(id))return;mem("v60_dl",[...l,id].slice(-500));count("hit","dl-"+key).then(n=>{s.dl=n;paint()}).catch(()=>{})});
/* Bug reports and reviews, when the owner has switched them on. The address of the server is part of the home page's data. */
fetch("/",{cache:"no-cache"}).then(r=>r.text()).then(t=>{
 const m=/\/\*POSTS_START\*\/const PUBLISHED=[\s\S]*?;var SITE_CONTENT=([\s\S]*?);\/\*POSTS_END\*\//.exec(t),hub=JSON.parse(m[1]).hub;if(!hub||hub.on===false||!hub.url)return;
 const j=document.createElement("script");j.src="/app/hub.js?v=13";j.onload=()=>{Hub.web();Hub.setup(hub,{root:"/",toast:x=>{const e=h("div",{class:"toast",role:"status"},x);document.body.append(e);setTimeout(()=>e.remove(),3800)},app:"Website"});if(!Hub.on())return;const b=h("section",{class:"box hb-hold"});b.hidden=true;b.append(Hub.bugs(id,name));live.append(b,h("section",{class:"box"},Hub.comments(id,name)))};document.head.append(j)
}).catch(()=>{});
})();
