const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),JSZip=require('jszip'),fixture=require('./midi_fixture.cjs');
const html=fs.readFileSync(path.join(__dirname,'..','VGA_Studio.html')),server=http.createServer((q,r)=>{r.writeHead(200,{'Content-Type':'text/html; charset=UTF-8'});r.end(html)});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;try{
 browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 const ctx=await browser.newContext({viewport:{width:1440,height:950},acceptDownloads:true}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});p.on('dialog',d=>d.accept());
 await p.goto('http://127.0.0.1:'+server.address().port+'/VGA_Studio.html');await p.waitForFunction(()=>recoveryReady);
 await p.locator('#midOpen').click();await p.locator('#midDialog').waitFor({state:'visible'});
 const [chooser]=await Promise.all([p.waitForEvent('filechooser'),p.locator('#midImport').click()]);await chooser.setFiles({name:'Example.mid',mimeType:'audio/midi',buffer:fixture});await p.waitForFunction(()=>!midBusy&&midSong()?.name==='Example');
 assert.equal(await p.evaluate(()=>midStats.duration),750000);assert.equal(await p.evaluate(()=>midNotes.length),2);assert.equal(await p.locator('#midMonitor button').count(),16);
 // Draw a note with the browser pointer on the visible piano roll.
 await p.locator('#midDrawTool').click();const b=await p.locator('#midRoll').boundingBox(),pt=await p.evaluate(()=>{const v=midView();return{x:(v.k+120*v.dx)/v.c.width,y:(v.head+7.5*v.dy)/v.c.height}});await p.mouse.click(b.x+b.width*pt.x,b.y+b.height*pt.y);assert.equal(await p.evaluate(()=>midNotes.length),3);
 await p.locator('#midUndo').click();assert.equal(await p.evaluate(()=>midNotes.length),2);await p.locator('#midRedo').click();assert.equal(await p.evaluate(()=>midNotes.length),3);
 await p.locator('#midProgram').fill('87');await p.locator('#midApplyChannel').click();assert.equal(await p.evaluate(()=>midChannelAt(midSong(),0).program),87);
 await p.locator('#midFormat').selectOption('delta');const [h]=await Promise.all([p.waitForEvent('download'),p.locator('#midExport').click()]);assert.equal(h.suggestedFilename(),'Example.h');assert((await fs.promises.readFile(await h.path(),'utf8')).includes('MidiDeltaEvent'));
 const [z]=await Promise.all([p.waitForEvent('download'),p.locator('#midArduino').click()]);const zip=await JSZip.loadAsync(await fs.promises.readFile(await z.path()));assert(zip.file('VGA_MIDI_Test/VGA_MIDI_Test.ino'));assert((await zip.file('VGA_MIDI_Test/Music.h').async('string')).includes('MidiDeltaEvent'));
 await p.locator('#midPlay').click();await p.waitForFunction(()=>midPlaying&&midPos>20000);await p.locator('#midStop').click();assert.equal(await p.evaluate(()=>midPlaying),false);
 await p.locator('#midClose').click();await p.evaluate(()=>recoveryCheckpoint(true));await p.waitForFunction(()=>recoveryStamp===projectStamp());await p.reload();await p.waitForFunction(()=>recoveryReady);assert.equal(await p.evaluate(()=>midiSongs[0].name),'Example');
 await p.locator('#uiLanguage').selectOption('en');await p.locator('#midOpen').click();assert.equal(await p.locator('#midImport').textContent(),'Open MIDI');
 const [demo]=await Promise.all([ctx.waitForEvent('page'),p.locator('#midDemo').click()]);demo.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});await demo.waitForFunction(()=>typeof $==='function'&&typeof midSong==='function'&&$('midDialog').open&&midSong()?.name==='Starline Demo');assert.equal(await demo.evaluate(()=>recoveryDB),null);assert.equal(await p.evaluate(()=>midSong().name),'Example');await demo.close();
 assert.deepEqual(errors,[]);await ctx.close();console.log('ALL MIDI STUDIO BROWSER TESTS PASSED');
 }finally{if(browser)await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
