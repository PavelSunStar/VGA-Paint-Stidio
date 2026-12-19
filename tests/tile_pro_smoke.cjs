const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),JSZip=require('jszip');
const html=fs.readFileSync(path.join(__dirname,'..','VGA_Studio.html'));
const server=http.createServer((req,res)=>{res.writeHead(200,{'Content-Type':'text/html; charset=UTF-8'});res.end(html)});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
  const ctx=await browser.newContext({viewport:{width:1440,height:950},acceptDownloads:true}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.message)});p.on('dialog',d=>d.accept());
  await p.goto('http://127.0.0.1:'+server.address().port+'/VGA_Studio.html');await p.waitForFunction(()=>recoveryReady);assert.equal(await p.locator('.version').textContent(),'V3.26.0 · LOCAL');
  const png=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=16;c.height=8;const x=c.getContext('2d');x.fillStyle='#ff0000';x.fillRect(0,0,8,8);x.fillStyle='#00aaff';x.fillRect(8,0,8,8);return c.toDataURL().split(',')[1]});
  const [chooser]=await Promise.all([p.waitForEvent('filechooser'),p.locator('#open').click()]);await chooser.setFiles({name:'Tiles.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});await p.waitForFunction(()=>!busy&&items.some(a=>a.name==='Tiles.png'));
  await p.locator('[data-mode="sheet"]').click();await p.locator('#tileW').fill('8');await p.locator('#tileW').press('Tab');await p.locator('#tileH').fill('8');await p.locator('#tileH').press('Tab');await p.waitForFunction(()=>plan.count===2);
  await p.locator('#tileOpen').click();await p.locator('#tileDialog').waitFor({state:'visible'});await p.locator('#tileFit').click();
  const point=async(x,y)=>{await p.locator('#tileCanvas').scrollIntoViewIfNeeded();return p.evaluate(([x,y])=>{const c=$('tileCanvas'),r=c.getBoundingClientRect(),{cw,ch}=tileCellScale(tileActive());return{x:r.x+(x+.5)*cw-parseFloat(c.style.left||0),y:r.y+(y+.5)*ch-parseFloat(c.style.top||0)}},[x,y]);};
  const dot=async(x,y)=>{const a=await point(x,y);await p.mouse.click(a.x,a.y);};
  const drag=async(x,y,u,v)=>{const a=await point(x,y),b=await point(u,v);await p.mouse.move(a.x,a.y);await p.mouse.down();await p.mouse.move(b.x,b.y,{steps:5});await p.mouse.up();};
  const cell=(x,y,l=0)=>p.evaluate(([x,y,l])=>tileActive().layers[l].cells[y*tileActive().w+x],[x,y,l]);
  const occupied=(l=0)=>p.evaluate(l=>tileActive().layers[l].cells.filter(Boolean).length,l);
  await p.locator('#tileProSize').selectOption('3');await dot(2,2);assert.equal(await occupied(),9);
  await p.locator('#tileProSize').selectOption('1');await p.locator('#tileProLine').click();await drag(6,1,9,1);assert.equal(await occupied(),13);
  await p.locator('#tileProOutline').click();await drag(6,3,9,5);assert.equal(await occupied(),23);assert.equal(await cell(7,4),0);
  await p.locator('#tileProSelect').click();await drag(1,1,3,3);assert.deepEqual(await p.evaluate(()=>tileProSelection),{x:1,y:1,w:3,h:3});
  await p.locator('#tileProCopy').click();await p.locator('#tileProPaste').click();await dot(12,1);assert.equal(await occupied(),32);
  await p.locator('#tileProMove').click();await drag(12,1,13,6);assert.equal(await cell(12,1),0);assert((await cell(13,6))>0);
  await p.locator('#tileUndo').click();assert((await cell(12,1))>0);await p.locator('#tileRedo').click();assert((await cell(13,6))>0);
  await p.locator('#tileProCollisionType').selectOption('2');await p.locator('#tileProCollisionFrom').click();assert.equal(await p.evaluate(()=>tileActive().collision.filter(c=>c===2).length),9);
  await p.locator('#tileProDuplicateLayer').click();assert.equal(await p.evaluate(()=>tileActive().layers.length),3);await p.locator('#tileProPara50').click();assert.equal(await p.evaluate(()=>tileActive().layers[1].parallaxX),50);assert.equal(await occupied(1),32);
  // Assign the existing 4-neighbour rule visually and retile the active layer.
  await p.locator('details:has(#tileProAutoGrid) summary').click();await p.locator('#tilePalette .tile-card').nth(0).click();await p.locator('#tileProAutoGrid [data-mask="0"]').click();await p.locator('#levelAutoAssign').click();
  await p.locator('#tilePalette .tile-card').nth(1).click();await p.locator('#tileProAutoGrid [data-mask="2"]').click();await p.locator('#levelAutoAssign').click();await p.locator('#tileProRetile').click();
  assert.equal(await p.evaluate(()=>tileActive().refs[tileActive().layers[1].cells[1*tileActive().w+6]-1]),await p.evaluate(()=>plan.frames[1].refKey));
  await p.locator('#tileMapW').fill('64');await p.locator('#tileMapH').fill('48');await p.locator('#tileResize').click();await p.locator('#tileFit').click();await p.locator('#tileProCameraOn').check();
  await p.locator('#tileZoomIn').click();await p.locator('#tileZoomIn').click();await p.locator('#tileProMini').scrollIntoViewIfNeeded();const mini=await p.locator('#tileProMini').boundingBox();await p.mouse.click(mini.x+mini.width*.85,mini.y+mini.height*.85);assert(await p.evaluate(()=>tileProCamera.x>0&&tileProCamera.y>0));assert(await p.locator('#tileProCamera').isVisible());
  const original=await p.evaluate(()=>{const m=tileActive();return {width:m.w,height:m.h,layers:m.layers.map(l=>Array.from(l.cells,v=>m.refs[v-1]||null)),collision:Array.from(m.collision),parallax:m.layers.map(l=>l.parallaxX??100)}});
  const [download]=await Promise.all([p.waitForEvent('download'),p.locator('#tileProExport').click()]);const zip=await JSZip.loadAsync(fs.readFileSync(await download.path()));const tj=await zip.file('map.tmj').async('string'),doc=JSON.parse(tj);
  assert.equal(doc.orientation,'orthogonal');assert.equal(doc.width,64);assert.equal(doc.layers[1].parallaxx,.5);assert(zip.file('tiles.png'));assert(zip.file('collision.png'));
  await p.waitForFunction(()=>!busy);await p.locator('#tileProFile').setInputFiles({name:'map.tmj',mimeType:'application/json',buffer:Buffer.from(tj)});await p.waitForFunction(()=>!busy&&tileMaps.length===2);
  const imported=await p.evaluate(()=>{const m=tileActive();return {width:m.w,height:m.h,layers:m.layers.map(l=>Array.from(l.cells,v=>m.refs[v-1]||null)),collision:Array.from(m.collision),parallax:m.layers.map(l=>l.parallaxX??100)}});
  assert.deepEqual(imported,original);
  await p.locator('#tileClose').click();await p.evaluate(()=>recoveryCheckpoint(true));await p.waitForFunction(()=>recoveryHead!==null&&recoveryStamp===projectStamp());await p.reload();await p.waitForFunction(()=>recoveryReady);assert.equal(await p.evaluate(()=>tileMaps.length),2);assert.equal(await p.evaluate(()=>tileMaps[1].layers[1].parallaxX),50);
  await p.locator('#uiLanguage').selectOption('en');await p.locator('#tileOpen').click();assert.equal(await p.locator('#tileProLine').textContent(),'╱ Line');assert.equal(await p.locator('#tileProCollisionFrom').textContent(),'Generate collisions');assert.equal(await p.locator('#tileProExport').getAttribute('title'),'Export Tiled ZIP with atlas');
  assert.deepEqual(errors,[]);await ctx.close();console.log('ALL TILE PRO TESTS PASSED');
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
