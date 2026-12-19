const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','VGA_Studio.html')),server=http.createServer((req,res)=>{res.writeHead(200,{'Content-Type':'text/html; charset=UTF-8'});res.end(html)});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;try{
 browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 const ctx=await browser.newContext({viewport:{width:1440,height:950},acceptDownloads:true}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.message)});p.on('dialog',d=>d.accept());
 await p.goto('http://127.0.0.1:'+server.address().port+'/VGA_Studio.html');await p.waitForFunction(()=>recoveryReady);assert.equal(await p.locator('.version').textContent(),'V3.26.0 · LOCAL');
 const bytes=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=24;c.height=8;const ctx=c.getContext('2d');['#ff0000','#0000ff','#ffff00'].forEach((v,i)=>{ctx.fillStyle=v;ctx.fillRect(i*8,0,8,8)});return c.toDataURL().split(',')[1]});
 const [chooser]=await Promise.all([p.waitForEvent('filechooser'),p.locator('#open').click()]);await chooser.setFiles({name:'Tree.png',mimeType:'image/png',buffer:Buffer.from(bytes,'base64')});await p.waitForFunction(()=>!busy&&items.some(a=>a.name==='Tree.png'));
 await p.locator('[data-mode="sheet"]').click();await p.locator('#tileW').fill('8');await p.locator('#tileW').press('Tab');await p.locator('#tileH').fill('8');await p.locator('#tileH').press('Tab');await p.waitForFunction(()=>plan.count===3);
 await p.locator('#tileOpen').click();await p.locator('#tileDialog').waitFor({state:'visible'});await p.locator('#tileFit').click();
 await p.locator('#tilePalette .tile-card').first().click();await p.locator('#levelAnimDetails > summary').click();await p.locator('details:has(> #levelAnimName) > summary').click();
 await p.locator('#levelAnimName').fill('TREE');await p.locator('#levelAnimSequence').fill('1-3');await p.locator('#levelAnimFPS').fill('10');await p.locator('#levelAnimMode').selectOption('loop');await p.locator('#levelAnimCreate').click();
 assert.equal(await p.evaluate(()=>animationGroups.find(g=>g.name==='TREE').refs.length),3);assert.equal(await p.locator('#levelAnimStrip button').count(),3);
 await p.locator('#levelAnimRate').selectOption('200');await p.locator('#levelAnimPhase').fill('100');await p.locator('#levelAnimStagger').check();await p.locator('#levelAnimAssign').click();
 assert(await p.evaluate(()=>tileActive().animated[0].rate===200&&tileActive().animated[0].phase===1&&tileActive().animated[0].stagger));
 await p.locator('#tileUndo').click();assert.equal(await p.evaluate(()=>tileActive().animated.length),0);await p.locator('#tileRedo').click();assert.equal(await p.evaluate(()=>tileActive().animated[0].rate),200);
 await p.locator('#levelAnimPause').click();await p.locator('#levelAnimSeek').fill('0');assert(await p.evaluate(()=>levelAnimPaused&&levelElapsed===0));
 const dot=async(x,y)=>{await p.locator('#tileCanvas').scrollIntoViewIfNeeded();const pt=await p.evaluate(([x,y])=>{const c=$('tileCanvas'),r=c.getBoundingClientRect(),{cw,ch}=tileCellScale(tileActive());return{x:r.x+(x+.5)*cw-parseFloat(c.style.left||0),y:r.y+(y+.5)*ch-parseFloat(c.style.top||0)}},[x,y]);await p.mouse.click(pt.x,pt.y)};
 for(const x of [0,2,4]) await dot(x,0);
 const colors=async(id='tileCanvas')=>p.evaluate(id=>{const c=$(id),ctx=c.getContext('2d'),{cw,ch}=id==='tileCanvas'?tileCellScale(tileActive()):{cw:8,ch:8};return [0,2,4].map(x=>{const d=ctx.getImageData(x*cw+Math.floor(cw/2),Math.floor(ch/2),1,1).data;return d[2]>200?'B':d[1]>200?'Y':d[0]>200?'R':'?';}).join('')},id);
 assert.equal(await colors(),'BYR');await p.locator('#levelAnimSeek').fill('50');assert.equal(await colors(),'YRB');
 await p.locator('#tileProCameraOn').check();assert.equal(await colors('tileProCamera'),'YRB');
 await p.locator('#levelAnimSeek').fill('0');assert.equal(await colors('tileProCamera'),'BYR');
 // Pause, advance from a known time, and stop without modifying any map cells or collision data.
 await p.locator('#levelAnimPause').click();await p.waitForFunction(()=>levelElapsed>=40);await p.locator('#levelAnimPause').click();const paused=await p.evaluate(()=>levelElapsed);await p.waitForTimeout(100);assert.equal(await p.evaluate(()=>levelElapsed),paused);
 await p.locator('#levelAnimRestart').click();assert.equal(await p.evaluate(()=>levelElapsed),0);
 assert.equal(await p.evaluate(()=>tileActive().collision.filter(Boolean).length),0);
 const hdr=await p.evaluate(()=>tileMapHeader(tileActive(),tileFrames(),'Test',animationGroups));assert(hdr.includes('TileAnimRate[]')&&hdr.includes('TileAnimPhaseMs[]')&&hdr.includes('TileAnimStagger[]'));
 await p.locator('#tileClose').click();await p.evaluate(()=>recoveryCheckpoint(true));await p.waitForFunction(()=>recoveryHead!==null&&recoveryStamp===projectStamp());await p.reload();await p.waitForFunction(()=>recoveryReady);
 assert(await p.evaluate(()=>tileMaps[0].animated[0].rate===200&&tileMaps[0].animated[0].phase===1&&tileMaps[0].animated[0].stagger));
 await p.locator('#uiLanguage').selectOption('en');await p.locator('#tileOpen').click();await p.locator('#levelAnimDetails > summary').click();assert.equal(await p.locator('#levelAnimAssign').textContent(),'Bind / update');assert.equal(await p.locator('label[for="levelAnimPhase"]').textContent(),'Phase shift, ms');assert.equal(await p.locator('#levelAnimRate').inputValue(),'200');
 await p.locator('#levelAnimSeek').fill('50');await p.locator('#levelAnimSeek').fill('0');assert.equal(await colors(),'BYR');
 // Demo must open a separate workspace and leave the user's map intact.
 const [demo]=await Promise.all([ctx.waitForEvent('page'),p.locator('#levelAnimDemo').click()]);demo.on('pageerror',e=>errors.push(e.message));await demo.waitForFunction(()=>typeof tileMaps!=='undefined'&&typeof $==='function'&&tileMaps[0]?.animated.length===4&&$('tileDialog').open);assert.equal(await demo.evaluate(()=>recoveryDB),null);assert.equal(await demo.evaluate(()=>tileMaps[0].name),'Twilight Courtyard');assert.equal(await p.evaluate(()=>tileMaps[0].animated.length),1);await demo.close();
 assert.deepEqual(errors,[]);await ctx.close();console.log('ALL ANIMATED TILE TESTS PASSED');
}finally{if(browser)await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
