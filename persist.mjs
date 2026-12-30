import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const dir=await mkdtemp(join(tmpdir(),'neo-rxdb-study-'));
const errors=[];
async function launch(){
  const c=await chromium.launchPersistentContext(dir,{executablePath:process.env.LOCAL_TEST_CHROMIUM,headless:true,args:['--no-sandbox'],viewport:{width:1280,height:850}});
  await c.route('**/*',r=>{let u=new URL(r.request().url());return ['http:','https:'].includes(u.protocol)&&u.hostname!=='127.0.0.1'?r.abort():r.continue()});
  const attach=p=>p.on('pageerror',e=>errors.push(e.message));
  c.on('page',attach);let p=c.pages()[0]||await c.newPage();attach(p);return [c,p];
}
const row=(p,side)=>p.locator('.'+side+'-grid:visible').locator('.neo-grid-row[data-record-id]').filter({has:p.locator('[data-field="symbol"]',{hasText:'SYM-001'})}).first();
const values=async(p,side)=>Promise.all(['price','revision'].map(async f=>Number((await row(p,side).locator('[data-field="'+f+'"]').innerText({timeout:2000})).replaceAll(',',''))));
let c,p;
try{
 [c,p]=await launch(); await p.goto('http://127.0.0.1:39774/apps/rxdbInventory/index.html');
 await expect(row(p,'right')).toBeVisible({timeout:30000});
 assert.deepEqual(await values(p,'right'),[10001,0]);
 const tab=p.locator('.neo-tab-header-button',{hasText:'Filtered local inventory'});await tab.click();
 const pop=p.locator('.neo-dashboard-dock-tabs').filter({has:tab}).getByRole('button',{name:'pop out',exact:true});
 await expect(pop).toBeVisible();
 const [detached]=await Promise.all([p.waitForEvent('popup'),pop.click()]);
 await expect(row(detached,'left')).toBeVisible({timeout:20000});
 await row(detached,'left').getByRole('button',{name:'+1',exact:true}).click();
 await expect.poll(async()=>[await values(p,'right'),await values(detached,'left')],{timeout:12000}).toEqual([[10002,1],[10002,1]]);
 console.log('FIRST PROCESS: actual detached-window commit visible on both grids');
 await c.close(); c=null; // fully shuts down Chromium process and all workers
 [c,p]=await launch();await p.goto('http://127.0.0.1:39774/apps/rxdbInventory/index.html');
 await expect(row(p,'right')).toBeVisible({timeout:30000});await expect(row(p,'left')).toBeVisible();
 assert.deepEqual(await values(p,'right'),[10002,1]);assert.deepEqual(await values(p,'left'),[10002,1]);
 assert.equal(errors.length,0);console.log('PASS NEW PROCESS: same persistent profile, all-new App Worker read 10002/rev1 from actual IndexedDB; both rendered grids agree');
 await p.screenshot({path:'persisted.png'});
}finally{await c?.close();await rm(dir,{recursive:true,force:true})}
