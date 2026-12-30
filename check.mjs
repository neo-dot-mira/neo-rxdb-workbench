import {chromium,expect} from '@playwright/test';
import {attachPageSharedAppWorker} from './node_modules/neo.mjs/test/playwright/sharedWorkerAppWorker.mjs';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.LOCAL_TEST_CHROMIUM || undefined,headless:true,args:['--no-sandbox']});
const c=await browser.newContext({viewport:{width:1280,height:850}, reducedMotion:'reduce'});
await c.route('**/*',r=>{let u=new URL(r.request().url());return ['http:','https:'].includes(u.protocol)&&u.hostname!=='127.0.0.1'?r.abort():r.continue()});
const errors=[];
function attach(p){p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)});p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text().slice(0,200))});}
const page=await c.newPage();attach(page);c.on('page',attach);
let worker, popup;
const grid=(p,side)=>p.locator(`.${side}-grid:visible`);
const getRow=(p,side)=>grid(p,side).locator('.neo-grid-row[data-record-id]').filter({has:p.locator('[data-field="symbol"]',{hasText:'SYM-001'})}).first();
const value=async (p,side,field)=>Number((await getRow(p,side).locator(`[data-field="${field}"]`).innerText({timeout:2000})).replaceAll(',',''));
let rootId; 
const workerState=()=>worker.evaluate(id=>{
 const desk=Neo.get(id), provider=desk.getStateProvider();
 const source=provider.getStore('feed'), left=provider.getStore('left'), right=provider.getStore('right'), record=source.getRow('SYM-001');
 const pane=Neo.get(desk.getPaneDeclaration('left')?.id) || desk.resolveLivePane('left');
 return {root:source.count,left:left.count,right:right.count,record:record?.id,price:record?.price,revision:record?.revision,sourceId:source.id,counts:source.session?.connectCount,generation:source.session?.generation,status:source.status,detail:source.statusDetail,paneId:pane?.id,windowId:pane?.windowId,leftShares:left.getRow('SYM-001')===record,rightShares:right.getRow('SYM-001')===record,storeId:record?.storeId};
},rootId);
try {
 await page.goto('http://127.0.0.1:39774/apps/rxdbInventory/index.html');
 await expect(page.locator('.rxdb-workspace')).toBeVisible({timeout:30000});
 rootId=await page.locator('.rxdb-workspace').getAttribute('id');
 worker=await attachPageSharedAppWorker({browser,page});assert(worker);
 await expect.poll(async()=>{let s=await workerState();console.log('READY',JSON.stringify(s));return s.status==='ready'&&s.root===64&&s.left===64&&s.right===64},{timeout:20000}).toBe(true);
 await expect(getRow(page,'left')).toBeVisible({timeout:15000}); await expect(getRow(page,'right')).toBeVisible({timeout:15000});
 await expect(grid(page,'left').locator('.quote-feed-status')).toContainText('LIVE');
 await expect(grid(page,'left').locator('.quote-feed-status')).toBeInViewport();
 assert.equal(await value(page,'left','price'),10001);assert.equal(await value(page,'right','price'),10001);
 const filter=grid(page,'left').locator('input').first(); await filter.fill('SYM-001');
 await expect.poll(async()=> (await workerState()).left,{timeout:10000}).toBe(1);
 const start=await workerState();assert.equal(start.counts,1);assert(start.leftShares&&start.rightShares);
 console.log('BEFORE',JSON.stringify(start)); assert.equal(await worker.evaluate(id=>Neo.get(id).getStateProvider().getStore('feed').session.sdk.storage.name,rootId),'dexie');
 await worker.evaluate(id=>{const desk=Neo.get(id),sp=desk.getStateProvider(),source=sp.getStore('feed'), left=sp.getStore('left'), right=sp.getStore('right'),pane=Neo.get(desk.getPaneDeclaration('left').id);globalThis.__neoRxdbProof={desk,source,left,right,pane,grid:pane.down({className:'Neo.examples.rxdbInventory.QuoteGrid'}),record:source.getRow('SYM-001'),session:source.session}},rootId);
 const continuity=()=>worker.evaluate(id=>{let r=globalThis.__neoRxdbProof,d=Neo.get(id),p=d.getStateProvider(),s=p.getStore('feed'),l=p.getStore('left'),rr=p.getStore('right');return {desk:r.desk===d,source:r.source===s,left:r.left===l,right:r.right===rr,pane:r.pane===Neo.get(r.pane.id),grid:r.grid===r.pane.down({className:'Neo.examples.rxdbInventory.QuoteGrid'})&&r.grid.store===l,record:r.record===s.getRow('SYM-001'),session:r.session===s.session,shares:l.getRow('SYM-001')===r.record&&rr.getRow('SYM-001')===r.record,paneWindow:r.pane.windowId,sourceCount:s.count,leftCount:l.count,rightCount:rr.count,connects:s.session.connectCount}},rootId);
 const all=x=>['desk','source','left','right','pane','grid','record','session','shares'].every(k=>x[k]);
 const tab=page.locator('.neo-tab-header-button',{hasText:'Filtered local inventory'}); await expect(tab).toBeVisible(); await tab.click();
 const pop=page.locator('.neo-dashboard-dock-tabs').filter({has:tab}).getByRole('button',{name:'pop out',exact:true}); await expect(pop).toBeVisible({timeout:10000});
 [popup]=await Promise.all([page.waitForEvent('popup'),pop.click()]);
 await expect(getRow(popup,'left')).toBeVisible({timeout:20000});
 await expect(grid(popup,'left').locator('input').first()).toHaveValue('SYM-001');
 await expect(grid(popup,'left').locator('.quote-feed-status')).toContainText('LIVE');
 await expect(grid(popup,'left').locator('.quote-feed-status')).toBeInViewport();
 let detached=await continuity();console.log('DETACHED',JSON.stringify(detached));assert(all(detached));assert.notEqual(detached.paneWindow,start.windowId);assert.equal(detached.leftCount,1);assert.equal(detached.rightCount,64);
 await getRow(popup,'left').getByRole('button',{name:'+1',exact:true}).click();
 await expect.poll(async()=>[await value(popup,'left','price'),await value(page,'right','price'),await value(popup,'left','revision')],{timeout:12000}).toEqual([10002,10002,1]);
 const updated=await continuity();console.log('COMMITTED POPUP',JSON.stringify(updated));assert(all(updated));assert.equal(updated.connects,1);
 await popup.screenshot({path:'popup.png'});await popup.close({runBeforeUnload:true});
 await expect(tab).toBeVisible({timeout:20000});await tab.click();await expect(grid(page,'left').locator('input').first()).toHaveValue('SYM-001');
 await expect.poll(async()=>[await value(page,'left','price'),await value(page,'right','price'),await value(page,'left','revision')],{timeout:12000}).toEqual([10002,10002,1]);
 const returned=await continuity();console.log('RETURNED',JSON.stringify(returned));assert(all(returned));assert.equal(returned.paneWindow,start.windowId);assert.equal(returned.leftCount,1);assert.equal(returned.rightCount,64);assert.equal(returned.connects,1);
 await page.screenshot({path:'returned.png'});
 assert.equal(errors.length,0);console.log('PASS actual RxDB commit from native detached grid, reflected in both live views, same root/child store/record/session/pane references, retained filter on return');
}catch(e){console.error('FAIL',e.stack,'errors',errors);console.log('BODY',await page.locator('body').innerText({timeout:3000}).catch(()=>''));if(worker&&rootId)console.log('WORKER STATE',await workerState().catch(e=>String(e)));await page.screenshot({path:'failure.png'}).catch(()=>{});process.exitCode=1;}
finally{await worker?.close();await browser.close()}
