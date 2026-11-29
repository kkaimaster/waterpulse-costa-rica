import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
const files=execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(Boolean);
const patterns=[/sb_secret_[A-Za-z0-9_-]{20,}/,/\b(?:ghp_|github_pat_)[A-Za-z0-9_]{30,}/,/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,/postgres(?:ql)?:\/\/[^\s:]+:[^\s@]{4,}@/];
const hits=[];
for(const path of files){if(/\.(png|pdf|ico|jpg|webp)$/.test(path))continue;const text=readFileSync(path,'utf8');if(patterns.some(p=>p.test(text)))hits.push(path);}
if(hits.length){console.error('Potential private credentials found in: '+hits.join(', '));process.exitCode=1;}else console.log(`No private credential patterns found in ${files.length} tracked files.`);
