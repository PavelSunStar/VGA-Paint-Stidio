const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),JSZip=require('jszip');
const html=fs.readFileSync(path.join(__dirname,'..','VGA_Studio.html')),server=http.createServer((q,r)=>{r.writeHead(200,{'Content-Type':'text/html; charset=UTF-8'});r.end(html)});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;try{
 browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 const ctx=await browser.newContext({viewport:{width:1440,height:950},acceptDownloads:true}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});p.on('dialog',d=>d.accept());
 const url='http://127.0.0.1:'+server.address().port+'/VGA_Studio.html';await p.goto(url);await p.waitForFunction(()=>recoveryReady);
 await p.locator('#acOpen').click();assert(await p.locator('#acEmpty').isVisible());await p.locator('#acClose').click();
 await p.locator('#nmOpen').click();const nsf=await p.evaluate(()=>Array.from(acDemoData()));await p.locator('#nmFile').setInputFiles({name:'Five_Channel_Lab.nsf',mimeType:'application/octet-stream',buffer:Buffer.from(nsf)});
 await p.waitForFunction(()=>nmSource&&!nmBusy);await p.locator('#nmSeconds').fill('2');await p.locator('#nmGenerate').click();await p.waitForFunction(()=>!nmBusy&&acValid(nmResult),{}, {timeout:30000});
 await p.locator('#nmChannels').click();assert(await p.locator('#acDialog').isVisible());assert.equal(await p.locator('.ac-lane').count(),5);assert(await p.evaluate(()=>acOutput.original&&acOutput.pcm.every((v,i)=>v===nmResult.pcm[i])));
 await p.locator('#acSolo4').click();await p.waitForFunction(()=>!acDirty&&acOutput?.settings.levels[4]===1&&acOutput.settings.levels.slice(0,4).every(v=>v===0));assert(await p.evaluate(()=>acOutput.peak>.001&&!acOutput.original));
 await p.locator('#acMute4').click();await p.waitForFunction(()=>!acDirty&&acOutput?.peak===0);await p.locator('#acMute4').click();await p.waitForFunction(()=>!acDirty&&acOutput?.peak>.001);
 await p.locator('#acGain4').fill('50');await p.waitForFunction(()=>!acDirty&&acOutput?.settings.levels[4]===.5);
 await p.locator('#acStart').fill('0.25');await p.locator('#acEnd').fill('1.25');await p.locator('#acFadeIn').fill('20');await p.locator('#acFadeOut').fill('30');await p.waitForFunction(()=>!acDirty&&acOutput?.pcm.length===22050);
 assert(await p.evaluate(()=>acOutput.pcm[0]===0&&acOutput.pcm.at(-1)===0));const [w]=await Promise.all([p.waitForEvent('download'),p.locator('#acWAV').click()]);const wav=await fs.promises.readFile(await w.path());assert.equal(wav.readUInt32LE(24),22050);assert.equal(wav.readUInt32LE(40),44100);
 const [z]=await Promise.all([p.waitForEvent('download'),p.locator('#acZIP').click()]);const zip=await JSZip.loadAsync(await fs.promises.readFile(await z.path()));for(const k of ['pulse1','pulse2','triangle','noise','dmc','mix']){const b=await zip.file(k+'.wav').async('nodebuffer');assert.equal(b.readUInt32LE(40),44100);assert.equal(b.readUInt16LE(34),16);}
 const manifest=JSON.parse(await zip.file('mix.json').async('string'));assert.deepEqual(manifest.settings.levels,[0,0,0,0,.5]);
 // Timeline selection and project roundtrip in the same UI.
 await p.locator('#acZoom').selectOption('2');await p.locator('#acPan').fill('500');
 assert(await p.evaluate(()=>acZoom===2&&acPan===500));
 const rect=await p.locator('#acTimePlot').boundingBox();await p.mouse.move(rect.x+rect.width*.2,rect.y+20);await p.mouse.down();await p.mouse.move(rect.x+rect.width*.8,rect.y+20,{steps:4});await p.mouse.up();
 await p.waitForFunction(()=>!acDirty&&Math.abs(acOutput.pcm.length-13230)<5);
 await p.locator('#acStart').fill('0.25');await p.locator('#acEnd').fill('1.25');await p.waitForFunction(()=>!acDirty&&acOutput.pcm.length===22050);
 await p.locator('#acLoop').check();await p.locator('#acSeek').fill('16538');
 const [project]=await Promise.all([p.waitForEvent('download'),p.locator('#acSaveProject').click()]);const recording=await fs.promises.readFile(await project.path());
 await p.locator('#acReset').click();await p.locator('#acProjectFile').setInputFiles({name:'Lab.vgaapu',mimeType:'application/octet-stream',buffer:recording});
 await p.waitForFunction(()=>!acBusy&&acZoom===2&&acPan===500&&acCursor===16538);
 assert(await p.evaluate(()=>acSolo[4]&&acLevels[4]===.5&&$('acLoop').checked&&acOutput.pcm.length===22050));
 const [header]=await Promise.all([p.waitForEvent('download'),p.locator('#acHeader').click()]);assert((await fs.promises.readFile(await header.path(),'utf8')).includes('22050u'));
 await p.locator('#acPlay').click();await p.waitForFunction(()=>acPlaying&&acNode.loop);await p.locator('#acStop').click();assert(await p.evaluate(()=>!acPlaying));await p.locator('#acSFX').click();assert(await p.evaluate(()=>sfxSounds.length===1&&sfxSounds[0].frames===22050&&sfxSounds[0].name.endsWith('_dmc')));
 await p.locator('#acClose').click();assert(await p.locator('#nmDialog').isVisible());await p.locator('#nmClose').click();await p.evaluate(()=>recoveryCheckpoint(true));await p.waitForFunction(()=>recoveryStamp===projectStamp());await p.reload();await p.waitForFunction(()=>recoveryReady);assert(await p.evaluate(()=>sfxSounds.length===1&&sfxSounds[0].frames===22050));
 // Capture a real ROM fragment, then open the same mixer without destroying the emulator.
 await p.locator('#capOpen').click();const rom=await p.evaluate(()=>Array.from(capROMDemo()));await p.locator('#capFile').setInputFiles({name:'Original_Capture.nes',mimeType:'application/octet-stream',buffer:Buffer.from(rom)});await p.waitForFunction(()=>capSnap?.frames===0&&!capBusy);
 await p.locator('#capRun').click();await p.waitForFunction(()=>capSnap?.frames>=12);await p.locator('#capPause').click();await p.waitForFunction(()=>!capFrameBusy);await p.locator('#capRecord').click();await p.waitForFunction(()=>capRecording&&!capBusy);await p.locator('#capRun').click();const started=await p.evaluate(()=>capSnap.frames);await p.waitForFunction(n=>capSnap.frames>=n+18,started);await p.locator('#capPause').click();await p.waitForFunction(()=>!capFrameBusy);await p.locator('#capStop').click();await p.waitForFunction(()=>!capRecording&&!capBusy&&acValid(capResult));await p.locator('#capChannels').click();assert(await p.evaluate(()=>acValid(acSource)&&acSource===capResult));await p.locator('#acClose').click();assert(await p.evaluate(()=>capWorker&&$('capDialog').open));await p.locator('#capClose').click();
 await p.locator('#uiLanguage').selectOption('en');await p.locator('#acOpen').click();assert.equal(await p.locator('#acReset').textContent(),'Reset mixer');const [demo]=await Promise.all([ctx.waitForEvent('page'),p.locator('#acDemo').click()]);demo.on('pageerror',e=>errors.push(e.message));await demo.waitForFunction(()=>typeof acSource!=='undefined'&&acValid(acSource)&&$('acDialog').open,{}, {timeout:30000});assert.equal(await demo.evaluate(()=>recoveryDB),null);await demo.close();
 assert.deepEqual(errors,[]);await ctx.close();console.log('ALL APU CHANNEL STUDIO BROWSER TESTS PASSED');
 }finally{if(browser)await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
