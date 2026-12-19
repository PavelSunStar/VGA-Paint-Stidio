const fs=require('fs'),vm=require('vm'),assert=require('assert'),{createCanvas,Image,ImageData}=require('@napi-rs/canvas'),JSZip=require('jszip');
const html=fs.readFileSync(require('path').join(__dirname,'..','VGA_Studio.html'),'utf8'),code=html.split('<script>')[1].split('</script>')[0];
class ClassList{constructor(){this.s=new Set()}toggle(k,f){let a=f??!this.s.has(k);if(a)this.s.add(k);else this.s.delete(k);return a}add(k){this.s.add(k)}remove(k){this.s.delete(k)}contains(k){return this.s.has(k)}}
function basic(tag='div'){
 return {tag,style:{setProperty(k,v){this[k]=v}},classList:new ClassList(),children:[],set innerHTML(v){this._innerHTML=v;this.children=[]},get innerHTML(){return this._innerHTML},value:'',checked:false,disabled:false,clientWidth:550,clientHeight:415,scrollLeft:0,textContent:'',dataset:{},append(...c){this.children.push(...c)},setAttribute(){},getBoundingClientRect(){return {left:0,top:0,width:547,height:487}},setPointerCapture(id){this.capture=id},hasPointerCapture(id){return this.capture===id},releasePointerCapture(){this.capture=null},closest(){return null},remove(){},click(){if(this.onclick)this.onclick()},showModal(){this.open=true},close(){this.open=false}};
}
function canvas(){let c=createCanvas(320,240);c.style={setProperty(k,v){this[k]=v}};c.classList=new ClassList();c.toBlob=cb=>cb(new Blob([c.toBuffer('image/png')],{type:'image/png'}));return c}
const els={};for(const m of html.matchAll(/<(\w+)\b[^>]*\bid="([^"]+)"[^>]*>/g)){const tag=m[1],id=m[2];els[id]=tag==='canvas'?canvas():basic(tag);const v=m[0].match(/\bvalue="([^"]*)"/);if(v)els[id].value=v[1];if(/\bchecked\b/.test(m[0]))els[id].checked=true}
for(const id of ['menuFileList','menuViewList','menuImageList'])els[id].hidden=true;els.dither.value='none';els.exportFormat.value='header';els.zoomValue.textContent='100%';
const fmtBtns=[332,565,256].map(v=>Object.assign(basic('button'),{dataset:{format:String(v)}})),modeBtns=['single','sheet','map'].map(v=>Object.assign(basic('button'),{dataset:{mode:v}})),statusDot=basic(),downloads=[],blobs=new Map();let next=0;
const document={
 getElementById:id=>{if(!els[id])throw Error('Unknown id '+id);return els[id]},
 querySelectorAll:s=>s==='[data-format]'?fmtBtns:s==='[data-mode]'?modeBtns:s==='.preview-stage'?[els.stageA,els.stageB]:s.startsWith('.sidebar')?Object.values(els).filter(x=>['input','select','button'].includes(x.tag)):[],
 querySelector:()=>statusDot,addEventListener(){},body:basic(),createElement:t=>{if(t==='canvas')return canvas();const e=basic(t);if(t==='a')e.click=()=>downloads.push({name:e.download,data:blobs.get(e.href)});return e}
};
const url={createObjectURL(o){if(o.mockBuffer)return'data:'+o.type+';base64,'+o.mockBuffer.toString('base64');const key='blob:test'+(++next);blobs.set(key,o);return key},revokeObjectURL(){}};
const rafs=new Map();let rafID=0;
class FakeAudioContext {
 constructor(){this.state='running';this.currentTime=0;this.destination={};this.started=[];this.stopped=0;}
 resume(){this.state='running';return Promise.resolve();}
 createBuffer(ch,n,rate){const pcm=new Float32Array(n);return {rate,length:n,getChannelData:()=>pcm,pcm};}
 createBufferSource(){const ctx=this;return {connect(){},disconnect(){},start(){ctx.started.push(this);},stop(){ctx.stopped++;this.onended?.();}};}
 createGain(){return {gain:{value:1},connect(){},disconnect(){}};}
}
let savedRecord=null,openedDemo=null,failWrite=false;
const indexedDB={open(){const req={};setTimeout(()=>{req.result={objectStoreNames:{contains:()=>true},transaction(store,mode){let value,aborted=false;const tx={objectStore(){return {get(){const get={};setTimeout(()=>{get.result=savedRecord;get.onsuccess?.();if(!aborted&&mode==='readwrite')setTimeout(()=>{if(aborted)return;if(failWrite){tx.error=Error('Quota');tx.onabort?.();return;}savedRecord=value;tx.oncomplete?.();},0);},0);return get;},put(x){value=x;}};},abort(){aborted=true;setTimeout(()=>tx.onabort?.(),0);}};return tx;}};req.onsuccess?.();},0);return req;}};
const sandbox={btoa:s=>Buffer.from(s,'binary').toString('base64'),atob:s=>Buffer.from(s,'base64').toString('binary'),document,window:{indexedDB,confirm:()=>true,open:(url)=>{openedDemo=url},AudioContext:FakeAudioContext,addEventListener(){},requestAnimationFrame(fn){const id=++rafID;rafs.set(id,fn);return id;},cancelAnimationFrame(id){rafs.delete(id);}},Image,ImageData,console,Blob,URLSearchParams,location:{search:"",href:"https://example.test/VGA_Studio.html"},setInterval:()=>0,TextEncoder,Uint8Array,Uint8ClampedArray,Uint32Array,Float32Array,DataView,Intl,URL:Object.assign(URL,url),setTimeout,clearTimeout};
vm.createContext(sandbox);vm.runInContext(code,sandbox);
const run=(s)=>vm.runInContext(s,sandbox);
const pause=ms=>new Promise(r=>setTimeout(r,ms));
function text(id){return els[id].innerHTML??els[id].textContent;}

function frameAt(t){const callbacks=[...rafs.entries()];rafs.clear();for(const [id,fn] of callbacks)fn(t);}


function mockFile(name,type,buffer){return {name,type,mockBuffer:buffer,size:buffer.length,arrayBuffer:async()=>buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.byteLength)};}



(async()=>{
for(let i=0;i<150&&!run('recoveryReady');i++)await pause(20);
assert(run('recoveryReady'));assert.equal(run('items.length'),1);assert(run('workspaceIdle()'));console.log('PASS boot + recovery init');
els.menuFile.click();assert.equal(els.menuFileList.hidden,false);els.menuView.click();assert.equal(els.menuFileList.hidden,true);assert.equal(els.menuViewList.hidden,false);console.log('PASS menus');
run("$('width').value=160;resizeBy('width')");assert(await run('recoveryCheckpoint(true)'));assert(savedRecord?.payload);const record=savedRecord;const doc=JSON.parse(await record.payload.text());assert.equal(doc.sources[0].transform.w,160);assert.equal(doc.appVersion,'3.26.0');assert.equal(doc.version,1);console.log('PASS recovery checkpoint');
run("$('width').value=80;resizeBy('width')");assert.equal(run('items[0].t.w'),80);await run('restoreRecovery()');assert.equal(run('items[0].t.w'),160);console.log('PASS restore snapshot');
run("$('width').value=96;resizeBy('width')");savedRecord={...savedRecord,id:'other-tab'};assert.equal(await run('recoveryCheckpoint(true)'),false);assert(run('recoveryConflict'));assert.equal(savedRecord.id,'other-tab');console.log('PASS conflict protection');
await run('restoreRecovery()');assert(!run('recoveryConflict'));
run("$('width').value=100;resizeBy('width')");failWrite=true;assert.equal(await run('recoveryCheckpoint(true)'),false);assert(run('recoveryError'));assert.equal(savedRecord.id,'other-tab');failWrite=false;console.log('PASS failed write preserves snapshot');
const c=createCanvas(3,1),ct=c.getContext('2d');ct.fillStyle='#00ff00';ct.fillRect(0,0,1,1);ct.fillStyle='#fff';ct.fillRect(1,0,1,1);await run('resetWorkspace()');await run('setFormat(565)');sandbox.png=c.toDataURL('image/png');await run('(async()=>{const a=await loadImageURL(png,"mask.png");items=[a];syncControls();render();})()');assert.equal(run('previewCache.collisions'),1);assert.match(els.status.textContent,/Mask color/);const raw=Array.from(run('previewCache.raw'));run('setMaskPreview(false)');assert.equal(els.converted.getContext('2d').getImageData(0,0,1,1).data[3],0);assert.deepEqual(Array.from(run('previewCache.raw')),raw);run('setFormat(332)');assert.equal(els.converted.getContext('2d').getImageData(0,0,1,1).data[3],0);run('setFormat(256)');assert.equal(els.converted.getContext('2d').getImageData(2,0,1,1).data[3],0);run('setMaskPreview(true)');assert.equal(els.converted.getContext('2d').getImageData(2,0,1,1).data[3],255);console.log('PASS mask toggle RGB332/RGB565/IDX8');
// Even an entirely opaque image must warn if the RGB565 key is used.
const cc=createCanvas(1,1),ctx=cc.getContext('2d');ctx.fillStyle='#00ff00';ctx.fillRect(0,0,1,1);sandbox.png=cc.toDataURL();await run('(async()=>{setFormat(565);const a=await loadImageURL(png,"opaque.png");items=[a];previewCache=null;syncControls();render();})()');assert.equal(run('previewCache.masked'),0);assert.equal(run('previewCache.collisions'),1);assert.match(els.status.textContent,/Mask color/);console.log('PASS opaque mask collision warning');
let n=run('items.length');els.gameDemo.click();assert(openedDemo.endsWith('?demo=game'));assert.equal(run('items.length'),n);console.log('PASS demo navigation does not modify current assets');
// Existing genuine user-format project regression. Do not write or publish fixture.
const fixture=process.env.VGA_TEST_PROJECT;if(fixture){sandbox.oldDoc=JSON.parse(fs.readFileSync(fixture,'utf8'));const prepared=await run('prepareProjectLoad(oldDoc)');sandbox.prepared=prepared;run('commitProjectLoad(prepared)');assert.equal(run('plan.count'),21);assert.equal(run('animationGroups.length'),8);const restored=await run('makeProjectDocument({quiet:true})');assert.equal(restored.sources.length,1);assert.equal(restored.format,565);run('setFormat(256)');const idx=await run('makeProjectDocument({quiet:true})');assert.equal(idx.indexedSnapshot.frames.length,21);console.log('PASS legacy 21-frame project + 8 groups, IDX8 conversion');}
run('resetWorkspace()');assert.equal(run('items.length+tileMaps.length+rigModels.length+animationGroups.length'),0);assert.equal((await run('makeProjectDocument({quiet:true})')).sources.length,0);console.log('PASS new empty project');
run("setUILanguage('en',false)");assert.equal(run('localeText("Файл")'),'File');assert.equal(run('localeText("1 файлов · 1 кадров",true)'),'1 file · 1 frame');assert.equal(run('localeText("Карта.png",true,["Карта.png"])'),'Карта.png');assert.equal(run('localeText("Маска: прозрачность")'),'Mask: transparent');run("setUILanguage('ru',false)");assert.equal(run('localeText("Файл")'),'Файл');console.log('PASS locale dictionary, dynamic counts and resource labels');
// Asset Manager metadata is optional, validated and independent of the source data.
assert.equal(run("assetValidate(null).folders.length"),0);
assert.throws(()=>run("assetValidate({version:1,serial:1,folders:[{id:1,name:'A'},{id:1,name:'B'}],entries:[]})"),/folder ID/);
assert.throws(()=>run("assetValidate({version:1,serial:0,folders:[],entries:[['image:1',{folder:3}]]})"),/folder reference/);
const sample=await run("loadImageURL(png,'asset.png')");
sandbox.sample=sample;run("items=[sample];selected=0;syncControls();render();");
run("assetMeta=assetValidate({version:1,serial:1,folders:[{id:1,name:'Heroes'}],entries:[['image:'+sample.uid,{folder:1,alias:'Hero',tags:['player','blue']}]]})");
const doc2=await run('makeProjectDocument({quiet:true})');assert.equal(doc2.assetManager.folders[0].name,'Heroes');assert.equal(doc2.assetManager.entries[0][1].alias,'Hero');
assert.equal(run("assetFilter(assetCatalog({items,plan:projectPlan(items,format),groups:[],maps:[],palettes:[],rigs:[],fx:[],sounds:[],format,audioBits:16}),assetMeta,'player','image','1').length"),1);
sandbox.doc2=doc2;const saved2=await run('prepareProjectLoad(doc2)');sandbox.saved2=saved2;run('commitProjectLoad(saved2)');assert.equal(run('assetMeta.entries[0][1].alias'),'Hero');
run('assetForget("image:"+items[0].uid)');assert.equal(run('assetDocument().entries.length'),0);run('resetWorkspace()');assert.equal(run('assetMeta.folders.length'),0);
console.log('PASS Asset Manager metadata, validation, search and project round trip');
// Pure pixel functions: exact integer geometry, selection clipping, symmetry, movement and transformations.
assert(run(`(()=>{const p=new Uint8ClampedArray(8*8*4),red=[255,0,0,255],blue=[0,0,255,255],alpha=(x,y)=>p[(y*8+x)*4+3];
pixelShape('rect',{x:1,y:1},{x:3,y:3},true,(x,y)=>pixelStamp(p,8,8,x,y,red));if(p.filter((v,i)=>i%4===3&&v).length!==9)return false;
pixelStamp(p,8,8,0,0,blue,1,false,true,true);if(!alpha(0,0)||!alpha(7,0)||!alpha(0,7)||!alpha(7,7))return false;
const sel={x:4,y:1,w:2,h:2};pixelFlood(p,8,8,4,1,blue,sel);if(!alpha(5,2)||alpha(6,2))return false;
const clip=pixelExtract(p,8,sel);pixelMove(p,8,8,sel,4,4);if(alpha(4,1)||!alpha(5,5)||clip.length!==16)return false;
pixelClear(p,8,{x:0,y:0,w:8,h:8});pixelShape('ellipse',{x:1,y:1},{x:6,y:6},false,(x,y)=>pixelStamp(p,8,8,x,y,red));
for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(alpha(x,y)!==alpha(7-x,y)||alpha(x,y)!==alpha(x,7-y))return false;
if(alpha(1,1)||!alpha(3,1)||alpha(3,3))return false;
pixelClear(p,8,{x:0,y:0,w:8,h:8});pixelStamp(p,8,8,1,2,red);pixelOutline(p,8,8,blue,null,false);
if(!alpha(1,1)||!alpha(0,2)||!alpha(2,2)||alpha(0,1))return false;pixelFlip(p,8,8,null,'x');if(!alpha(6,2)||alpha(1,2))return false;
return true;})()`));console.log('PASS pixel raster tools: shapes, symmetry, selection, outline, flip');
// Source-over must preserve order, opacity, alpha and hidden layers.
assert(run(`(()=>{const r={name:'Red',visible:true,locked:false,opacity:100,pixels:new Uint8ClampedArray([255,0,0,255,255,0,0,0])},b={name:'Blue',visible:true,locked:false,opacity:50,pixels:new Uint8ClampedArray([0,0,255,255,0,0,255,255])};
const eq=(a,b)=>a.every((v,i)=>v===b[i]);if(!eq(studioCompositeLayers([r,b],8),[128,0,128,255,0,0,255,128]))return false;
b.visible=false;if(!eq(studioCompositeLayers([r,b],8),r.pixels))return false;
b.visible=true;if(!eq(studioCompositeLayers([b,r],8),[255,0,0,255,0,0,255,128]))return false;
return studioLayerBytes([r,b],8)===24;})()`));
const layerSource=await run('loadImageURL(png,"layers.png")');sandbox.layerSource=layerSource;
run('items=[layerSource];selected=0;activeFrame=-1;setFormat(565);syncControls();render();openStudio();');
const frameSize=run('studioDraft.w*studioDraft.h*4');
assert.equal(run('studioDraft.layers'),null);
run('studioPixelEdit(data=>data.set([255,0,0,255],0));studioLayerAdd();studioPixelEdit(data=>data.set([0,0,255,255],0));');
assert.equal(run('studioDraft.layers.length'),2);assert.equal(run('studioComposite()[2]'),255);
run('studioLayerToggle(1,"visible")');assert.equal(run('studioComposite()[0]'),255);assert(!run('studioLayerEditOK()'));assert(!run('studioPixelEdit(p=>p.fill(0))'));
run('studioLayerToggle(1,"visible");studioLayerToggle(1,"locked")');assert(!run('studioLayerEditOK()'));run('studioHistory(false)');assert(run('studioLayerEditOK()'));
run('studioLayerChange((d,ls)=>{ls[1].name="Glow";ls[1].opacity=50;})');assert.equal(run('studioComposite()[0]'),128);assert.equal(run('studioComposite()[2]'),128);
assert.equal(run('studioLayerCurrentBytes()'),frameSize*3);
assert(run('studioApply()'));
const ld=await run('makeProjectDocument({quiet:true})');const savedLayer=ld.sources[0].studioFrames[0];assert.equal(savedLayer.layers.length,2);assert.equal(savedLayer.layers[1].name,'Glow');
sandbox.ld=ld;const restored=await run('prepareProjectLoad(ld)');sandbox.restored=restored;run('studioClose();commitProjectLoad(restored);openStudio();');
assert.equal(run('studioDraft.layers[1].opacity'),50);assert.equal(run('studioComposite()[0]'),128);
const invalid=JSON.parse(JSON.stringify(ld));invalid.sources[0].studioFrames[0].layers[1].opacity=101;sandbox.invalid=invalid;await assert.rejects(run('prepareProjectLoad(invalid)'));
const incons=JSON.parse(JSON.stringify(ld));incons.sources[0].studioFrames[0].layers[1].opacity=0;sandbox.incons=incons;await assert.rejects(run('prepareProjectLoad(incons)'),/Слои не совпадают/);
run('studioLayerSelect(1);studioLayerMerge()');assert.equal(run('studioDraft.layers.length'),1);assert.equal(run('studioComposite()[0]'),128);run('studioHistory(false)');assert.equal(run('studioDraft.layers.length'),2);
console.log('PASS layer compositing, visibility/lock, editing, metadata, memory budget, undo, merge and project round trip');
// Timeline occurrences use stable references, independent copies, and exact timing.
assert(run(`(()=>{const f=[{refKey:'1/single',global:0,w:8,h:8},{refKey:'2/single',global:1,w:8,h:8}],g={refs:[{key:'2/single',original:2,durationMs:100},{key:'1/single',original:1,durationMs:200},{key:'2/single',original:2,durationMs:300}]},e=studioTimelineEntries(f,g);
if(e.length!==3||e[0].frame!==e[2].frame||e[1].frame.global!==0)return false;
const a=studioTLAdvance(e,12,'loop',{pos:0,dir:1,acc:0},301);if(a.pos!==2||a.acc!==1)return false;
const b=studioTLAdvance(e,12,'pingpong',{pos:2,dir:1,acc:0},300);if(b.pos!==1||b.dir!==-1)return false;
const c=studioTLAdvance(e,12,'once',{pos:2,dir:1,acc:0},300);if(!c.done||c.pos!==2)return false;
return studioTimelineEntries(f,{refs:[{key:'9/single',original:9}]})[0].frame===null;})()`));
run(`studioLayerSelect(1);studioTLToggle(true);$('studioTLGroupName').value="FLIGHT";studioTLNewGroup()`);
const firstTimelineKey=run('studioDraft.key');assert.equal(run('studioTLGroup().refs[0].key'),firstTimelineKey);
const firstTimelinePixels=run('studioComposite()[0]');
await run('studioTLCreateFrame(false)');assert.equal(run('studioTLGroup().refs.length'),2);assert.notEqual(run('studioDraft.key'),firstTimelineKey);
const duplicatedTimelineKey=run('studioDraft.key');assert.equal(run('studioDraft.layers.length'),2);assert.equal(run('studioComposite()[0]'),firstTimelinePixels);
run('studioLayerSelect(1);studioPixelEdit(p=>p.set([0,255,0,255],0));studioTLJump(0)');assert.equal(run('studioDraft.key'),firstTimelineKey);assert.equal(run('studioComposite()[0]'),firstTimelinePixels);
run(`studioTLJump(1);$('studioTLDuration').value=240;$('studioTLEvent').value="THRUST";studioTLStepChange()`);assert.equal(run('studioTLGroup().refs[1].durationMs'),240);assert.equal(run('studioTLGroup().refs[1].event'),'THRUST');
await run('studioTLCreateFrame(true)');assert.equal(run('studioDraft.layers.length'),2);assert(run('studioComposite().every(v=>v===0)'));assert.equal(run('studioTLGroup().refs.length'),3);
const blankTimelineKey=run('studioDraft.key'),itemCount=run('items.length');
run('studioTLEditStep("copy");studioTLEditStep("move",3,2)');assert.equal(run('items.length'),itemCount);assert.equal(run('studioTLGroup().refs.filter(r=>r.key===studioDraft.key).length'),2);
run('studioTLEditStep("remove")');assert.equal(run('studioTLGroup().refs.length'),3);assert.equal(run('items.length'),itemCount);
assert.equal(run('animationExportData([studioTLGroup()],plan.frames)[0].steps[1].durationMs'),240);
const tdoc=await run('makeProjectDocument({quiet:true})');sandbox.tdoc=tdoc;const tprep=await run('prepareProjectLoad(tdoc)');sandbox.tprep=tprep;run('studioClose();commitProjectLoad(tprep)');
assert.equal(run('animationGroups.find(g=>g.name==="FLIGHT").refs.length'),3);assert.equal(run('plan.frames.find(f=>f.refKey==="'+duplicatedTimelineKey+'").studio.layers.length'),2);
assert(run('plan.frames.find(f=>f.refKey==="'+blankTimelineKey+'").studio.layers.every(l=>l.pixels.every(v=>v===0))'));
console.log('PASS timeline timing modes, stable references, layer duplication, blank frames, step metadata and project round trip');

// Palette Studio Pro: range operators, quantization locks, import formats and
// exact animation timing independent of the main preview.
assert(run(`(()=>{const words=new Uint16Array(256);words[2]=0xF800;words[3]=0x07E0;words[4]=0x001F;
const out=psProRange(words,1,5,1,new Map([[3,0x07E0]]),true,(_,i)=>0xFFFF);
if(out[1]!==0||out[3]!==0x07E0||out[2]!==0xFFFF||out[5]!==0xFFFF||words[2]!==0xF800)return false;
const e=[0,1,2].map(i=>({frame:i,ref:{durationMs:100*(i+1)}}));
return psProStepAt(e,12,'pingpong',600).frame===1&&psProStepAt(e,12,'loop',600).frame===0&&psProStepAt(e,12,'once',10000).frame===2&&psProStepAt(e,12,'pingpong',800).frame===0;})()`));
assert.deepEqual(Array.from(run("psProReadText('GIMP Palette\\nName: Test\\n255 0 0 red\\n0 255 0 green','gpl')")),[0xF800,0x07E0]);
assert.deepEqual(Array.from(run("psProReadText('#0000ff\\nffffff','hex')")),[0x001F,0xFFFF]);
assert.throws(()=>run("psProReadText('GIMP Palette\\n999 0 0','gpl')"));
assert.throws(()=>run("psProReadText('#FFFF','hex')"));
const pc=createCanvas(4,1),pt=pc.getContext('2d');['#ff0000','#00ff00','#0000ff'].forEach((c,i)=>{pt.fillStyle=c;pt.fillRect(i,0,1,1);});sandbox.palPNG=pc.toDataURL();
await run('resetWorkspace()');await run('(async()=>{const a=await loadImageURL(palPNG,"PaletteTest.png");a.t.singlePal={start:100,count:10};items=[a];selected=0;activeFrame=-1;setFormat(256);syncControls();render();psOpen();})()');
const paletteRaw=Array.from(run('paletteCache.frames[0].raw'));assert.deepEqual(paletteRaw,[102,101,100,0]);
run("psProSetRange(100,102);$('psProA').value='#000000';$('psProB').value='#ffffff';psProEdit('gradient')");assert.deepEqual(Array.from(run('psBase().slice(100,103)')),[0,0x8410,65535]);assert.deepEqual(Array.from(run('paletteCache.frames[0].raw')),paletteRaw);
run('psProUndo()');assert.equal(run('psBase()[102]'),0xF800);run('psProUndo(true)');assert.equal(run('psBase()[102]'),65535);
run("psAddBank(psBase(),'Metal');$('psBankName').value='Steel';psProRenameBank()");assert.equal(run('paletteBanks[0].name'),'Steel');
run("psProSetRange(100,102);psProEdit('reverse')");assert.deepEqual(Array.from(run('psBase().slice(100,103)')),[65535,0x8410,0]);
run("psProSetRange(100,100);psProImportText([0xf800,0x07e0,0x001f])");assert.deepEqual(Array.from(run('psBase().slice(100,103)')),[0xf800,0x07e0,0x001f]);
run("paletteCycles=[{start:100,count:3,period:100,direction:'left',mode:'step'}];psProScrubTo(100)");assert.deepEqual(Array.from(run('psCurrentPhase.slice(100,103)')),[0x07e0,0x001f,0xf800]);assert.deepEqual(Array.from(run('psBase().slice(100,103)')),[0xf800,0x07e0,0x001f]);assert.deepEqual(Array.from(run('paletteCache.frames[0].raw')),paletteRaw);
run("psStop();psProSetRange(100,100);psProLockRange(false)");assert.equal(run('paletteLocks.get(100)'),0xf800);assert.equal(run('paletteCache.base[100]'),0xf800);
const lockedRaw=Array.from(run('paletteCache.frames[0].raw'));
run("psProSetRange(99,101);$('psProA').value='#112233';$('psProB').value='#445566';psProEdit('gradient')");assert.equal(run('psBase()[100]'),0xf800);assert.deepEqual(Array.from(run('paletteCache.frames[0].raw')),lockedRaw);
const pdoc=await run('makeProjectDocument({quiet:true})');assert.equal(pdoc.paletteStudio.banks[0].name,'Steel');assert.equal(pdoc.paletteStudio.cycles.length,1);assert.equal(pdoc.paletteStudio.locks[0][0],100);
sandbox.pdoc=pdoc;const pprep=await run('prepareProjectLoad(pdoc)');sandbox.pprep=pprep;run('psClose();commitProjectLoad(pprep);psOpen()');assert.deepEqual(Array.from(run('paletteCache.frames[0].raw')),lockedRaw);assert.equal(run('psBase()[100]'),0xf800);
assert.equal(run('paletteCache.maskIndex'),0);assert.equal(run('paletteCache.frames[0].raw[3]'),0);run('psClose()');console.log('PASS Palette Pro range, LUT invariance, history, import parsing, banks, cycling, locks and exact project restore');


// Tile Pro core: bounded stamps, shapes, overlapping move, stable-key clipboard,
// exact Tiled layer/collision/object round-trip and rejection of unsupported maps.
assert(run(`(()=>{const m=tileCreateMap(1,'Test',8,6,16,16),key='1/single',v=tileSlot(m,key),cells=m.layers[0].cells;
tileProStamp(m,0,0,3,'square',(x,y)=>cells[y*m.w+x]=v);if(cells.filter(Boolean).length!==4)return false;
cells.fill(0);tileProStamp(m,3,3,3,'round',(x,y)=>cells[y*m.w+x]=v);if(cells.filter(Boolean).length!==5)return false;
cells.fill(0);tileProShape({x:1,y:1},{x:4,y:3},'outline',(x,y)=>cells[y*m.w+x]=v);if(cells.filter(Boolean).length!==10||cells[2*m.w+2])return false;
const r={x:1,y:1,w:4,h:3},clip=tileProCapture(m,r);tileProMoveData(m,r,2,2);if(cells[1*m.w+1]||cells[2*m.w+2]!==v||cells[3*m.w+3])return false;
const other=tileCreateMap(2,'Other',8,6,16,16);tileSlot(other,'2/single');tileProPasteData(other,clip,1,1);if(other.refs[other.layers[0].cells[9]-1]!==key)return false;
tileProCollisionFromLayer(m,{x:0,y:0,w:8,h:6},2,true);return m.collision.filter(c=>c===2).length===10;})()`));
assert(run(`(()=>{const keys=[{global:0,refKey:'1/single'},{global:1,refKey:'2/single'}],m=tileCreateMap(1,'Tiled',5,4,16,24);
m.layers[0].cells[0]=tileSlot(m,keys[1].refKey);m.layers[1].cells[7]=tileSlot(m,keys[0].refKey);m.layers[0].parallaxX=50;m.layers[0].opacity=75;m.layers[1].visible=false;m.collision[7]=3;m.objects=[{type:'player',name:'Spawn',target:'',x:1,y:2,w:1,h:1}];
const doc=tileProTiledJSON(m,keys),n=tileProReadTiled(doc,keys,2,'Imported');
if(doc.layers[0].data[0]!==2||doc.layers[2].data[7]!==5||n.layers[0].parallaxX!==50||n.layers[0].opacity!==75||n.layers[1].visible||n.collision[7]!==3||n.objects[0].x!==1)return false;
if(n.refs[n.layers[0].cells[0]-1]!==keys[1].refKey)return false;
const reordered=[{...keys[1],global:0},{...keys[0],global:1}],again=tileProReadTiled(doc,reordered,3,'Again');if(again.refs[again.layers[0].cells[0]-1]!==keys[1].refKey)return false;
doc.layers[0].data[0]=0x80000001;try{tileProReadTiled(doc,keys,4,'Invalid');return false;}catch(e){return /GID/.test(e.message);}})()`));
run('openTileEditor()');assert(run('tileActive()!==null'));run('tileProSelection={x:0,y:0,w:2,h:2};tileProTransaction(m=>{const v=tileSlot(m,tileSelectedKey);m.layers[m.activeLayer].cells[0]=v;m.layers[m.activeLayer].cells[1]=v;},false);tileProCopy();tileProPasteAt({x:3,y:3})');
assert(run('tileActive().layers[0].cells[3*tileActive().w+3]>0'));run('tileHistory(false)');assert.equal(run('tileActive().layers[0].cells[3*tileActive().w+3]'),0);run('tileHistory(true)');assert(run('tileActive().layers[0].cells[3*tileActive().w+3]>0'));
run("tileProSelection={x:3,y:3,w:2,h:2};tileProMoveTo({x:4,y:3})");assert.equal(run('tileActive().layers[0].cells[3*tileActive().w+3]'),0);
run("tileProDuplicateLayer();tileProSetParallax(50);$('tileProCollisionType').value='2';tileProCollisionGenerate()");assert.equal(run('tileActive().layers.length'),3);assert.equal(run('tileActive().layers[tileActive().activeLayer].parallaxX'),50);assert.equal(run('tileActive().collision[3*tileActive().w+4]'),2);
const mapdoc=await run('makeProjectDocument({quiet:true})');sandbox.mapdoc=mapdoc;const mapPrep=await run('prepareProjectLoad(mapdoc)');sandbox.mapPrep=mapPrep;
run('closeTileEditor();commitProjectLoad(mapPrep)');assert.equal(run('tileMaps[0].layers.length'),3);assert.equal(run('tileMaps[0].collision[3*tileMaps[0].w+4]'),2);
console.log('PASS Tile Pro primitives, clipboard, undo/redo, collisions, parallax, Tiled exchange and exact map restore');

// Animated tiles: stable group references, integer rate/phase parity, bounded per-cell sample cache, project restore.
assert(run(`(()=>{const a={key:'1/single',groupId:1,rate:200,phase:1,stagger:true},m={animated:[a]},times=[];
const l=tileAnimLookup(m,50,(id,t)=>{times.push(t);return {frame:t};});
if(tileAnimAt(l,a.key,0,0).frame!==200||tileAnimAt(l,a.key,2,0).frame!==300||tileAnimAt(l,a.key,0,0).frame!==200||times.length!==2)return false;
if(tileAnimEncoded(a).join(',')!=='6,129'||tileAnimEncoded({}).join(',')!=='0,0')return false;
const v=levelValidateExtras({animated:[a]},4,4,3,3,3);if(JSON.stringify(v.animated[0])!==JSON.stringify(a))return false;
try{levelValidateExtras({animated:[{...a,rate:33}]},4,4,3,3,3);return false;}catch(e){}
return true;})()`));
run('openTileEditor()');
run("var taG={id:++groupSerial,name:'TREE_TEST',fps:8,mode:'pingpong',refs:frameRefs([0,0],tileFrames())};animationGroups.push(taG);levelSyncAnimated();$('levelAnimGroup').value=String(taG.id);$('levelAnimRate').value='200';$('levelAnimPhase').value='100';$('levelAnimStagger').checked=true;levelAssignAnimation()");
assert.equal(run('tileActive().animated[0].rate'),200);assert(run('tileActive().animated[0].stagger'));
run('tileHistory(false)');assert.equal(run('tileActive().animated.length'),0);run('tileHistory(true)');assert.equal(run('tileActive().animated[0].phase'),1);
run('levelAnimSeekTo(50)');assert.equal(run('levelElapsed'),50);assert(run('levelAnimPaused'));
assert(run("levelExtrasHeader(tileActive(),tileFrames(),animationGroups,'Test').includes('Test_TileAnimRate[]')"));
const animMapDoc=await run('makeProjectDocument({quiet:true})');sandbox.animMapDoc=animMapDoc;const animMapPrep=await run('prepareProjectLoad(animMapDoc)');sandbox.animMapPrep=animMapPrep;run('closeTileEditor();commitProjectLoad(animMapPrep)');
assert(run('tileMaps[0].animated[0].rate===200&&tileMaps[0].animated[0].phase===1&&tileMaps[0].animated[0].stagger'));
console.log('PASS Animated tile timing, per-cell phase, project validation, bindings, undo and project restore');
// Scene decoration core and actual editor UI transactions, project round-trip and shared map history.
assert(run(`(()=>{const m=tileCreateMap(1,'Scene',4,4,16,16),d=sceneDecorValidate({id:1,name:'Bird',key:'1/single',layer:1,x:5,y:7,w:20,h:22,z:-3,path:{mode:'pingpong',x:25,y:27,ms:1000}},m);m.decor=[d];
if(sceneDecorPosition(d,500).x!==15||sceneDecorPosition(d,1500).x!==15||sceneDecorPosition(d,2000).x!==5)return false;
const c=tileCopyMap(m);c.decor[0].path.x=1;if(d.path.x!==25)return false;
sceneDecorInsertLayer(m,1);if(d.layer!==2)return false;sceneDecorSwapLayers(m,0,2);if(d.layer!==0)return false;sceneDecorRemoveLayer(m,1);
tileResizeMap(m,1,1,16,16);if(d.path.x!==15||d.path.y!==15)return false;
try{sceneDecorList({decor:[d,d]},m,1,0,0);return false;}catch(e){}
const r=sceneDecorPixelRect({w:2,h:3,base:{w:8,h:8},trim:{x:1,y:2}}, {w:16,h:16},true,false);
return r.x===10&&r.y===4&&r.w===4&&r.h===6;})()`));
await run('ssOpen()');assert(run("$('ssDialog').open&&!ssBusy"));run('ssAddDecor()');assert.equal(run('ssMap().decor.length'),1);
run("$('ssX').value='3';$('ssY').value='4';$('ssPathMode').value='pingpong';$('ssEndX').value='30';$('ssEndY').value='12';$('ssPathMs').value='2000';ssApply()");
assert.equal(run('ssMap().decor[0].x'),3);assert.equal(run('ssMap().decor[0].path.mode'),'pingpong');
run('ssDuplicate()');assert.equal(run('ssMap().decor.length'),2);run('ssHistory(false)');assert.equal(run('ssMap().decor.length'),1);run('ssHistory(true)');assert.equal(run('ssMap().decor.length'),2);
run('ssClose()');const sceneDoc=await run('makeProjectDocument({quiet:true})');sandbox.sceneDoc=sceneDoc;const scenePrep=await run('prepareProjectLoad(sceneDoc)');sandbox.scenePrep=scenePrep;run('commitProjectLoad(scenePrep)');assert.equal(run('tileActive().decor.length'),2);assert.equal(run('tileActive().decor[0].path.x'),30);
console.log('PASS Scene Studio core, editor transactions, motion, trim geometry, history and project round trip');
// MIDI SMF 0/1, tempo conversion, running status, SysEx separation, round-trip and invalid input.
sandbox.midiBytes=Array.from(require('./midi_fixture.cjs'));
const midi=run("midiReadSMF(Uint8Array.from(midiBytes),'Fixture.mid',1)");sandbox.midiFixture=midi;
assert.equal(midi.tracks.length,2);assert.equal(midi.ppqn,480);
const mc=run('midiCompile(midiFixture)');assert.equal(mc.duration,750000);assert.equal(mc.skip,1);
assert.deepEqual(Array.from(mc.events,e=>e.waitUs),[0,0,500000,0,250000]);assert.deepEqual(Array.from(mc.events,e=>e.ms),[0,0,500,500,750]);assert.equal(mc.events[3].a,144);assert.equal(mc.events[3].b,64);
assert(run("JSON.stringify(midiReadSMF(midiWriteSMF(midiFixture), 'Fixture',1).events)===JSON.stringify(midiFixture.events)"));
assert.equal(run("midiReadSMF(midiWriteSMF(midiFixture,true),'Fixture',1).tracks.length"),1);
assert.throws(()=>run("midiReadSMF(Uint8Array.from(midiBytes).subarray(0,70),'Bad',1)"),/Truncated/);
assert.throws(()=>run("(()=>{const a=Uint8Array.from(midiBytes);a[9]=2;return midiReadSMF(a,'Bad',1)})()"),/SMF 2/);
assert.equal(run('midiNotes(midiFixture).length'),2);
await run("midOpen();midImport([{name:'Fixture.mid',size:midiBytes.length,arrayBuffer:async()=>Uint8Array.from(midiBytes).buffer}])");
assert.equal(run('midiSongs.length'),1);assert.equal(run('midSong().id'),1);
run("$('midEditCh').value='2';midAddNote(120,72,120,90)");assert.equal(run('midNotes.length'),3);
run('midHistory(false)');assert.equal(run('midNotes.length'),2);run('midHistory(true)');assert.equal(run('midNotes.length'),3);
run("midClose()");const midiDoc=await run('makeProjectDocument({quiet:true})');assert.equal(midiDoc.midiStudio.songs.length,1);sandbox.midiDoc=midiDoc;const midiPrep=await run('prepareProjectLoad(midiDoc)');sandbox.midiPrep=midiPrep;run('commitProjectLoad(midiPrep)');assert.equal(run('midiSongs[0].events.length'),midiDoc.midiStudio.songs[0].events.length);
assert(run("assetKeys().has('midi:1')"));run('amCollect()');assert(run("amRecords.some(r=>r.type==='midi'&&r.id===1)"));
console.log('PASS MIDI parsing, tempo and running status, SMF roundtrip, UART timing, editor, asset storage and project restore');
// Original NES fixture: header, CHR planes, attributes, APU notes and LSB-first DPCM.
assert(run(`(()=>{const b=new Uint8Array(16+512+16384+8192);b.set([78,69,83,26,1,1,0x34,0x20]);b[16+512+16384]=128;b[16+512+16384+8]=64;const r=nesParse(b),t=nesDecodeTile(r.chr,0);return r.mapper===35&&r.trainer&&r.chrOffset===16912&&t[0]===1&&t[1]===2&&t[2]===0;})()`));
assert(run(`(()=>{const b=new Uint8Array(16+16384+8192);b.set([78,69,83,26,1,52,0,8,0x21,0xf0,0,7]);const r=nesParse(b);return r.format==='NES 2.0'&&r.mapper===256&&r.submapper===2&&r.chrSize===8192&&r.chrRAM===8192;})()`));
assert(run(`(()=>{const chr=new Uint8Array(4096),nt=new Uint8Array(1024),pal=nesDefaultPalette();chr[0]=255;nt[960]=228;const m=nesMap(chr,0,nt,pal);return m.cells.length===960&&m.cells[0]!==m.cells[2]&&m.cells[0]!==m.cells[64]&&m.cells[2]!==m.cells[66]&&m.variants[m.cells[2]-1].rgba[0]===NES_RGB[pal[5]][0]})()`));
assert(run(`(()=>{const d=nesDemoData(),m=nesTraceMIDI(d.trace,1,'Test'),n=midiNotes(m),a=nesTracePCM(d.trace),p=nesPPU(d.ppu);return n.length===24&&n[0].p===60&&a.length===46305&&a.some(x=>Math.abs(x)>.01)&&p.nt.length===4&&p.palette.length===32;})()`));
assert(run(`(()=>{const a=nesDPCM(new Uint8Array([1]),0,1,'NTSC',0,64);return a[0]===2/64&&a.at(-1)<0;})()`));
assert.throws(()=>run('nesParse(new Uint8Array(16))'),/Invalid/);
assert.throws(()=>run('nesTrace({})'),/Invalid/);
assert.throws(()=>run('nesDPCM(new Uint8Array(1),0,2,"NTSC",0)'),/Invalid/);
console.log('PASS NES headers, CHR bitplanes, PPU attributes, audio trace and DPCM');
console.log('ALL WORKSPACE TESTS PASSED');
})().catch(e=>{console.error(e);process.exitCode=1});
