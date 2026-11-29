import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
const surface=process.argv[2];
if(!['pwa','website'].includes(surface))throw new Error('Expected pwa or website');
const {version}=JSON.parse(readFileSync('package.json','utf8'));
writeFileSync(`apps/${surface}/dist/release.json`,JSON.stringify({project:'WaterPulse Costa Rica',surface,version,commit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),built_at:new Date().toISOString()},null,2)+'\n');
