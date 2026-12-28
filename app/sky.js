"use strict";
// Reads the forecast of MET Norway and draws it.
const SKY=(()=>{
const HOUR=3600000;
// Only what is needed is kept: hour, temperature, humidity, wind, then sky and rain for the next 1 and 6 hours, highest and lowest of the 6 hours.
const pack=raw=>raw.properties.timeseries.map(({time,data:d})=>{const i=d.instant.details,a=d.next_1_hours,b=d.next_6_hours,x=(b&&b.details)||{};return[Date.parse(time)/HOUR,i.air_temperature,i.relative_humidity,i.wind_speed,a?a.summary.symbol_code:"",a?a.details.precipitation_amount||0:0,b?b.summary.symbol_code:"",x.precipitation_amount||0,x.air_temperature_max,x.air_temperature_min]}).filter(r=>Number.isFinite(r[0])&&Number.isFinite(r[1])).slice(0,100);
function kind(code){
 const s=String(code||""),night=/_night$/.test(s),n=s.replace(/_(day|night|polartwilight)$/,"");
 const k=/thunder/.test(n)?"storm":/sleet/.test(n)?"sleet":/snow/.test(n)?"snow":/heavyrain/.test(n)?"pour":/lightrain/.test(n)?"drizzle":/rain/.test(n)?"rain":n==="fog"?"fog":n==="cloudy"?"cloudy":n==="partlycloudy"?"partly":n==="fair"?"fair":"clear";return{k,night}
}
const WORDS={clear:["Clear sky","Saaf aasman"],fair:["Mostly clear","Zyada tar saaf"],partly:["Partly cloudy","Kuch badal"],cloudy:["Cloudy","Badal"],fog:["Fog","Dhund"],drizzle:["Light rain","Halki barish"],rain:["Rain","Barish"],pour:["Heavy rain","Tez barish"],sleet:["Sleet","Barish aur barf"],snow:["Snow","Barf bari"],storm:["Thunderstorm","Garaj chamak"]};
const word=(k,ur)=>(WORDS[k]||WORDS.clear)[ur?1:0];
const icon=({k,night})=>({clear:night?"moon":"sun",fair:night?"cloud-moon":"cloud-sun",partly:night?"cloud-moon":"cloud-sun",cloudy:"cloud",fog:"cloud-fog",drizzle:"cloud-drizzle",rain:"cloud-rain",pour:"cloud-rain-wind",sleet:"cloud-snow",snow:"cloud-snow",storm:"cloud-lightning"})[k];
// What it feels like, the way Yr does it: heat index when hot and humid, wind chill when cold and windy.
function feels(t,rh,ms){
 if(t>26&&rh>40){const f=t*9/5+32,h=-42.379+2.04901523*f+10.14333127*rh-.22475541*f*rh-.00683783*f*f-.05481717*rh*rh+.00122874*f*f*rh+.00085282*f*rh*rh-.00000199*f*f*rh*rh;return Math.max(t,(h-32)*5/9)}
 if(t<10&&ms>1.33){const v=(ms*3.6)**.16;return Math.min(t,13.12+.6215*t-11.37*v+.3965*t*v)}return t
}
function now(list,at=Date.now()){
 const h=at/HOUR,found=list.findLastIndex(r=>r[0]<=h),n=found<0&&list.length&&list[0][0]-h<2?0:found;if(n<0||h-list[list.length-1][0]>0)return null;
 const a=list[n],b=list[n+1]||a,p=b[0]>a[0]?Math.max(0,(h-a[0])/(b[0]-a[0])):0,mix=i=>a[i]+(b[i]-a[i])*p,t=mix(1),day=list.filter(r=>r[0]>=h-1&&r[0]<=h+24).flatMap(r=>[r[1]]);
 return{t,feels:feels(t,mix(2),mix(3)),hum:mix(2),wind:mix(3)*3.6,sky:kind(a[4]||a[6]),hi:Math.max(t,...day),lo:Math.min(t,...day)}
}
const hours=(list,at=Date.now(),n=12)=>list.filter(r=>r[0]>at/HOUR&&r[4]).slice(0,n).map(r=>({at:r[0]*HOUR,t:r[1],sky:kind(r[4]),mm:r[5]}));
function days(list,at=Date.now()){
 const m=new Map(),today=new Date(at).toDateString();
 for(const r of list){const d=new Date(r[0]*HOUR),k=d.toDateString();if(k===today)continue;const x=m.get(k)||{at:d.getTime(),t:[],mm:0,noon:99,sky:null};x.t.push(r[1]);if(!r[4]){if(Number.isFinite(r[8]))x.t.push(r[8]);if(Number.isFinite(r[9]))x.t.push(r[9])}x.mm+=r[4]?r[5]:r[7];const far=Math.abs(d.getHours()-12);if(far<x.noon&&(r[4]||r[6])){x.noon=far;x.sky=kind(r[6]||r[4])}m.set(k,x)}
 return[...m.values()].filter(x=>x.t.length>2&&x.sky).slice(0,6).map(x=>({at:x.at,hi:Math.max(...x.t),lo:Math.min(...x.t),mm:x.mm,sky:{...x.sky,night:false}}))
}
const deg=(t,f)=>Math.round(f?t*9/5+32:t)+"\u00b0";

// ===== places =====
let cities;
const load=url=>cities=cities||fetch(url).then(r=>{if(!r.ok)throw new Error("cities");return r.json()}).then(s=>s.split("\n").map(l=>{const[n,c,a,b]=l.split("|");return{n,c,lat:+a,lon:+b}})).catch(e=>{cities=null;throw e});
const km=(a,b,c,d)=>{const r=Math.PI/180,x=(d-b)*r*Math.cos((a+c)/2*r),y=(c-a)*r;return Math.hypot(x,y)*6371};
// The list starts with the biggest cities: the first one close by is the name people use.
function near(l,lat,lon){let best=null,d=1e9;for(const c of l){if(Math.abs(c.lat-lat)>1.2)continue;const k=km(lat,lon,c.lat,c.lon);if(k<9)return{...c,km:k};if(k<d){d=k;best=c}}return best&&d<70?{...best,km:d}:null}
const plain=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
function find(l,q,n=8){const s=plain(q.trim());if(!s)return[];const a=[],b=[];for(const c of l){const x=plain(c.n);if(x.startsWith(s))a.push(c);else if(b.length<n&&x.includes(s))b.push(c);if(a.length>=n)break}return[...a,...b].slice(0,n)}

// ===== the little moving picture, in the colors of the theme =====
const CLOUD='<path class="sk-cloud" d="M17 45h27a10 10 0 0 0 1.500-19.900A14.500 14.500 0 0 0 18 22.500 11.300 11.300 0 0 0 17 45z"/>',RAYS='<g class="sk-rays"><path d="M32 6v7M32 51v7M6 32h7M51 32h7M13.600 13.600l5 5M45.400 45.400l5 5M50.400 13.600l-5 5M18.600 45.400l-5 5"/></g>';
const drops=(n,cls)=>Array.from({length:n},(_,i)=>`<path class="${cls}" style="--n:${i}" d="M${20+i*(24/(n-1))} 48v7"/>`).join(""),flakes='<g class="sk-flakes">'+[0,1,2].map(i=>`<circle class="sk-flake" style="--n:${i}" cx="${21+i*11}" cy="51" r="2.200"/>`).join("")+"</g>";
function art({k,night}){
 const sun=night?'<path class="sk-moon" d="M43 37A17 17 0 1 1 27 15a13.500 13.500 0 0 0 16 22z"/>':RAYS+'<circle class="sk-sun" cx="32" cy="32" r="12"/>',small='<g transform="translate(20 -5) scale(.72)">'+sun+"</g>";
 const s={clear:sun,fair:small+'<g transform="translate(-2 8) scale(.86)">'+CLOUD+"</g>",partly:small+CLOUD,cloudy:'<g class="sk-back" transform="translate(15 -6) scale(.76)">'+CLOUD+"</g>"+CLOUD,fog:'<g transform="translate(0 -7)">'+CLOUD+'</g><path class="sk-fog" d="M14 46h34"/><path class="sk-fog two" d="M20 54h30"/>',drizzle:CLOUD+drops(3,"sk-drop"),rain:CLOUD+drops(4,"sk-drop"),pour:CLOUD+drops(5,"sk-drop fast"),sleet:CLOUD+drops(3,"sk-drop")+flakes,snow:CLOUD+flakes,storm:CLOUD+drops(3,"sk-drop fast")+'<path class="sk-bolt" d="M34 38l-8 11h7l-3 10 10-13h-7z"/>'}[k];
 return'<svg class="sk" viewBox="0 0 64 64" aria-hidden="true">'+s+"</svg>"
}
return{pack,kind,word,icon,now,hours,days,deg,load,near,find,art,km}
})();
