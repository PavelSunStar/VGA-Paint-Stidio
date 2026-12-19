const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','VGA_Studio.html'));
const server=http.createServer((req,res)=>{res.writeHead(200,{'Content-Type':'text/html; charset=UTF-8'});res.end(html)});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
  const ctx=await browser.newContext({viewport:{width:1440,height:950},acceptDownloads:true}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.message)});p.on('dialog',d=>d.accept());
  await p.goto('http://127.0.0.1:'+server.address().port+'/VGA_Studio.html');await p.waitForFunction(()=>recoveryReady);assert.equal(await p.locator('.version').textContent(),'V3.26.0 · LOCAL');
  const png=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=4;c.height=1;const x=c.getContext('2d');['#ff0000','#00ff00','#0000ff'].forEach((v,i)=>{x.fillStyle=v;x.fillRect(i,0,1,1)});return c.toDataURL().split(',')[1]});
  const [chooser]=await Promise.all([p.waitForEvent('filechooser'),p.locator('#open').click()]);await chooser.setFiles({name:'PaletteTest.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});await p.waitForFunction(()=>!busy&&items.some(a=>a.name==='PaletteTest.png'));
  await p.locator('[data-format="256"]').click();await p.locator('#palStart').fill('100');await p.locator('#palCount').fill('10');await p.locator('#palApplyFrame').click();
  const raw=()=>p.evaluate(()=>Array.from(paletteCache.frames[0].raw)),words=()=>p.evaluate(()=>Array.from(psBase().slice(100,103))),pixel=(id,x)=>p.evaluate(([id,x])=>Array.from($(id).getContext('2d').getImageData(x,0,1,1).data),[id,x]);
  const original=await raw();assert.deepEqual(original,[102,101,100,0]);
  await p.locator('#psOpen').click();await p.locator('#psDialog').waitFor({state:'visible'});assert.equal(await p.locator('#psGrid .ps-swatch').count(),256);
  await p.locator('#psGrid [data-index="100"]').click();await p.locator('#psGrid [data-index="102"]').click({modifiers:['Shift']});assert.equal(await p.locator('#psProFrom').inputValue(),'100');assert.equal(await p.locator('#psProTo').inputValue(),'102');assert.equal(await p.locator('#psGrid .ps-pro-range-cell').count(),3);
  await p.locator('#psProA').fill('#000000');await p.locator('#psProB').fill('#ffffff');await p.locator('#psProGradient').click();assert.deepEqual(await words(),[0,0x8410,65535]);assert.deepEqual(await raw(),original);
  assert.deepEqual(await pixel('psCanvas',0),[255,255,255,255]);assert.deepEqual(await pixel('psProCompareCanvas',0),[255,0,0,255]);assert.equal((await pixel('psCanvas',3))[3],0);
  await p.locator('#psProUndo').click();assert.equal((await words())[2],0xF800);await p.locator('#psProRedo').click();assert.equal((await words())[2],65535);
  await p.locator('#psBankName').fill('METAL');await p.locator('#psBankAdd').click();await p.locator('#psBankName').fill('STEEL');await p.locator('#psProRename').click();
  const bankId=await p.evaluate(()=>paletteBanks[0].id);assert.equal(await p.evaluate(()=>paletteBanks[0].name),'STEEL');
  await p.locator('#psProCompare').selectOption(String(bankId));await p.locator('#psProReverse').click();assert.deepEqual(await words(),[65535,0x8410,0]);assert.deepEqual(await pixel('psProCompareCanvas',0),[255,255,255,255]);assert.deepEqual(await pixel('psCanvas',0),[0,0,0,255]);
  await p.locator('#psGrid [data-index="100"]').click();await p.locator('#psFileInput').setInputFiles({name:'colors.hex',mimeType:'text/plain',buffer:Buffer.from('ff0000\n00ff00\n0000ff\n')});await p.waitForFunction(()=>psBase()[100]===0xF800&&psBase()[102]===0x001F);
  assert.deepEqual(await words(),[0xF800,0x07E0,0x001F]);assert.deepEqual(await raw(),original);
  await p.locator('#psProCycleRange').click();assert.equal(await p.locator('#psCycleStart').inputValue(),'100');assert.equal(await p.locator('#psCycleCount').inputValue(),'3');
  await p.locator('#psCyclePeriod').fill('100');await p.locator('#psCycleAdd').click();assert.equal(await p.evaluate(()=>paletteCycles.length),1);
  await p.locator('#psProScrub').evaluate(el=>{el.value='100';el.dispatchEvent(new Event('input',{bubbles:true}));});await p.waitForFunction(()=>psProScrub&&psElapsed===100);assert.deepEqual(await p.evaluate(()=>Array.from(psCurrentPhase.slice(100,103))),[0x07E0,0x001F,0xF800]);assert.deepEqual(await words(),[0xF800,0x07E0,0x001F]);
  await p.locator('#psPlay').click();await p.waitForFunction(()=>psPlaying&&psElapsed>100);await p.locator('#psGrid [data-index="100"]').click();await p.locator('#psWord').fill('0xFFFF');await p.locator('#psWord').press('Tab');assert.equal(await p.evaluate(()=>psPlaying),true);assert.equal(await p.evaluate(()=>psBase()[100]),65535);await p.locator('#psPlay').click();
  await p.locator('#psProLockRange').click();assert.equal(await p.evaluate(()=>paletteLocks.get(100)),65535);assert.equal(await p.evaluate(()=>paletteCache.base[100]),65535);
  const locked=await raw();await p.locator('#psProA').fill('#000000');await p.locator('#psProGradient').click();assert.equal(await p.evaluate(()=>psBase()[100]),65535);assert.deepEqual(await raw(),locked);
  const [gpl]=await Promise.all([p.waitForEvent('download'),p.locator('#psProExportGPL').click()]);const exported=fs.readFileSync(await gpl.path(),'utf8');assert.match(exported,/^GIMP Palette/);assert.equal(exported.split('\n').filter(x=>/^\d+ \d+ \d+/.test(x)).length,256);
  await p.locator('#psClose').click();await p.evaluate(()=>recoveryCheckpoint(true));await p.waitForFunction(()=>recoveryHead!==null&&recoveryStamp===projectStamp());
  await p.reload();await p.waitForFunction(()=>recoveryReady);assert.deepEqual(await raw(),locked);assert.equal(await p.evaluate(()=>paletteBanks[0].name),'STEEL');assert.equal(await p.evaluate(()=>paletteCycles.length),1);assert.equal(await p.evaluate(()=>paletteLocks.get(100)),65535);
  await p.locator('#uiLanguage').selectOption('en');await p.locator('#psOpen').click();assert.equal(await p.locator('#psProGradient').textContent(),'Gradient');assert.equal(await p.locator('#psProRename').textContent(),'Rename selected');assert.equal(await p.locator('#psProCycleRange').textContent(),'From selection');
  assert.deepEqual(errors,[]);await ctx.close();console.log('ALL PALETTE PRO TESTS PASSED');
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
