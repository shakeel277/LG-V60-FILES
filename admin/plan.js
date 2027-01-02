const REPO='shakeel277/LG-V60-FILES',SAFE_KEYS=['profile','communities','postOrder','folderOrder','customFolders','homeHide','folderImages','folderImageSettings','guides','commands','kdz','network','nt','drive','donate','poll','google','work','workInfo','checks','app','ads','later','pages','rev'];
const SAME=(a,b)=>JSON.stringify(a)===JSON.stringify(b),fail=m=>{throw new Error(m)};
const folderOf=p=>p.folder||(p.cat==="ROM"?(p.rom==="Thunder OS"?"Thunder OS":"Custom ROMs"):({"Guide":"Guides","Stock ROM":"Stock ROMs (KDZ)","Network/IMEI":"Network Fix","ADB/Fastboot":"ADB & Fastboot","Module/Patch":"Modules & Patches"}[p.cat]||"Other files"));
const postLinks=p=>[...(p.linksManaged?[]:[p.url&&{t:"Download",u:p.url,category:"download",icon:"download"},p.url2&&{t:"Mirror",u:p.url2,category:"mirror",icon:"globe"}]),...(p.links||[])].filter(x=>x&&x.t&&x.u);
const stepsOf=l=>(l||[]).map(x=>String(x).trim()).filter(Boolean);
const sizeText=n=>n>=1048576?(n/1048576).toFixed(1)+" MB":Math.max(1,Math.round(n/1024))+" KB";
const workFile=w=>w.file&&/^files\/[a-f0-9]{12}\/[A-Za-z0-9][A-Za-z0-9._-]*$/.test(w.file.path)?w.file:null;
const filmId=u=>{const t=String(u||"").trim(),m=/^(?:https?:\/\/)?(?:www\.|m\.|music\.)?(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])/.exec(t);return m?m[1]:""};
"use strict";
// A page of its own for every ROM, module and app on the website, written as plain HTML so Google can read and list it.
// Made on the phone at every Publish. Only pages that changed are sent.
const RomPages=(()=>{
const HOME="https://www.lgv60.dev/",esc=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const PIC=/(?![©®™])[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u200D\u20E3]/gu,tidy=t=>String(t||"").replace(PIC,"").replace(/^\s*\|\s*/,"").replace(/\s{2,}/g," ").trim();
const url=u=>{try{const x=new URL(String(u));return/^https?:$/.test(x.protocol)?x.href:""}catch(e){return""}},real=x=>x&&x!=="Not applicable",when=d=>{const x=new Date(d+"T00:00:00Z");return isNaN(x)?"":x.getUTCDate()+" "+["January","February","March","April","May","June","July","August","September","October","November","December"][x.getUTCMonth()]+" "+x.getUTCFullYear()};
const ICON=new Set(["download","cloud-download","rotate-ccw","box","shield","users","send","message-circle","megaphone","video","globe","terminal","file-archive","wrench","image","check-circle","hard-drive","layers","copy","rocket","external"]),ico=n=>'<svg class="ic" aria-hidden="true"><use href="/app/icons.svg#i-'+n+'"/></svg>';
const img=u=>/^(screenshots|folder-images)\/[\w./-]+$/.test(u||"")?"/"+u:/^https:\/\//.test(u||"")?u:"",lines=t=>String(t||"").split("\n").map(s=>s.trim()).filter(Boolean);
const slugOf=t=>{const s=tidy(t).normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,60).replace(/-+$/,"");return!s?"":/v60/.test(s)?s:s+"-lg-v60"};
const SLUG=/^[a-z0-9][a-z0-9-]{1,90}$/;
// An address stays the same for good, also when the title changes later. Google and shared links rely on that.
function slugs(posts,content,before=[]){
 const had=content.pages||{},out={},used=new Set(["index"]),items=[...posts,...(content.work||[]).filter(w=>w&&w.id&&w.title)],old=new Map(before.map(p=>[p.id,p]));
 items.forEach(p=>{const s=had[p.id];if(SLUG.test(s||"")&&!used.has(s)){out[p.id]=s;used.add(s)}});
 items.forEach(p=>{if(out[p.id])return;let s=slugOf((old.get(p.id)||p).title)||slugOf(p.id)||"file-"+p.id.toLowerCase().replace(/[^a-z0-9]/g,"");if(used.has(s))s+="-"+p.id.toLowerCase().replace(/[^a-z0-9]/g,"").slice(-5);if(used.has(s)||!SLUG.test(s))return;out[p.id]=s;used.add(s)});return out
}
function prose(text){
 let out="",list=false;const end=()=>{if(list){out+="</ul>";list=false}},linked=s=>s.split(/(https?:\/\/\S+)/).map((x,i)=>i%2&&url(x)?'<a href="'+esc(url(x))+'" rel="nofollow noopener noreferrer" target="_blank">'+esc(x)+"</a>":esc(x)).join("");
 String(text||"").split("\n").forEach(raw=>{const s=raw.trim(),plain=s.replace(PIC,"").replace(/\s{2,}/g," ").trim(),b=/^[•●▪◦‣*–-]\s*/.exec(plain),sign=s.search(PIC)===0;PIC.lastIndex=0;if(!plain){if(!s)end();return}
  const t=b?plain.slice(b[0].length):plain;if(/:$/.test(t)&&t.length<70){end();out+="<h3>"+esc(t.slice(0,-1))+"</h3>";return}if(b||sign){if(!list){out+='<ul class="ticks">';list=true}const no=/^[❌🚫⛔]/u.test(s);out+="<li"+(no?' class="no"':"")+">"+ico(no?"x":"check")+"<span>"+linked(t)+"</span></li>";return}end();out+="<p>"+linked(t)+"</p>"});end();return out
}
const box=(icon,title,body)=>'<section class="box"><h2>'+ico(icon)+esc(title)+"</h2>"+body+"</section>",ticks=(l,cls)=>'<ul class="ticks">'+l.map(x=>"<li"+(cls?' class="'+cls+'"':"")+">"+ico(cls?"x":"check")+"<span>"+esc(x)+"</span></li>").join("")+"</ul>";
const KIND={module:"Module",app:"App",tool:"Tool",script:"Script",patch:"Patch",link:"Link",other:"File"},TYPE={"Thunder OS":"ROM","Custom ROMs":"ROM","PORT ROM":"ROM"};
function shell(o){
 return'<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'+(o.ads?'<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+esc(o.ads)+'" crossorigin="anonymous"></script>\n':"")+'<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>'+esc(o.title)+'</title>\n<meta name="description" content="'+esc(o.text)+'">\n<link rel="canonical" href="'+esc(o.url)+'">\n<meta property="og:site_name" content="LG V60 by Dark">\n<meta property="og:type" content="website">\n<meta property="og:title" content="'+esc(o.title)+'">\n<meta property="og:description" content="'+esc(o.text)+'">\n<meta property="og:url" content="'+esc(o.url)+'">\n'+(o.pic?'<meta property="og:image" content="'+esc(new URL(o.pic,HOME).href)+'">\n<meta name="twitter:card" content="summary_large_image">\n':"")+'<link rel="stylesheet" href="/app/page.css?v='+o.code+'">\n'+(o.data||[]).map(d=>'<script type="application/ld+json">'+JSON.stringify(d).replace(/</g,"\\u003c")+"</script>\n").join("")+'<script>try{if(localStorage.getItem("v60_mode2")==="light")document.documentElement.dataset.mode="light"}catch(e){}</script>\n</head>\n<body'+(o.id?' data-id="'+esc(o.id)+'" data-title="'+esc(o.name)+'"':"")+'>\n<header><a href="/">'+ico("arrow-left")+'LG V60 by Dark</a><button class="mode" id="mode" type="button" aria-label="Change between night and light mode">'+ico("contrast")+'</button></header>\n<main id="post">\n'+o.body+'\n</main>\n<footer>Unofficial community site. Flashing can erase your data and may void your warranty. Back up before you start.<br><a href="/rom/">All LG V60 ROMs and files</a>, <a href="/privacy.html">Privacy policy</a></footer>\n<script src="/app/page.js?v='+o.code+'" defer></script>\n</body>\n</html>\n'
}
const crumbs=(name,u)=>({"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"LG V60 by Dark",item:HOME},{"@type":"ListItem",position:2,name:"ROMs and files",item:HOME+"rom/"},...(name?[{"@type":"ListItem",position:3,name,item:u}]:[])]});
const short=t=>{const s=tidy(t).replace(/\s+/g," ");return s.length<158?s:s.slice(0,155).replace(/\s\S*$/,"")+"..."};
function filmPart(v){const id=typeof filmId==="function"?filmId(v):"";return id?box("video","Video",'<a class="film" data-film="'+id+'" href="https://www.youtube.com/watch?v='+id+'" target="_blank" rel="noopener noreferrer"><img src="https://i.ytimg.com/vi/'+id+'/hqdefault.jpg" alt="" loading="lazy" width="480" height="360"><span>'+ico("play")+"Play the video</span></a>"):""}
const linkPart=(name,l,file)=>{const first=file?null:l.find(x=>x.category==="download")||l[0];return'<div class="links">'+(file?'<a class="main" data-get="1" href="/'+esc(file.path)+'" download="'+esc(file.name)+'">'+ico("download")+"Download ("+esc(sizeText(file.size))+")</a>":"")+[...(first?[first]:[]),...l.filter(x=>x!==first)].map(x=>"<a"+(x===first?' class="main"':"")+(["download","mirror"].includes(x.category)||(x===first&&!["community","telegram","xda"].includes(x.category))?' data-get="1"':"")+' href="'+esc(url(x.u))+'" target="_blank" rel="nofollow noopener noreferrer">'+ico(ICON.has(x.icon)?x.icon:"external")+esc(tidy(x.t))+"</a>").join("")+"</div>"};
const shotPart=(name,l)=>l.length?"<section><h2>"+ico("image")+'Screenshots</h2><div class="shots" tabindex="0" role="group" aria-label="Screenshots">'+l.map((s,n)=>'<img src="'+esc(s)+'" alt="Screenshot '+(n+1)+" of "+esc(name)+'" loading="lazy">').join("")+"</div></section>":"";
const morePart=(title,l,map)=>l.length?"<section><h2>"+ico("layers")+esc(title)+'</h2><div class="more">'+l.map(x=>'<a href="/rom/'+map[x.id]+'.html">'+(img((x.shots||[])[0])?'<img src="'+esc(img(x.shots[0]))+'" alt="" loading="lazy">':"")+esc(tidy(x.title))+"<small>"+esc([real(x.android)&&x.android,x.ver,x.date&&when(x.date)].filter(Boolean).join(", "))+"</small></a>").join("")+"</div></section>":"";
function postPage(p,posts,map,o){
 const name=tidy(p.title),links=postLinks(p),shots=(p.shots||[]).map(img).filter(Boolean),rom=TYPE[folderOf(p)]==="ROM",u=HOME+"rom/"+map[p.id]+".html",v60=/v60/i.test(name),chg=String(p.chg||"").split("|").map(s=>s.trim()).filter(Boolean),bugs=p.bugsOptions||[],past=(Array.isArray(p.old)?p.old:[]).filter(x=>x&&x.v),state={stable:"Stable",beta:"Beta",test:"Testing"}[p.status];
 const title=name+(v60?"":" for LG V60")+(real(p.android)&&!name.includes(p.android)?" ("+p.android+")":"")+(rom?" ROM download":" download"),text=short(name+(v60?"":" for the LG V60 ThinQ 5G")+". "+[real(p.android)&&p.android,real(p.build)&&p.build,p.size,state].filter(Boolean).join(", ")+". "+(chg.length?chg.join(", "):p.desc||""));
 const facts=[["layers",p.rom],["smartphone",p.android],["box",p.build],["hard-drive",p.size],["calendar",p.date&&when(p.date)]].filter(x=>real(x[1]));
 const body=[shots[0]?'<img class="cover" src="'+esc(shots[0])+'" alt="'+esc(name)+' on the LG V60">':"","<h1>"+esc(name)+(v60?"":" <span>for LG V60 ThinQ 5G</span>")+"</h1>",p.credit||p.by?'<p class="by">'+esc([p.credit&&"By "+tidy(p.credit),p.by&&"Shared by "+tidy(p.by)].filter(Boolean).join(". "))+"</p>":"",
  '<ul class="facts">'+(state?'<li class="'+p.status+'">'+state+"</li>":"")+facts.map(([i,x])=>"<li>"+ico(i)+esc(x)+"</li>").join("")+"</ul>",
  p.desc?box("info",rom?"About this ROM":"About this file",prose(p.desc)):"",chg.length?box("file-text","Changelog",ticks(chg)):"",filmPart(p.video),
  (p.work||[]).length||bugs.length||p.bugs?box("check-circle","What works on the LG V60",((p.work||[]).length?'<ul class="facts">'+p.work.map(x=>"<li>"+ico("check")+esc(x)+"</li>").join("")+"</ul>":"")+(bugs.length||p.bugs?"<h3>Known bugs</h3>":"")+(bugs.length?ticks(bugs,"no"):"")+(p.bugs?prose(p.bugs):"")):"",
  (p.steps||[]).length?box("list-checks","How to install "+(rom?name:"it"),"<ol>"+stepsOf(p.steps).map(x=>"<li>"+esc(x)+"</li>").join("")+"</ol>"):"",shotPart(name,shots.slice(1)),
  links.length?box("download",links.some(x=>["download","mirror"].includes(x.category))?"Download "+name:"Community & release information",links.some(x=>["community","telegram"].includes(x.category))?"<p>Community links open an external channel, not a direct ROM file. Check the maintainer for availability.</p>"+linkPart(name,links):"<p>The links open the service where the file is kept.</p>"+linkPart(name,links)):"",
  past.length?'<section class="box old"><h2>'+ico("rotate-ccw")+"Older versions</h2>"+past.map(x=>"<details><summary>"+esc(x.v)+(x.date?"<small>"+esc(when(x.date))+"</small>":"")+"</summary>"+(x.chg?ticks(lines(x.chg)):"")+linkPart("",(x.links||[]).filter(l=>l&&l.t&&url(l.u))).replace(/ class="main"| data-get="1"/g,"")+"</details>").join("")+"</section>":"",
  '<div id="live"></div>',p.credits?'<p class="by">Credits: '+esc(tidy(p.credits))+"</p>":"",morePart(rom?"More ROMs for the LG V60":"More like this",posts.filter(x=>x!==p&&map[x.id]&&folderOf(x)===folderOf(p)).sort((a,b)=>String(b.date||"").localeCompare(String(a.date||""))||a.id.localeCompare(b.id)).slice(0,6),map)].filter(Boolean).join("\n");
 return shell({...o,id:p.id,name,title,text,url:u,pic:shots[0],body,data:[{"@context":"https://schema.org","@type":"SoftwareApplication",name,operatingSystem:real(p.android)?p.android:"Android",applicationCategory:"UtilitiesApplication",url:u,description:text,...(shots[0]?{image:new URL(shots[0],HOME).href}:{}),...(p.date&&p.date<=o.today?{datePublished:p.date}:{}),...(p.credit?{author:{"@type":"Person",name:tidy(p.credit)}}:{}),offers:{"@type":"Offer",price:"0",priceCurrency:"USD"}},crumbs(name,u)]})
}
function workPage(w,all,map,o){
 const name=tidy(w.title),u=HOME+"rom/"+map[w.id]+".html",v60=/v60/i.test(name),kind=KIND[w.type]||"File",f=workFile(w),l=(w.links||[]).filter(x=>x&&x.t&&url(x.u)),shots=(w.shots||[]).map(img).filter(Boolean),state={working:["Working","stable"],testing:["Testing","beta"],stopped:["Stopped","test"]}[w.state],text=short(name+(v60?"":" for the LG V60")+(w.ver?", "+w.ver:"")+". "+(w.desc||""));
 const body=['<div class="wk">'+(img(w.image)?'<img src="'+esc(img(w.image))+'" alt="">':"<span>"+ico(ICON.has(w.icon)?w.icon:"box")+"</span>")+"<div><h1>"+esc(name)+'</h1><p class="by">'+esc(o.own)+"</p></div></div>",
  '<ul class="facts">'+(state?'<li class="'+state[1]+'">'+state[0]+"</li>":"")+[["box",[kind,w.ver].filter(Boolean).join(" ")],["shield",{yes:"Root needed",no:"No root needed",any:"Root or no root"}[w.root]],["smartphone",w.works],["hard-drive",f&&sizeText(f.size)],["calendar",w.date&&when(w.date)]].filter(x=>x[1]).map(([i,x])=>"<li>"+ico(i)+esc(x)+"</li>").join("")+"</ul>",
  f||l.length?box("download","Download "+name,linkPart(name,l,f)+(w.id==="wmy922kop"&&w.ver==="V5.8.3"&&l.some(x=>x.u==="https://raw.githubusercontent.com/shakeel277/V60-Toolkit/main/toolkit/V60-Toolkit-33.apk")?'<p>Official original-signed APK · Build 33 · 1.09 MB</p><p style="overflow-wrap:anywhere">SHA-256: <code>0a92dc755d76465ae20c2c564c0ee90c99f4bced34db5e71c80d578f965c77ca</code></p>':"")):"",w.desc?box("info","About "+name,prose(w.desc)):"",filmPart(w.video),(w.with||[]).length?box("check-circle","Works with",'<ul class="facts">'+w.with.map(x=>"<li>"+ico("check")+esc(x)+"</li>").join("")+"</ul>"):"",(w.steps||[]).length?box("list-checks","How to install","<ol>"+stepsOf(w.steps).map(x=>"<li>"+esc(x)+"</li>").join("")+"</ol>"):"",shotPart(name,shots),'<div id="live"></div>',morePart("More by Dark",all.filter(x=>x!==w&&map[x.id]).slice(0,6),map)].filter(Boolean).join("\n");
 return shell({...o,id:w.id,name,title:name+(w.ver?" "+w.ver:"")+(v60?"":" for LG V60")+" "+kind.toLowerCase()+" download",text,url:u,pic:shots[0]||img(w.image),body,data:[{"@context":"https://schema.org","@type":"SoftwareApplication",name,operatingSystem:"Android",applicationCategory:"UtilitiesApplication",url:u,description:text,...(w.ver?{softwareVersion:w.ver}:{}),...(w.date&&w.date<=o.today?{datePublished:w.date}:{}),offers:{"@type":"Offer",price:"0",priceCurrency:"USD"}},crumbs(name,u)]})
}
// path -> text of everything that belongs to it: the pages, the list of all pages, sitemap and robots.txt.
function files(posts,content,o){
 const map=content.pages||slugs(posts,content),out=new Map(),work=(content.work||[]).filter(w=>w&&w.id&&w.title&&map[w.id]),x={ads:o.ads,code:o.code,today:o.today,own:(content.workInfo||{}).title||"Dark's work"},l=posts.filter(p=>map[p.id]);
 l.forEach(p=>out.set("rom/"+map[p.id]+".html",postPage(p,posts,map,x)));work.forEach(w=>out.set("rom/"+map[w.id]+".html",workPage(w,work,map,x)));
 const names=[...new Set([...["Thunder OS","Custom ROMs","PORT ROM","Modules & Patches"],...l.map(folderOf)])],part=(t,k)=>k.length?"<section><h2>"+ico("layers")+esc(t)+'</h2><div class="more">'+k.map(p=>'<a href="/rom/'+map[p.id]+'.html">'+(img((p.shots||[])[0])?'<img src="'+esc(img(p.shots[0]))+'" alt="" loading="lazy">':"")+esc(tidy(p.title))+"<small>"+esc([real(p.android)&&p.android,p.ver,p.date&&when(p.date)].filter(Boolean).join(", "))+"</small></a>").join("")+"</div></section>":"",byDay=(a,b)=>String(b.date||"").localeCompare(String(a.date||""))||a.id.localeCompare(b.id),n=l.filter(p=>TYPE[folderOf(p)]==="ROM").length;
 out.set("rom/index.html",shell({...x,title:"LG V60 ROMs: every custom ROM, port and module in one list",text:n+" ROMs for the LG V60 ThinQ 5G with Android version, known bugs, install steps and download links, plus modules and tools.",url:HOME+"rom/",pic:"",data:[crumbs()],body:"<h1>ROMs and files for the LG V60 ThinQ 5G</h1>\n<p class=\"by\">Every page lists the Android version, what works, known bugs, install steps and the download.</p>\n"+names.map(f=>part({"PORT ROM":"Port ROMs","Modules & Patches":"Modules and patches"}[f]||f,l.filter(p=>folderOf(p)===f).sort(byDay))).filter(Boolean).join("\n")+"\n"+part("Apps and tools by Dark",work)}));
 const newest=l.concat(work).map(p=>p.date||"").filter(d=>/^\d{4}-\d\d-\d\d$/.test(d)&&d<=o.today).sort().pop(),line=(u,d)=>"<url><loc>"+esc(u)+"</loc>"+(/^\d{4}-\d\d-\d\d$/.test(d||"")&&d<=o.today?"<lastmod>"+d+"</lastmod>":"")+"</url>";
 out.set("sitemap.xml",'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[line(HOME,newest),line(HOME+"rom/",newest),...l.concat(work).map(p=>line(HOME+"rom/"+map[p.id]+".html",p.date))].join("\n")+"\n</urlset>\n");
 out.set("robots.txt","# Written by the V60 Dark app\nUser-agent: *\nAllow: /\nSitemap: "+HOME+"sitemap.xml\n");
 if(GOOGLE.test(content.google||""))out.set(content.google,"google-site-verification: "+content.google);return out
}
const GOOGLE=/^google[a-z0-9]{8,40}\.html$/;
return{slugs,files,GOOGLE,HOME}
})();

function decodeJson(source,start){
 let d=0,inside=false,escaped=false;for(let i=start;i<source.length;i++){const ch=source[i];if(inside){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch==='"')inside=false;continue}if(ch==='"'){inside=true;continue}if(ch==='{'||ch==='[')d++;if(ch==='}'||ch===']'){if(--d===0){const raw=source.slice(start,i+1);return{data:JSON.parse(raw),end:i+1}}}}fail('Invalid website data block');
}
function parse(source){
 const marker='/*POSTS_START*/const PUBLISHED=',a=source.indexOf(marker);if(a<0||source.indexOf(marker,a+1)>=0)fail('Unexpected website source format');
 const start=a+marker.length,p=decodeJson(source,start);
 const delimiter=';var SITE_CONTENT=',b=p.end+delimiter.length;if(source.slice(p.end,b)!==delimiter)fail('Website data delimiter changed');
 const c=decodeJson(source,b);if(source.slice(c.end,c.end+14)!==';/*POSTS_END*/'||!Array.isArray(p.data)||!c.data||typeof c.data!=='object')fail('Website data is malformed');
 return{posts:p.data,content:c.data,start,pEnd:p.end,cStart:b,cEnd:c.end};
}
const enc=v=>JSON.stringify(v).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
function snapshot(raw,ref){
 const p=parse(raw);const content={};for(const k of SAFE_KEYS)if(Object.hasOwn(p.content,k))content[k]=structuredClone(p.content[k]);
 return {format:'v60-web-admin-preview-v1',repo:REPO,commit:ref.sha,rev:content.rev||0,posts:structuredClone(p.posts),content};
}
const SAFE_LINK=u=>{try{const x=new URL(u);return ['https:','http:'].includes(x.protocol)&&!x.username&&!x.password}catch(_){return false}};
function boundedString(v,n=120000){return typeof v==='string'&&v.length<=n}
function validId(v){return typeof v==='string'&&/^[\w-]{1,100}$/.test(v)}
function validImage(u){return typeof u==='string'&&(SAFE_LINK(u)||/^(screenshots|folder-images)\/[A-Za-z0-9_/-]+\.(png|jpg|jpeg|webp|gif|svg)$/i.test(u)||/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(u))}
function safeGuide(html){
 if(!boundedString(html,50000))fail('Guide text is too large');
 // Existing HTML is preserved exactly. New/revised HTML is not accepted on
 // this Worker; the native Admin supports rich guide editing.
 if(/[<>]/.test(html))fail('Changed guide HTML requires the native Admin. Use plain text or keep existing markup.');
 return html;
}
function assertEditorial(draft,base){
 if(!draft||!Array.isArray(draft.posts)||draft.posts.length>1000||!draft.content||Array.isArray(draft.content))fail('Invalid draft');
 if(Object.keys(draft.content).some(k=>!SAFE_KEYS.includes(k)))fail('Protected or unknown configuration');
 if(draft.content.rev!==base.content.rev||!SAME(draft.content.pages,base.content.pages))fail('Protected revision or page map changed');
 const ids=new Set(),old=new Map(base.posts.map(p=>[p.id,p]));
 for(const p of draft.posts){if(!p||!validId(p.id)||ids.has(p.id)||!boundedString(p.title,250)||!p.title.trim())fail('Invalid post title/ID');ids.add(p.id);if(SAME(old.get(p.id),p))continue;
  if(!['stable','beta','test','',undefined].includes(p.status))fail('Invalid post status');if(!boundedString(p.desc||'')||!boundedString(p.chg||''))fail('Post text too large');
  for(const l of p.links||[])if(!l||!boundedString(l.t,250)||!SAFE_LINK(l.u)||!['download','mirror','recovery','backup','manager','telegram','xda','community','custom'].includes(l.category))fail('Invalid post download/community link');
  for(const u of p.shots||[])if(!validImage(u)||(/^data:/i.test(u)&&!(old.get(p.id)?.shots||[]).includes(u)))fail('New binary screenshots require the original upload workflow');if(!SAME(p.zip,old.get(p.id)?.zip??null)&&p.zip)fail('New ROM files require upload workflow');
 }
 for(const k of ['work','communities','guides','later']){if(draft.content[k]!==undefined){if(!Array.isArray(draft.content[k])||draft.content[k].length>1000)fail('Invalid '+k);const seen=new Set();for(const p of draft.content[k]){if(!p||!validId(p.id)||seen.has(p.id))fail('Invalid or duplicate '+k+' ID');seen.add(p.id);const prev=(base.content[k]||[]).find(x=>x.id===p.id);if(SAME(p,prev))continue;if(k==='guides'){if(!boundedString(p.title,250)||!p.title.trim())fail('Invalid guide title');if(p.html!==prev?.html)safeGuide(p.html||'')}else if(k==='communities'){if(!boundedString(p.name,250)||!SAFE_LINK(p.url))fail('Invalid community link')}else if(k==='work'){if(!boundedString(p.title,250)||!p.title.trim())fail('Invalid app listing');for(const l of p.links||[])if(!SAFE_LINK(l.u)||!l.t)fail('Invalid app link');if(!SAME(p.file,prev?.file??null)&&p.file)fail('Binary APK/ZIP upload needs original signing/upload workflow');}else if(k==='later'){if(!p.title||!Number.isFinite(Date.parse(p.at)))fail('Scheduled post date invalid')}}}}
 // Keep private service/account config, ads, and arbitrary markup in advanced
 // settings unchanged until a dedicated production editor validates them.
 for(const k of ['ads','google','network','nt','drive','donate','poll','app','checks','commands','kdz'])if(!SAME(draft.content[k],base.content[k]))fail('Live publish for '+k+' is locked; use the existing native Admin for this setting. Other draft changes remain saved.');
 if(draft.content.profile?.photo!==base.content.profile?.photo&&draft.content.profile?.photo&&!validImage(draft.content.profile.photo))fail('Unsafe profile image');
 for(const [name,url] of Object.entries(draft.content.folderImages||{}))if(!boundedString(name,100)||!validImage(url))fail('Invalid folder image');
}
const publicToday=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
function buildPlan(raw,ref,package_){
 const old=parse(raw),base=snapshot(raw,ref);
 if(package_.repository!==REPO||package_.baseCommit!==ref.sha||package_.baseRevision!==base.rev||!SAME(package_.base,{posts:base.posts,content:base.content}))fail('GitHub changed since the draft was loaded. Export backup and reconnect before editing. No changes have been pushed.');
 const draft=package_.draft;assertEditorial(draft,base);
 const content=structuredClone(old.content);
 for(const k of SAFE_KEYS.filter(x=>x!=='rev'&&x!=='pages')){if(Object.hasOwn(draft.content,k))content[k]=structuredClone(draft.content[k]);else if(Object.hasOwn(base.content,k))delete content[k]}
 for(const g of content.guides||[]){const prev=(old.content.guides||[]).find(x=>x.id===g.id);if(g.html!==prev?.html){safeGuide(g.html||'');g.html=String(g.html||'').split('\n').map(line=>'<p>'+line.replace(/&/g,'&amp;')+'</p>').join('')}}
 const created=Date.parse(package_.createdAt);if(!Number.isFinite(created)||created>Date.now()+300000||created<Date.now()-7*86400000)fail('Draft review expired. Reload and review again.');content.rev=Math.max(created,Number(old.content.rev||0)+1);
 const before=structuredClone(old.content);const oldPosts=old.posts;
 const posts=structuredClone(draft.posts);
 const due=arr=>arr.filter(p=>!p.at||Date.parse(p.at)<=created);
 const beforeMap=RomPages.slugs(due(oldPosts),before,oldPosts);
 // Preserve current IDs/slugs. New IDs get stable new pages.
 before.pages=beforeMap;content.pages=RomPages.slugs(due(posts),content,oldPosts);
 const ads=raw.match(/client=(ca-pub-\d+)/)?.[1]||'',opts={ads,code:13,today:new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(created))};
 const genOld=RomPages.files(due(oldPosts),before,opts);
 const genNew=RomPages.files(due(posts),content,opts);
 const changedIds=new Set();
 const priorItems=new Map([...oldPosts,...(old.content.work||[])].map(p=>[p.id,p]));
 const nextItems=new Map([...posts,...(content.work||[])].map(p=>[p.id,p]));
 for(const id of new Set([...priorItems.keys(),...nextItems.keys()]))if(!SAME(priorItems.get(id),nextItems.get(id)))changedIds.add(id);
 const changedPages=new Set([...changedIds].flatMap(id=>[beforeMap[id],content.pages[id]].filter(Boolean).map(slug=>'rom/'+slug+'.html')));
 const entries=[{path:'index.html',mode:'100644',type:'blob',content:raw.slice(0,old.start)+enc(posts)+raw.slice(old.pEnd,old.cStart)+enc(content)+raw.slice(old.cEnd)}];
 for(const [path,text]of genNew){if(path==='robots.txt')continue;if(!/^rom\/[a-z0-9-]+\.html$|^sitemap\.xml$/.test(path))continue;if(genOld.get(path)!==text&&(path==='rom/index.html'||path==='sitemap.xml'||changedPages.has(path)))entries.push({path,mode:'100644',type:'blob',content:text})}
 for(const [path]of genOld)if(/^rom\/[a-z0-9-]+\.html$/.test(path)&&path!=='rom/index.html'&&!genNew.has(path))entries.push({path,mode:'100644',type:'blob',sha:null});
 if(entries.length>100||entries.some(x=>x.content&&new TextEncoder().encode(x.content).length>1800000))fail('Draft is too large for reviewed web publish. Use native Admin for binary uploads.');
 return {ref,entries,summary:package_.summary};
}

function compact(pkg){
 const old=new Map(pkg.base.posts.map(p=>[p.id,p])),next=new Map(pkg.draft.posts.map(p=>[p.id,p]));
 const edited=pkg.draft.posts.filter(p=>!SAME(p,old.get(p.id))),removed=pkg.base.posts.filter(p=>!next.has(p.id)).map(p=>p.id);
 const set={},unset=[];for(const k of SAFE_KEYS){if(!SAME(pkg.base.content[k],pkg.draft.content[k])){if(Object.hasOwn(pkg.draft.content,k))set[k]=pkg.draft.content[k];else unset.push(k)}}
 return {format:'v60-github-review-v1',repository:REPO,baseCommit:pkg.baseCommit,baseRevision:pkg.baseRevision,createdAt:pkg.createdAt,posts:{edited,removed,order:pkg.draft.posts.map(p=>p.id)},content:{set,unset}};
}
function expand(raw,ref,d){
 if(d?.format!=='v60-github-review-v1'||d.repository!==REPO||d.baseCommit!==ref.sha)fail('Draft does not match current main. Reload Admin.');
 const b=snapshot(raw,ref),base={posts:b.posts,content:b.content},draft=structuredClone(base);
 if(!Array.isArray(d.posts?.edited)||!Array.isArray(d.posts?.removed)||!Array.isArray(d.posts?.order)||!Array.isArray(d.content?.unset)||!d.content?.set||Array.isArray(d.content.set))fail('Invalid draft changes');
 const p=new Map(draft.posts.map(x=>[x.id,x]));for(const id of d.posts.removed){if(!p.delete(id))fail('Unknown removed post');}
 const visited=new Set();for(const post of d.posts.edited){if(!post||!validId(post.id)||visited.has(post.id))fail('Invalid edited post');visited.add(post.id);p.set(post.id,post);}
 if(d.posts.order.length!==p.size||new Set(d.posts.order).size!==p.size||d.posts.order.some(id=>!p.has(id)))fail('Invalid post order');
 draft.posts=d.posts.order.map(id=>p.get(id));
 for(const k of Object.keys(d.content.set)){if(!SAFE_KEYS.includes(k))fail('Invalid configuration key');draft.content[k]=d.content.set[k]}
 for(const k of d.content.unset){if(!SAFE_KEYS.includes(k)||Object.hasOwn(d.content.set,k))fail('Invalid removed configuration key');delete draft.content[k]}
 return {repository:REPO,baseCommit:ref.sha,baseRevision:d.baseRevision,createdAt:d.createdAt,base,draft};
}
export {REPO,snapshot,buildPlan,compact,expand};
