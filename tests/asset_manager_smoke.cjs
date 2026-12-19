const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','VGA_Studio.html'));
const server=http.createServer((req,res)=>{res.writeHead(200,{'Content-Type':'text/html; charset=UTF-8'});res.end(html)});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/VGA_Studio.html';let browser;
 try{
  browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
  const ctx=await browser.newContext({viewport:{width:1440,height:950}}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await p.goto(url);await p.waitForFunction(()=>recoveryReady);assert.equal(await p.locator('.version').textContent(),'V3.26.0 · LOCAL');
  const initial=await p.evaluate(()=>({uid:items[0].uid,ref:plan.frames[0].refKey,raw:Array.from(previewCache.raw),payload:plan.payload}));
  await p.locator('#amOpen').click();await p.locator('#assetDialog').waitFor({state:'visible'});assert.equal(await p.locator('#amCards .am-card').count(),2);assert.equal(await p.locator('#amTotal').textContent(),'2');assert.equal(await p.locator('#amSpriteBytes').textContent(),'150 KiB');assert.equal(await p.locator('#amCards img').count(),2);
  await p.locator('[data-asset-key="image:'+initial.uid+'"]').click();assert.equal(await p.locator('#amAssetName').textContent(),'Intro.png');
  await p.locator('#amNewFolder').click();await p.locator('#amFolderName').fill('Корабли');await p.locator('#amFolderSave').click();const fid=await p.evaluate(()=>assetMeta.folders[0].id);
  await p.locator('#amAlias').fill('Главный корабль');await p.locator('#amTags').fill('hero, ship');await p.locator('#amAssignFolder').selectOption(String(fid));await p.locator('#amApply').click();
  assert.equal(await p.locator('#amAssetName').textContent(),'Главный корабль');
  await p.locator('#amSearch').fill('hero');assert.equal(await p.locator('#amCards .am-card').count(),1);
  await p.locator('#amListMode').click();assert(await p.locator('#amCards').evaluate(x=>x.classList.contains('list')));
  await p.locator('#amClear').click();await p.locator('[data-folder="'+fid+'"]').click();assert.equal(await p.locator('#amCards .am-card').count(),1);
  await p.locator('#amRenameFolder').click();await p.locator('#amFolderName').fill('Герои');await p.locator('#amFolderSave').click();assert.match(await p.locator('[data-folder="'+fid+'"]').textContent(),/Герои/);
  await p.locator('#amClose').click();assert.deepEqual(await p.evaluate(()=>Array.from(previewCache.raw)),initial.raw);assert.equal(await p.evaluate(()=>plan.frames[0].refKey),initial.ref);
  const saved=await p.evaluate(async()=>await makeProjectDocument({quiet:true}));assert.equal(saved.assetManager.entries[0][1].alias,'Главный корабль');assert.equal(saved.sources[0].name,'Intro.png');assert.equal(saved.version,1);
  console.log('PASS catalog thumbnails, estimates, folders, alias, tags, search, list, unchanged pixels');
  await p.evaluate(()=>recoveryCheckpoint(true));await p.waitForFunction(()=>recoveryHead!==null&&recoveryStamp===projectStamp());await p.reload();await p.waitForFunction(()=>recoveryReady);assert.equal(await p.evaluate(()=>assetMeta.folders[0].name),'Герои');
  await p.locator('#uiLanguage').selectOption('en');await p.locator('#amOpen').click();await p.waitForFunction(()=>$('amTotalLabel').textContent==='Resources');assert.equal(await p.locator('#amSearch').getAttribute('placeholder'),'Search name, tags, ID…');assert.match(await p.locator('#amTypes').textContent(),/All resources/);
  await p.locator('[data-folder="'+fid+'"]').click();await p.locator('[data-asset-key="image:'+initial.uid+'"]').click();assert.equal(await p.locator('#amAssetName').textContent(),'Главный корабль');assert.equal(await p.locator('#amApply').textContent(),'Save properties');
  p.once('dialog',d=>d.accept());await p.locator('#amRemoveFolder').click();assert.equal(await p.evaluate(()=>assetMeta.folders.length),0);assert.equal(await p.evaluate(()=>items.length),1);assert.equal(await p.evaluate(()=>assetMeta.entries[0][1].folder),0);
  await p.locator('[data-asset-key="sprite:'+initial.ref+'"]').dblclick();assert(!(await p.locator('#assetDialog').isVisible()));assert.equal(await p.evaluate(()=>activeFrame),0);assert.equal(await p.evaluate(()=>items[0].name),'Intro.png');
  console.log('PASS persistence, EN localization, Cyrillic names, non-destructive folder removal and open frame');
  // Make a real additional source by importing through the manager's append action.
  const png=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=8;c.height=8;c.getContext('2d').fillRect(0,0,8,8);return c.toDataURL().split(',')[1]});
  await p.locator('#amOpen').click();const [chooser]=await Promise.all([p.waitForEvent('filechooser'),p.locator('#amImport').click()]);await chooser.setFiles({name:'Tile.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});await p.waitForFunction(()=>!busy&&items.length===2);assert.equal(await p.evaluate(()=>assetMeta.entries.length),1);
  await p.locator('#amOpen').click();assert.equal(await p.locator('#amCards .am-card').count(),4);await p.locator('#amClose').click();
  // New project clears organization metadata too.
  await p.locator('#menuFile').click();p.once('dialog',d=>d.accept());await p.locator('[data-workspace-action="newWorkspace"]').click();await p.waitForFunction(()=>items.length===0);assert.equal(await p.evaluate(()=>assetMeta.entries.length),0);
  await p.locator('#amOpen').click();assert(await p.locator('#amEmpty').isVisible());assert.equal(await p.locator('#amTotal').textContent(),'0');await p.locator('#amClose').click();
  assert.deepEqual(errors,[]);console.log('PASS append import and new/empty workspace');await ctx.close();console.log('ALL ASSET MANAGER TESTS PASSED');
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
