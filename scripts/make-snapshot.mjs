// Safe source export for the authenticated founder. No .git, .env, student state or build output.
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const files=[];
function walk(dir){for(const entry of readdirSync(join(root,dir),{withFileTypes:true})) {const path=dir+'/'+entry.name;if(entry.isDirectory()){if(!['dist','node_modules','assets'].includes(entry.name))walk(path);}else if(/\.(tsx?|mjs|py|css|html|md|sql|json|toml)$/.test(entry.name)&&!path.endsWith('/projectSnapshot.ts')&&!entry.name.includes('tsbuildinfo'))files.push(path);}}
for(const dir of ['client','server','shared','scripts','tests','skills','drizzle'])if(existsSync(join(root,dir)))walk(dir);
for(const name of ['README.md','AUDIT.md','DATA-PLAN.md','HAND-IN-HAND.md','ROADMAP.md','CHANGELOG.md','requirements.md','architecture.md','MANUS-MEGA-PROMPT.md','package.json','package-lock.json','vite.config.ts','tsconfig.base.json','app.config.ts','Dockerfile','netlify.toml','.env.example','.gitignore'])if(existsSync(join(root,name)))files.push(name);
const textFiles=[...new Set(files)].sort().map(path=>({path,content:readFileSync(join(root,path),'utf8')}));
const date=new Date().toISOString().slice(0,10);
writeFileSync(join(root,'server/src/projectSnapshot.ts'),'// GENERATED safe founder-only source snapshot. Never import in public client.\nexport const SNAPSHOT_DATE = '+JSON.stringify(date)+';\nexport const PROJECT_FILES: {path:string;content:string}[] = '+JSON.stringify(textFiles)+';\n');
console.log(`Safe source snapshot: ${textFiles.length} files; date ${date}. No secrets or private records included.`);
