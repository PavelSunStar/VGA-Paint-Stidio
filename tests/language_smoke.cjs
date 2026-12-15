const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'VGA_Studio.html'));
const server=http.createServer((req,res)=>{res.writeHead(200,{'Content-Type':'text/html; charset=UTF-8'});res.end(html)});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${server.address().port}/VGA_Studio.html`;let browser;
 try{
  browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
  const ctx=await browser.newContext({viewport:{width:1440,height:950}}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url);await p.waitForFunction(()=>recoveryReady);assert.equal(await p.locator('html').getAttribute('lang'),'ru');assert.equal(await p.locator('#menuFile').textContent(),'Файл');
  const before=await p.evaluate(async()=>{const x=await makeProjectDocument({quiet:true});delete x.savedAt;window.__testItem=items[0];return JSON.stringify(x)});
  await p.locator('#uiLanguage').selectOption('en');await p.waitForFunction(()=>document.documentElement.lang==='en'&&$('menuFile').textContent==='File');
  assert.equal(await p.locator('#menuImage').textContent(),'Image');assert.equal(await p.locator('#menuView').textContent(),'View');assert.equal(await p.locator('#dither option[value=none]').textContent(),'No dithering');assert.equal(await p.locator('#projectOpen').getAttribute('title'),'Open project (.vgaproject) · Ctrl+Shift+O');assert.equal(await p.locator('#maskPreview').textContent(),'Mask: color');
  assert.equal(await p.locator('#recoveryStatus').textContent(),'Autosave enabled');assert.equal(await p.locator('#status').textContent(),'Ready · data stays on your computer');
  assert.equal(await p.locator('#stripCount').textContent(),'1 file · 1 frame');assert.equal(await p.locator('#formatHint').textContent(),'65,536 colors · 5R / 6G / 5B');
  assert.equal(await p.evaluate(()=>items[0]===window.__testItem),true);const after=await p.evaluate(async()=>{const x=await makeProjectDocument({quiet:true});delete x.savedAt;return JSON.stringify(x)});assert.equal(after,before);
  console.log('PASS instant RU -> EN, no resource or project change');
  // Dynamic format changes and temporary mask preview are localized in EN.
  await p.locator('[data-format="332"]').click();await p.waitForFunction(()=>$('formatHint').textContent==='256 colors · 3R / 3G / 2B');assert.equal(await p.locator('#formatHint').textContent(),'256 colors · 3R / 3G / 2B');
  await p.locator('#maskPreview').click();await p.waitForFunction(()=>$('maskPreview').textContent==='Mask: transparent');
  // Source names are data, not translations even when matching a dictionary label.
  const buf=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=2;c.height=2;c.getContext('2d').fillRect(0,0,2,2);return c.toDataURL().split(',')[1]});
  const [chooser]=await Promise.all([p.waitForEvent('filechooser'),p.locator('#open').click()]);await chooser.setFiles({name:'Карта.png',mimeType:'image/png',buffer:Buffer.from(buf,'base64')});await p.waitForFunction(()=>!busy&&items.some(x=>x.name==='Карта.png'));assert.equal(await p.locator('#fileName').textContent(),'Карта.png');
  assert((await p.locator('#assets').innerText()).includes('Карта'));assert(!(await p.locator('#assets').innerText()).includes('Map.png'));
  console.log('PASS dynamic labels and resource-name preservation');
  // Game Preview static labels and its popup demo title.
  await p.locator('#sceneOpen').click();await p.waitForFunction(()=>!sceneBusy);assert.match(await p.locator('#gameDemo').textContent(),/Game Demo/);assert.equal(await p.locator('#scenePlay').textContent(),'▶ Run');await p.locator('#sceneClose').click();
  await p.locator('#uiLanguage').selectOption('ru');await p.waitForFunction(()=>document.documentElement.lang==='ru'&&$('menuFile').textContent==='Файл');assert.equal(await p.locator('#maskPreview').textContent(),'Маска: прозрачность');assert.equal(await p.locator('#fileName').textContent(),'Карта.png');console.log('PASS EN -> RU restoration');
  await p.locator('#uiLanguage').selectOption('en');await p.waitForFunction(()=>document.documentElement.lang==='en');await p.evaluate(()=>recoveryCheckpoint(true));await p.reload();await p.waitForFunction(()=>recoveryReady);assert.equal(await p.locator('html').getAttribute('lang'),'en');assert.equal(await p.locator('#menuFile').textContent(),'File');assert.equal(await p.locator('#fileName').textContent(),'Карта.png');console.log('PASS saved language and project after reload');
  assert.deepEqual(errors,[]);await ctx.close();console.log('ALL LOCALIZATION TESTS PASSED');
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
