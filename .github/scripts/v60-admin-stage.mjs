import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {expand,buildPlan} from '../../admin/plan.js';
const git=(...a)=>execFileSync('git',a,{encoding:'utf8'}).trim();
const ref={sha:git('rev-parse','HEAD')};
const payload=process.env.REVIEWED_DRAFT;
if(!payload||Buffer.byteLength(payload)>60000)throw Error('Missing or oversized reviewed draft');
if(process.env.GITHUB_ACTIONS==='true'){
 let ev=JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH,'utf8'));
 if(process.env.GITHUB_REPOSITORY!=='shakeel277/LG-V60-FILES'||process.env.GITHUB_REF!=='refs/heads/main'||process.env.GITHUB_EVENT_NAME!=='workflow_dispatch'||process.env.GITHUB_ACTOR!=='shakeel277'||process.env.GITHUB_TRIGGERING_ACTOR!=='shakeel277'||String(ev.sender?.id)!=='239198759')throw Error('Only the verified owner can run this on main');
}
const raw=fs.readFileSync('index.html','utf8'),d=JSON.parse(payload),pkg=expand(raw,ref,d),plan=buildPlan(raw,ref,pkg);
if(plan.entries.length===0)throw Error('No reviewed files');
for(const f of plan.entries){
 if(!/^(index\.html|sitemap\.xml|rom\/[a-z0-9-]+\.html)$/.test(f.path))throw Error('Unexpected file path');
 const p=path.resolve(f.path);
 if(fs.existsSync(p)&&fs.lstatSync(p).isSymbolicLink())throw Error('Symlink not allowed');
 if(fs.existsSync(path.dirname(p))&&fs.lstatSync(path.dirname(p)).isSymbolicLink())throw Error('Symlinked folder not allowed');
 if(f.sha===null){if(f.path==='index.html'||f.path==='rom/index.html'||f.path==='sitemap.xml')throw Error('Protected file');if(fs.existsSync(p))fs.unlinkSync(p);}
 else {fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,f.content,'utf8');}
}
const allowed=new Set(plan.entries.map(f=>f.path));const actual=execFileSync('git',['status','--porcelain','--untracked-files=all'],{encoding:'utf8'}).trimEnd().split('\n').filter(Boolean).map(x=>x.slice(3));
if(!actual.length||actual.some(x=>!allowed.has(x)))throw Error('Unexpected worktree changes or no meaningful changes');
console.log('Reviewed source '+ref.sha+'; staged '+actual.length+' allowed content files:');
actual.forEach(p=>console.log(p));
