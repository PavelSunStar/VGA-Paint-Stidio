const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','VGA_Studio.html'));
const server=http.createServer((req,res)=>{res.writeHead(200,{'Content-Type':'text/html; charset=UTF-8'});res.end(html)});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
  const ctx=await browser.newContext({viewport:{width:1440,height:950}}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  await p.goto('http://127.0.0.1:'+server.address().port+'/VGA_Studio.html');await p.waitForFunction(()=>recoveryReady);
  assert.equal(await p.locator('.version').textContent(),'V3.26.0 · LOCAL');
  await p.locator('#newImageOpen').click();await p.locator('#newImageName').fill('LayerTest');await p.locator('[data-new-size="16,16"]').click();
  await p.locator('#newImageCreate').click();await p.locator('#studioDialog').waitFor({state:'visible'});
  const row=(i,selector)=>p.locator('#studioLayerList [data-layer-index="'+i+'"] '+selector),pick=i=>row(i,'.layer-select').click();
  const pixel=async(x,y)=>p.evaluate(([x,y])=>Array.from($('studioCanvas').getContext('2d').getImageData(x,y,1,1).data),[x,y]);
  const dot=async(x,y)=>{const b=await p.locator('#studioCanvas').boundingBox();await p.mouse.click(b.x+(x+.5)*b.width/16,b.y+(y+.5)*b.height/16);};
  const red=[255,0,0,255],blue=[0,0,255,255],purple=[128,0,128,255],blank=[0,0,0,0];
  await p.locator('#studioColor').fill('#ff0000');await dot(4,4);assert.deepEqual(await pixel(4,4),red);
  await p.locator('#studioLayerAdd').click();assert.equal(await p.locator('#studioLayerCount').textContent(),'2 / 16');assert.equal(await p.locator('#studioLayerMemory').textContent(),'3 KiB');
  await p.locator('#studioLayerName').fill('Engine glow');await p.locator('#studioLayerName').press('Tab');assert.equal(await row(1,'.layer-select span').textContent(),'Engine glow');
  await p.locator('#studioColor').fill('#0000ff');await dot(4,4);await dot(5,5);assert.deepEqual(await pixel(4,4),blue);
  await row(1,'.layer-visible').click();assert.deepEqual(await pixel(4,4),red);assert.deepEqual(await pixel(5,5),blank);assert.equal(await p.locator('#studioPencil').isEnabled(),false);
  await row(1,'.layer-visible').click();await row(1,'.layer-locked').click();assert.equal(await p.locator('#studioLayerOpacity').isEnabled(),false);
  await dot(6,6);assert.deepEqual(await pixel(6,6),blank);await row(1,'.layer-locked').click();assert.equal(await p.locator('#studioPencil').isEnabled(),true);
  await p.locator('#studioLayerOpacity').fill('50');await p.locator('#studioLayerOpacity').press('Tab');assert.deepEqual(await pixel(4,4),purple);assert.deepEqual(await p.evaluate(()=>Array.from(studioComposite().slice((5*16+5)*4,(5*16+5)*4+4))),[0,0,255,128]);
  await p.locator('#studioLayerDown').click();assert.deepEqual(await pixel(4,4),red);await p.locator('#studioUndo').click();assert.deepEqual(await pixel(4,4),purple);
  await p.locator('#studioLayerDuplicate').click();assert.equal(await p.locator('#studioLayerCount').textContent(),'3 / 16');await p.locator('#studioLayerDelete').click();assert.equal(await p.locator('#studioLayerCount').textContent(),'2 / 16');
  // Test all editing tools on the active layer and preserve the original pixels.
  await pick(0);await p.locator('#studioColor').fill('#ff0000');await dot(1,1);await pick(1);assert.deepEqual(await pixel(1,1),red);
  assert.equal(await p.evaluate(()=>studioDraft.original.every(x=>x===0)),true);
  await p.locator('#studioApply').click();assert.equal(await p.evaluate(()=>studioDirty()),false);
  const output=await p.evaluate(async()=>{const f=(await optCollect()).frames.find(f=>f.refKey===studioDraft.key),i=(4*16+4)*2;return [f.raw.length,f.raw[i]|f.raw[i+1]<<8]});assert.deepEqual(output,[512,0x8010]);
  await p.locator('#studioLayerMerge').click();assert.equal(await p.locator('#studioLayerCount').textContent(),'1 / 16');assert.deepEqual(await pixel(4,4),purple);
  await p.locator('#studioUndo').click();assert.equal(await p.locator('#studioLayerCount').textContent(),'2 / 16');assert.equal(await p.evaluate(()=>studioDirty()),false);
  await p.locator('#studioLayerFlatten').click();assert.equal(await p.evaluate(()=>studioDraft.layers),null);assert.deepEqual(await pixel(4,4),purple);await p.locator('#studioUndo').click();
  await p.locator('#studioClose').click();await p.evaluate(()=>recoveryCheckpoint(true));await p.waitForFunction(()=>recoveryHead!==null&&recoveryStamp===projectStamp());
  await p.reload();await p.waitForFunction(()=>recoveryReady);await p.locator('#uiLanguage').selectOption('en');await p.locator('#studioOpen').click();
  assert.equal(await p.locator('#studioLayerCount').textContent(),'2 / 16');assert.equal(await row(1,'.layer-select span').textContent(),'Engine glow');assert.equal(await row(1,'.layer-visible').getAttribute('title'),'Hide layer');
  assert.equal(await p.locator('#studioLayerAdd').getAttribute('title'),'Add transparent layer');assert.deepEqual(await pixel(4,4),purple);
  assert.deepEqual(errors,[]);await ctx.close();console.log('ALL LAYER STUDIO TESTS PASSED');
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
