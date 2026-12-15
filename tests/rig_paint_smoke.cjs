const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs'), http = require('node:http'), path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'VGA_Studio.html'));
const server = http.createServer((req,res)=>{res.writeHead(200,{'Content-Type':'text/html; charset=UTF-8'});res.end(html)});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r)); let browser;
 try {
  browser = await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
  const ctx=await browser.newContext({viewport:{width:1600,height:1000},acceptDownloads:true});
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:'+server.address().port+'/VGA_Studio.html?demo=nes');
  await p.waitForFunction(()=>recoveryReady&&!busy);
  assert.equal(await p.title(),'VGA Paint Studio — ESP32 Graphics Workbench');
  for(const id of ['nesOpen','capOpen','nmOpen','acOpen','ctOpen','midOpen','sfxOpen','logicOpen'])assert.equal(await p.locator('#'+id).isVisible(),false,id);
  assert.equal(await p.evaluate(()=>demoMode),null);
  await p.locator('#rigOpen').click();
  await p.waitForFunction(()=>!rigBusy&&$('rigDialog').open);
  await p.locator('#rigDemo').click();
  await p.waitForFunction(()=>!rigBusy&&rigCurrent().bones.length>1);
  const old=await p.evaluate(()=>rigCurrent().bones.length);
  await p.locator('#rigAddBone').click();
  assert.equal(await p.evaluate(()=>rigCurrent().bones.length),old+1);
  const ref=await p.evaluate(()=>rigCurrent().bones.find(b=>b.ref).ref);
  await p.locator('#rigPart').selectOption(ref);
  assert.equal(await p.evaluate(()=>rigBone().ref),ref);
  await p.locator('#rigUndo').click();
  await p.locator('#rigRedo').click();
  assert.equal(await p.evaluate(()=>rigBone().ref),ref);
  const frames=await p.evaluate(()=>plan.count+rigClip().frames);
  await p.locator('#rigBake').click();
  await p.waitForFunction(()=>!rigBusy&&plan.count===frames,frames);
  await p.locator('#rigSMOpen').click();
  await p.locator('#rigSMDialog').waitFor({state:'visible'});
  assert.deepEqual(errors,[]);
  console.log('PASS paint-only scope, Rig demo, child bone, sprite attachment, undo/redo, frame bake, state machine');
  await ctx.close();
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
