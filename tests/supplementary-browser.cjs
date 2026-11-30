// Supplementary data in the app: site map, live interface data and the data page.
const assert=require('node:assert/strict'),path=require('node:path'),{demoSite,xlsx}=require('./xlsx-writer.cjs');
let playwright;try{playwright=require('playwright');}catch{playwright=require(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/playwright');}
let checks=0;function ok(v,m){checks++;assert.ok(v,m);}
const L=['version 16.12','hostname EXAMPLE-ACCESS1','vlan 10',' name USERS','vlan 30',' name WIRELESS'];
for(let p=1;p<=8;p++)L.push('interface GigabitEthernet1/0/'+p,' switchport mode access',' switchport access vlan '+(p===1?30:10));
L.push('interface TenGigabitEthernet1/1/1',' switchport mode trunk','interface Vlan99',' ip address 10.0.99.11 255.255.255.0');
const cfg=L.join('\n')+'\n';
const SHOW='EXAMPLE-ACCESS1#show interfaces status\n\nPort      Name               Status       Vlan       Duplex  Speed Type\nGi1/0/4   Desk 4             connected    10         a-full a-1000 10/100/1000BaseTX\n';
const {stencil,vss}=require('./stencil-writer.cjs');
const file=(name,buffer,type)=>({name,mimeType:type||'text/plain',buffer:Buffer.isBuffer(buffer)?buffer:Buffer.from(buffer)});
(async()=>{
 const browser=await playwright.chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CI_CHROME_PATH?{executablePath:process.env.CI_CHROME_PATH}:{})});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  // These checks were written for the full view (every device type shown); the default view is checked separately.
  await page.addInitScript(()=>{window.DIAGRAM_SHOW_ALL=true;});
  await page.goto('file://'+path.resolve('webview/index.html')+'?labs=diagram');
  // Supplementary data alone builds a site map.
  await page.locator('#import-file').setInputFiles(file('example-site.xlsx',demoSite(),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'));
  await page.locator('.site-map').waitFor({timeout:15000});
  ok((await page.locator('h1').innerText())==='Site map','a site export opens the site map');
  const nav=await page.locator('[data-nav-group="workspace"] [data-view]').evaluateAll(n=>n.map(x=>x.dataset.view));
  ok(nav.includes('sitemap')&&nav.includes('evidence'),'site map and supplementary data in the sidebar: '+nav.join(','));
  ok(await page.locator('.site-node').count()===5,'infrastructure devices are drawn');
  const y=name=>page.locator('.site-node').filter({hasText:name}).first().evaluate(n=>n.getBoundingClientRect().top);
  ok(await y('EXAMPLE-FW1')<await y('EXAMPLE-CORE')&&await y('EXAMPLE-CORE')<await y('EXAMPLE-ACCESS1'),'tiers from the firewall down');
  const clusters=await page.locator('.site-node').filter({hasText:'EXAMPLE-ACCESS1'}).locator('.node-cluster').evaluateAll(c=>c.map(x=>x.getAttribute('data-cluster')+':'+x.querySelector('text').textContent));
  ok(clusters.length===2&&clusters[0]==='ap:1'&&clusters[1].endsWith(':1'),'attached access points and devices are summarized as count badges by kind: '+clusters.join(' '));
  ok(await page.locator('.site-edge').count()===4,'links between infrastructure devices');
  await page.locator('#sitemap-access').check();ok(await page.locator('.site-node').count()===7,'access points can be shown');await page.locator('#sitemap-access').uncheck();
  await page.setViewportSize({width:1440,height:560});await page.waitForTimeout(300);const mh0=await page.evaluate(()=>document.querySelector('.site-map-scroll').getBoundingClientRect().height);
  await page.locator('.site-node').filter({hasText:'EXAMPLE-CORE'}).click();await page.locator('.site-map-detail').waitFor();
  const mh1=await page.evaluate(()=>document.querySelector('.site-map-scroll').getBoundingClientRect().height);ok(Math.abs(mh1-mh0)<3,'selecting a device with a long panel keeps the map height: '+mh0+' -> '+mh1);
  await page.setViewportSize({width:1440,height:900});await page.waitForTimeout(300);
  const detail=await page.locator('.site-map-detail').innerText();ok(detail.includes('EXAMPLE-CORE-0001')&&detail.includes('TenGigabitEthernet1/0/11'),'device details list its connections');
  ok(await page.locator('.site-map-detail table').count()===0&&await page.locator('.site-map-detail .device-info-row').count()>=3&&await page.locator('.site-map-detail .site-link-row').count()===4,'the device panel uses the standard side panel rows, with one row per connection');
  await page.setViewportSize({width:1440,height:420});await page.waitForTimeout(200);
  const side=await page.locator('.site-map-detail').boundingBox();await page.mouse.move(side.x+side.width/2,side.y+Math.min(side.height-10,120));await page.mouse.wheel(0,400);await page.waitForTimeout(300);
  const own=await page.evaluate(()=>{const d=document.querySelector('.site-map-detail'),c=document.getElementById('content');return {overflow:getComputedStyle(d).overflowY,scrollable:d.scrollHeight>d.clientHeight,panel:d.scrollTop,page:c.scrollTop,fits:d.getBoundingClientRect().height<=c.clientHeight};});
  ok(own.overflow==='auto'&&own.scrollable&&own.panel>0&&own.page===0&&own.fits,'the site map device panel scrolls on its own without moving the page: '+JSON.stringify(own));
  await page.setViewportSize({width:1440,height:900});await page.waitForTimeout(200);
  const fits=await page.evaluate(()=>{const c=document.getElementById('content');return {scroll:c.scrollHeight,client:c.clientHeight};});
  ok(fits.scroll<=fits.client+1,'the site map page fits the window, so only the device panel scrolls: '+JSON.stringify(fits));
  await page.locator('.site-map-detail [data-sitemap-node=""]').click();await page.waitForTimeout(300);
  const fits2=await page.evaluate(()=>{const c=document.getElementById('content');return {scroll:c.scrollHeight,client:c.clientHeight};});
  ok(fits2.scroll<=fits2.client+1,'and without the device panel: '+JSON.stringify(fits2));
  await page.locator('.site-node').filter({hasText:'EXAMPLE-CORE'}).click();await page.locator('.site-map-detail').waitFor();
  await page.locator('.site-map-detail [data-sitemap-node="exampleaccess2"]').click();ok((await page.locator('.site-map-detail .panel-title').first().innerText()).includes('EXAMPLE-ACCESS2'),'connections link to the neighboring device');
  await page.locator('#sitemap-query').fill('access3');ok(await page.locator('.site-node.match').count()===1&&await page.locator('.site-node.dim').count()===4,'find a device');await page.locator('#sitemap-query').fill('');
  // Clicking a link between two devices shows that connection.
  await page.locator('[data-sitemap-edge="edge:examplecore~examplefw1"] path.edge-hit').click({force:true});await page.waitForTimeout(300);
  const conn=await page.locator('.site-map-detail').innerText();
  ok(/EXAMPLE-CORE ↔ EXAMPLE-FW1/.test(conn)&&conn.includes('TenGigabitEthernet1/0/1')&&conn.includes('port1')&&conn.includes('00:00:5e:00:53:11')&&conn.includes('10 Gb/s'),'a link opens its connection details with both ports: '+conn);
  ok(await page.locator('.site-edge.selected[data-sitemap-edge="edge:examplecore~examplefw1"]').count()===1,'the selected link is highlighted');
  ok(await page.evaluate(()=>{const c=document.getElementById('content');return c.scrollHeight<=c.clientHeight+1;}),'the page still fits the window with a connection open');
  await page.locator('.site-map-detail [data-sitemap-node="examplefw1"]').click();await page.waitForTimeout(300);ok((await page.locator('.site-map-detail .panel-title').innerText())==='EXAMPLE-FW1','from a connection to one of its devices');
  // Zoom with the buttons and the mouse wheel, and drag to move the map.
  await page.locator('[data-sitemap-node=""]').first().click().catch(()=>{});await page.waitForTimeout(200);
  const w0=Number(await page.locator('svg.site-map').getAttribute('width'));
  await page.locator('[data-sitemap-zoom="in"]').click();ok((await page.locator('.zoom-level').innerText())==='120%'&&Number(await page.locator('svg.site-map').getAttribute('width'))>w0,'zoom in with the button');
  const box=await page.locator('.site-map-scroll').boundingBox(),pageTop=await page.evaluate(()=>document.getElementById('content').scrollTop);
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.wheel(0,-600);await page.waitForTimeout(200);
  const zoomed=await page.evaluate(()=>({zoom:document.querySelector('.zoom-level').innerText,page:document.getElementById('content').scrollTop}));
  ok(parseInt(zoomed.zoom)>120&&zoomed.page===pageTop,'the mouse wheel zooms the map instead of scrolling the page: '+JSON.stringify(zoomed));
  const before=await page.evaluate(()=>{const b=document.querySelector('.site-map-scroll');return [b.scrollLeft,b.scrollTop];});
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width/2+150,box.y+box.height/2+80,{steps:6});await page.mouse.up();await page.waitForTimeout(150);
  const after=await page.evaluate(()=>{const b=document.querySelector('.site-map-scroll');return [b.scrollLeft,b.scrollTop];});
  ok(after[0]<before[0]&&after[1]<before[1],'dragging moves the map: '+JSON.stringify([before,after]));
  ok(await page.locator('.site-map-detail').count()===0,'a drag does not select a device');
  await page.locator('[data-sitemap-zoom="fit"]').click();const fit=await page.evaluate(()=>{const b=document.querySelector('.site-map-scroll'),s=b.querySelector('svg');return {sw:s.getBoundingClientRect().width,bw:b.clientWidth,sh:s.getBoundingClientRect().height,bh:b.clientHeight};});
  ok(fit.sw<=fit.bw&&fit.sh<=fit.bh,'Fit shows the whole map: '+JSON.stringify(fit));
  await page.locator('[data-sitemap-zoom="reset"]').click();ok((await page.locator('.zoom-level').innerText())==='100%','back to actual size');
  // Network diagram: opens on the selected configuration's device; whole site; click a
  // device to draw from it down; choose what to include, zoom and pan, and every download.
  await page.locator('.nav-scroll [data-view="diagram"]').click();await page.locator('.diagram-scroll > svg').waitFor();
  const dtext=()=>page.locator('.diagram-scroll').textContent();
  ok((await page.locator('.diagram-panel .panel-title').innerText())==='Example Organization - Existing Topology'&&await page.locator('.diagram-toolbar [data-diagram-scope="site"][aria-pressed="true"]').count()===1,'with no configuration open the diagram shows the whole site');
  const dfit=await page.evaluate(()=>{const b=document.querySelector('.diagram-scroll'),s=b.querySelector('svg');return {sw:s.getBoundingClientRect().width,bw:b.clientWidth,sh:s.getBoundingClientRect().height,bh:b.clientHeight,page:document.getElementById('content').scrollHeight-document.getElementById('content').clientHeight};});
  ok(dfit.sw<=dfit.bw+1&&dfit.sh<=dfit.bh+1&&dfit.page<=1,'a new diagram is fitted to the window: '+JSON.stringify(dfit));
  await page.locator('.diagram-scroll [data-diagram-node="examplecore"]').first().click();await page.waitForTimeout(300);
  ok((await page.locator('.diagram-panel .panel-title').innerText())==='EXAMPLE-CORE and below','clicking a device draws the diagram from it down');
  ok((await dtext()).includes('EXAMPLE-AP1')&&(await dtext()).includes('EXAMPLE-ACCESS1')&&(await dtext()).includes('EXAMPLE-FW1'),'the device, its upstream device, switches and access points are drawn');
  ok(/^Fit to drawing, [\d.]+ × [\d.]+ in$/.test(await page.locator('.diagram-paper').first().innerText()),'the page is sized to the drawing by default: '+await page.locator('.diagram-paper').first().innerText());
  ok(await page.locator('.diagram-stencil-notice [data-action="diagram-stencils"]').count()===1,'without stencils the diagram offers to import them');
  await page.locator('#import-file').setInputFiles([{name:'example-devices.vssx',mimeType:'application/octet-stream',buffer:stencil()},{name:'older-devices.vss',mimeType:'application/octet-stream',buffer:vss()}]);await page.waitForTimeout(1000);
  ok((await page.locator('.diagram-stencil-notice').innerText()).includes('match'),'stencils that match no device on the diagram are reported');
  await page.locator('.diagram-panel [data-action="diagram-stencils"]').first().click();await page.locator('.stencil-dialog').waitFor();
  ok(await page.locator('.stencil-tabs [data-stencil-tab="devices"][aria-selected="true"]').count()===1&&await page.locator('[data-stencil-pane="files"]').isHidden(),'devices and stencil files are on separate tabs, devices first');
  await page.locator('.stencil-device-filter').fill('core');ok(await page.locator('.stencil-row:not([hidden])').count()===1&&await page.locator('.stencil-row:visible').count()===1,'devices can be found by name (the others are really hidden)');await page.locator('.stencil-device-filter').fill('');
  await page.locator('[data-stencil-tab="files"]').click();
  ok((await page.locator('.stencil-dialog').innerText()).includes('example-devices.vssx')&&(await page.locator('.stencil-dialog').innerText()).includes('older-devices.vss'),'both stencil files are listed, the .vss one read natively');
  await page.locator('[data-stencil-tab="devices"]').click();ok(await page.locator('.stencil-dialog [data-stencil-choose="exampleap1"]').count()===1,'access points are listed for a stencil too');
  await page.locator('[data-stencil-choose="examplecore"]').click();await page.waitForTimeout(300);ok(await page.locator('.stencil-picker [data-pick-file]').count()===2,'the picker lists the stencil files');
  await page.locator('#stencil-pick-search').fill('ex-sw8');await page.waitForTimeout(200);ok(await page.locator('#stencil-pick-masters [data-pick-apply]').count()>=1&&(await page.locator('#stencil-pick-masters').innerText()).includes('EX-SW8 8-port switch'),'shapes are searchable across every file by model or part number');
  await page.locator('[data-pick-file="older-devices.vss"]').click();await page.waitForTimeout(200);ok((await page.locator('#stencil-pick-masters').innerText()).includes('EX-SW8'),'a stencil file shows its own shapes');
  await page.locator('#stencil-pick-masters [data-pick-apply]').filter({hasText:'EX-SW8 8-port switch'}).first().click();await page.waitForTimeout(400);
  await page.locator('[data-stencil-check="exampleaccess1"]').check();await page.locator('[data-stencil-check="exampleaccess2"]').check();await page.locator('[data-stencil-none-selected]').click();await page.waitForTimeout(300);
  ok((await page.locator('[data-stencil-choose="exampleaccess1"]').innerText())==='Drawn faceplate'&&(await page.locator('[data-stencil-choose="exampleaccess2"]').innerText())==='Drawn faceplate','several ticked devices get one choice');
  await page.locator('[data-stencil-check="exampleaccess1"]').check();await page.locator('[data-stencil-check="exampleaccess2"]').check();await page.locator('[data-stencil-auto-selected]').click();await page.waitForTimeout(300);
  await page.keyboard.press('Escape');await page.waitForTimeout(400);
  ok(await page.locator('.diagram-scroll [data-diagram-node="examplecore"] svg').count()>=1&&await page.locator('.diagram-stencil-notice').count()===0,'a device given a stencil is drawn with it');
  // Port points placed by hand on the stencil: select, align, save.
  await page.locator('.diagram-panel [data-action="diagram-stencils"]').first().click();await page.locator('.stencil-dialog').waitFor();
  await page.locator('[data-stencil-points="examplecore"]').click();await page.locator('.sp-svg').waitFor();const pts=await page.locator('.sp-pt').count();ok(pts>=8,'the port point editor shows the stencil with a point per port: '+pts);
  ok(await page.locator('[data-sp-align="row"]').isDisabled(),'aligning needs a selection');
const spb=await page.locator('.sp-svg').boundingBox();await page.mouse.move(spb.x+2,spb.y+2);await page.mouse.down();await page.mouse.move(spb.x+spb.width*0.5,spb.y+spb.height-2,{steps:4});await page.mouse.up();
const boxed=Number((await page.locator('.sp-count').innerText()).split(' ')[0]);ok(boxed>=2&&boxed<pts,'a box selects the points inside it: '+boxed);
  await page.locator('[data-sp-align="row"]').click();const ys=await page.locator('.sp-pt.selected circle').evaluateAll(cs=>cs.map(c=>c.getAttribute('cy')));ok(new Set(ys).size===1,'Same height lines the selected points up');
  const ysOf=()=>page.locator('.sp-pt.selected circle').evaluateAll(cs=>cs.map(c=>c.getAttribute('cy')));await page.locator('.sp-svg').hover();await page.keyboard.press('Control+z');ok(new Set(await ysOf()).size>1,'Ctrl+Z in the editor undoes the alignment');await page.keyboard.press('Control+Shift+z');ok(new Set(await ysOf()).size===1,'and Ctrl+Shift+Z redoes it');
  await page.keyboard.press('ArrowRight');await page.locator('[data-sp-save]').click();await page.waitForTimeout(500);
  const saved=await page.evaluate(()=>Object.values(JSON.parse(localStorage.getItem('config-inspector-stencil-points')||'{}')).reduce((n,v)=>n+Object.keys(v).length,0));ok(saved>=2,'the moved points are kept for the stencil: '+saved);
  ok(await page.locator('.diagram-scroll [data-diagram-node="examplecore"] svg').count()>=1&&await page.locator('#toast').evaluate(t=>t.matches(':popover-open')),'the diagram keeps the stencil, and the message is shown above everything');
  await page.locator('.diagram-panel [data-action="diagram-stencils"]').first().click();await page.locator('.stencil-dialog').waitFor();await page.locator('[data-stencil-choose-selected]').click();await page.waitForTimeout(200);
  ok(await page.locator('#toast').evaluate(t=>t.matches(':popover-open')&&getComputedStyle(t).opacity!=='0'),'a message over an open dialog is in the top layer, not behind its backdrop');await page.keyboard.press('Escape');await page.waitForTimeout(300);
  // Hardware pack: the shapes in use with their port points, saved and brought back.
  await page.locator('.diagram-panel [data-action="diagram-stencils"]').first().click();await page.locator('.stencil-dialog').waitFor();
  const [packDl]=await Promise.all([page.waitForEvent('download'),page.locator('[data-action="stencil-pack-save"]').click()]);const packPath=await packDl.path(),packJSON=JSON.parse(require('node:fs').readFileSync(packPath,'utf8'));
  // Owner request: one pack format for Config Inspector and NetworkDiagramStudio (NDS-hardware, schema 1),
  // checked here as NetworkDiagramStudio checks a pack on import.
  const safeKey=k=>typeof k==='string'&&k.length>0&&k.length<=300&&!['__proto__','constructor','prototype'].includes(k);
  ok(packJSON.format==='NDS-hardware'&&packJSON.schema===1&&Array.isArray(packJSON.stencils)&&packJSON.stencils.length>=1&&packJSON.optics&&typeof packJSON.optics==='object'&&packJSON.stencils.every(s=>safeKey(s.id)&&typeof s.name==='string'&&/^data:image\/(png|jpeg);base64,[0-9a-z+/]+=*$/i.test(s.dataUrl)&&s.dataUrl.length<=20e6&&s.width>0&&s.height>0&&['front','rear'].includes(s.view)&&Array.isArray(s.models)&&Object.entries(s.anchors).every(([k,v])=>safeKey(k)&&Array.isArray(v)&&v.length===2&&v.every(n=>typeof n==='number'&&n>=0&&n<=1))),'a hardware pack is a NetworkDiagramStudio hardware pack');
  ok(packJSON.stencils.some(s=>Object.keys(s.anchors).length>=1&&Object.keys(s.anchors).every(k=>/\d/.test(k))),'its shapes carry the mapped ports as anchors by port name: '+packJSON.stencils.map(s=>Object.keys(s.anchors).slice(0,4).join(',')).join(' | '));
  const ci=packJSON.configInspector;ok(ci&&ci.format==='config-inspector-hardware-pack'&&ci.files.length>=1&&Object.keys(ci.points).length>=1&&ci.files.every(f=>f.masters.every(m=>m.xml&&m.connections))&&packJSON.stencils.every(s=>ci.ids[s.id]),'and keeps this app\'s Visio masters and port points alongside');
  const packFiles=ci.files.map(f=>f.file);await page.locator('[data-stencil-tab="files"]').click();for(const f of packFiles){await page.locator('[data-stencil-remove="'+f+'"]').click();await page.waitForTimeout(300);}
  await page.evaluate(()=>localStorage.removeItem('config-inspector-stencil-points'));
  await page.locator('#stencil-pack').setInputFiles({name:'site hardware pack.json',mimeType:'application/json',buffer:require('node:fs').readFileSync(packPath)});await page.waitForTimeout(800);
  ok(/Hardware pack: [1-9]/.test(await page.locator('#toast').innerText())&&(await page.locator('.stencil-dialog').innerText()).includes('(hardware pack)'),'a hardware pack brings its shapes back: '+await page.locator('#toast').innerText());
  ok(await page.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('config-inspector-stencil-points')||'{}')).length)>=1,'and their port points');
  // A pack made by NetworkDiagramStudio (pictures and anchors only) brings its shapes in too.
  const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==','base64').toString('base64');
  const ndsPack={format:'NDS-hardware',schema:1,stencils:[{id:'art-example-nds-1',name:'EX-9000 example panel',models:['EXAMPLE/EX9000'],view:'front',dataUrl:'data:image/png;base64,'+png,width:2400,height:240,anchors:{'1/1/1':[0.1,0.3],'1/1/2':[0.1,0.7]}},{id:'broken',name:'x',dataUrl:'data:text/html;base64,AA==',width:1,height:1}],optics:{dac:'art-example-nds-1'}};
  await page.locator('#stencil-pack').setInputFiles({name:'NetworkDiagramStudio-hardware.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(ndsPack))});await page.waitForTimeout(800);
  ok((await page.locator('.stencil-dialog').innerText()).includes('NDS hardware pack')&&/Hardware pack: 1 shape added\. 1 shape could not be read/.test(await page.locator('#toast').innerText()),'a NetworkDiagramStudio pack adds its shapes and skips one it cannot read');
  ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('config-inspector-nds-optics')||'{}').dac==='art-example-nds-1'),'its module shape choices are kept for the next pack saved here');
  await page.locator('#stencil-file').setInputFiles([{name:'example-devices.vssx',mimeType:'application/octet-stream',buffer:stencil()},{name:'older-devices.vss',mimeType:'application/octet-stream',buffer:vss()}]);await page.waitForTimeout(800);await page.keyboard.press('Escape');await page.waitForTimeout(300);
  ok(await page.locator('.diagram-scroll [data-diagram-node="examplecore"] svg').count()>=1,'the device is still drawn with its stencil');
  const stored=await page.evaluate(()=>new Promise(r=>{const q=indexedDB.open('config-inspector-stencils',1);q.onsuccess=()=>{const c=q.result.transaction('files','readonly').objectStore('files').getAllKeys();c.onsuccess=()=>r(c.result);};q.onerror=()=>r([]);}));ok(stored.includes('example-devices.vssx')&&stored.includes('older-devices.vss'),'the stencils are kept for next time: '+stored.join(', '));
  ok(await page.locator('.diagram-trail [data-diagram-focus]').count()>=1&&(await page.locator('.diagram-trail').innerText()).includes('Whole site'),'a path leads back up');
  ok(await page.evaluate(()=>[...document.querySelectorAll('.diagram-scroll text')].some(t=>t.textContent==='1')&&[...document.querySelectorAll('.diagram-scroll text')].some(t=>t.textContent==='2')),'faceplate ports are numbered');
  await page.locator('.diagram-show summary').click();await page.locator('[data-diagram-option="aps"]').uncheck();await page.waitForTimeout(300);ok(!(await dtext()).includes('EXAMPLE-AP1'),'access points can be left out');
  await page.locator('[data-diagram-option="aps"]').check();await page.waitForTimeout(300);ok(await page.locator('.diagram-show[open]').count()===1,'the options stay open while you change them');
  await page.locator('.diagram-choose:not(.diagram-meta) summary').click();ok(await page.locator('.diagram-show[open]').count()===0,'one menu is open at a time');await page.locator('[data-device-act="remove"][data-diagram-device="exampleaccess1"]').click();await page.waitForTimeout(300);
  ok(!(await dtext()).includes('EXAMPLE-ACCESS1')&&/\d+\/\d+/.test(await page.locator('.diagram-choose:not(.diagram-meta) summary').innerText()),'a device can be removed from the list');
  await page.keyboard.press('Escape');ok(await page.locator('.diagram-pop[open]').count()===0,'Escape closes the menu');
  await page.locator('.diagram-scroll [data-diagram-node="exampleaccess2"]').first().click({button:'right'});await page.waitForTimeout(300);ok(!(await dtext()).includes('EXAMPLE-ACCESS2'),'right-clicking a device removes it');
  await page.locator('.diagram-choose:not(.diagram-meta) summary').click();await page.locator('[data-diagram-showall]').click();await page.waitForTimeout(300);ok((await dtext()).includes('EXAMPLE-ACCESS1')&&(await dtext()).includes('EXAMPLE-ACCESS2'),'and both come back');
  await page.locator('#diagram-focus').selectOption('exampleaccess3');await page.waitForTimeout(300);ok((await page.locator('.diagram-panel .panel-title').innerText())==='EXAMPLE-ACCESS3 and below'&&!(await dtext()).includes('EXAMPLE-ACCESS2'),'another device');
  await page.locator('[data-device-act="add"][data-diagram-device="exampleaccess2"]').click();await page.waitForTimeout(300);ok((await dtext()).includes('EXAMPLE-ACCESS2'),'a device from elsewhere can be added with its Add button');
  // Quick delete (owner request): × beside a device removes it; Clear all leaves only the device drawn from.
  const devPop=async()=>{if(!await page.locator('.diagram-choose:not(.diagram-meta)[open]').count()){await page.locator('.diagram-choose:not(.diagram-meta) summary').click();await page.waitForTimeout(150);}};
  await devPop();await page.locator('[data-device-act="remove"][data-diagram-device="exampleaccess2"]').click();await page.waitForTimeout(300);ok(!(await dtext()).includes('EXAMPLE-ACCESS2'),'the × beside a device removes it from the diagram');
  await devPop();ok(await page.locator('.diagram-choose-row[data-device-on="1"] .tab-count').count()===1,'the device the diagram is drawn from has no delete button');await page.locator('[data-diagram-clear]').click();await page.waitForTimeout(300);
  ok((await page.locator('.diagram-scroll [data-diagram-node]').count())===1,'Clear all leaves only the device the diagram is drawn from');
  await devPop();
  await page.locator('[data-diagram-showall]').click();await page.waitForTimeout(300);await page.locator('#diagram-focus').selectOption('examplecore');await page.waitForTimeout(300);
  await page.locator('#diagram-device-filter').fill('access');await page.waitForTimeout(200);ok((await page.locator('.diagram-choose-row:not([hidden])').count())===3&&/3 of \d+ devices/.test(await page.locator('.diagram-choose-count').innerText()),'the device list can be searched');
  await page.locator('#diagram-device-show').selectOption('role:firewall');await page.waitForTimeout(200);ok((await page.locator('.diagram-choose-row:not([hidden])').count())===0,'and filtered by type and search together');
  await page.locator('#diagram-device-filter').fill('');await page.waitForTimeout(200);ok((await page.locator('.diagram-choose-row:not([hidden])').count())===1,'filter by type: '+await page.locator('.diagram-choose-count').innerText());
  await page.locator('[data-diagram-bulk="remove"]').click();await page.waitForTimeout(400);ok(!(await dtext()).includes('EXAMPLE-FW1'),'Remove shown removes the devices shown');
  await page.locator('[data-diagram-bulk="add"]').click();await page.waitForTimeout(400);ok((await dtext()).includes('EXAMPLE-FW1'),'Add shown adds them back');
  await page.locator('#diagram-device-show').selectOption('all');await page.waitForTimeout(200);
  await page.locator('.diagram-meta summary').click();await page.locator('[data-diagram-meta="title"]').fill('Core and access');await page.locator('[data-diagram-meta="company"]').fill('Example Org');await page.locator('[data-diagram-meta="author"]').fill('Example Engineer');await page.locator('[data-diagram-meta="file"]').fill('Example core diagram');await page.waitForTimeout(600);
  ok((await page.locator('.diagram-panel .panel-title').innerText())==='Core and access'&&(await dtext()).includes('EXAMPLE ORG')&&(await dtext()).includes('Prepared by Example Engineer'),'document details appear on the drawing');
  const [named]=await Promise.all([page.waitForEvent('download'),page.locator('[data-diagram-export="vsdx"]').click()]);const nz=require('./stencil-writer.cjs').unzip(require('node:fs').readFileSync(await named.path()));
  ok(named.suggestedFilename()==='Example core diagram.vsdx'&&Object.keys(nz).join(' ').includes('visio/pages/page1.xml')&&String(nz['visio/pages/page1.xml']).includes('Core and access')&&String(nz['visio/pages/page1.xml']).includes('Prepared by Example Engineer'),'the Visio file takes the name, and its pages show the title, author and organization');
  await page.locator('.diagram-meta summary').click();for(const k of ['title','file'])await page.locator('[data-diagram-meta="'+k+'"]').fill('');await page.waitForTimeout(400);
  await page.keyboard.press('Escape');await page.waitForTimeout(200);
  await page.locator('.diagram-toolbar [data-diagram-scope="neighbors"]').click();await page.waitForTimeout(300);ok((await page.locator('.diagram-panel .panel-title').innerText())==='EXAMPLE-CORE - Connections','device connections view');
  await page.locator('.diagram-toolbar [data-diagram-scope="downstream"]').click();await page.waitForTimeout(300);
  const dz0=await page.locator('.diagram-page-view .zoom-level').innerText(),dbox=await page.locator('.diagram-scroll').boundingBox();
  await page.mouse.move(dbox.x+dbox.width/2,dbox.y+dbox.height/2);await page.mouse.wheel(0,-400);await page.waitForTimeout(150);
  ok((await page.locator('.diagram-page-view .zoom-level').innerText())!==dz0,'the mouse wheel zooms the diagram');
  await page.locator('.diagram-page-view [data-sitemap-zoom="reset"]').click();ok((await page.locator('.diagram-page-view .zoom-level').innerText())==='100%','actual size');
  const dbefore=await page.evaluate(()=>{const b=document.querySelector('.diagram-scroll');b.scrollLeft=200;b.scrollTop=200;return [b.scrollLeft,b.scrollTop];});
  await page.mouse.move(dbox.x+dbox.width/2,dbox.y+dbox.height/2);await page.mouse.down();await page.mouse.move(dbox.x+dbox.width/2+120,dbox.y+dbox.height/2+60,{steps:6});await page.mouse.up();await page.waitForTimeout(150);
  const dafter=await page.evaluate(()=>{const b=document.querySelector('.diagram-scroll');return [b.scrollLeft,b.scrollTop];});
  ok(dafter[0]<dbefore[0]&&dafter[1]<dbefore[1]&&(await page.locator('.diagram-panel .panel-title').innerText())==='EXAMPLE-CORE and below','dragging pans the diagram without selecting a device: '+JSON.stringify([dbefore,dafter]));
  const fs2=require('node:fs');
  const [vsdx]=await Promise.all([page.waitForEvent('download'),page.locator('[data-diagram-export="vsdx"]').click()]);ok(/^EXAMPLE-CORE and below\.vsdx$/.test(vsdx.suggestedFilename())&&fs2.readFileSync(await vsdx.path()).slice(0,2).toString()==='PK','Visio download of this diagram: '+vsdx.suggestedFilename());
  const [svgFile]=await Promise.all([page.waitForEvent('download'),page.locator('.diagram-download summary').click().then(()=>page.locator('[data-diagram-export="svg"]').click())]);ok(/\.svg$/.test(svgFile.suggestedFilename()),'SVG download');
  const [htmlFile]=await Promise.all([page.waitForEvent('download'),page.locator('.diagram-download summary').click().then(()=>page.locator('[data-diagram-export="html"]').click())]);ok(fs2.readFileSync(await htmlFile.path(),'utf8').includes('Print or save as PDF'),'printable HTML download');
  const [book]=await Promise.all([page.waitForEvent('download'),page.locator('.diagram-download summary').click().then(()=>page.locator('[data-diagram-export="book"]').click())]);ok(/site-book\.vsdx$/.test(book.suggestedFilename()),'site book download: '+book.suggestedFilename());
  const [libFile]=await Promise.all([page.waitForEvent('download'),page.locator('.diagram-download summary').click().then(()=>page.locator('[data-diagram-export="library"]').click())]);ok(/device-library\.vsdx$/.test(libFile.suggestedFilename())&&fs2.readFileSync(await libFile.path()).slice(0,2).toString()==='PK','device library download');
  ok(await page.locator('.diagram-pop[open]').count()===0,'the download menu closes after a download');
  await page.locator('[data-diagram-full]').click();await page.waitForTimeout(300);const fullBox=await page.locator('.diagram-scroll').boundingBox();
  ok(await page.locator('.diagram-page-view.full').count()===1&&fullBox.height>=page.viewportSize().height-140,'full screen gives the diagram the window: '+Math.round(fullBox.height));
  await page.keyboard.press('Escape');await page.waitForTimeout(300);ok(await page.locator('.diagram-page-view.full').count()===0,'Escape leaves full screen');
  await page.locator('.diagram-toolbar [data-diagram-scope="site"]').click();await page.waitForTimeout(300);await page.locator('.diagram-meta summary').click();await page.locator('#diagram-title').fill('Example Campus');await page.waitForTimeout(500);
  ok((await dtext()).includes('Example Campus - Existing Topology'),'the site name updates the diagram as you type');
  await page.locator('.nav-scroll [data-view="sitemap"]').click();await page.locator('.nav-scroll [data-view="diagram"]').click();ok((await page.locator('#diagram-title').inputValue())==='Example Campus','the site name is kept');
  // Search works on supplementary data alone, grouped by type.
  await page.locator('#global-search').fill('example-access');await page.waitForTimeout(500);
  ok(await page.locator('.gs-sup-group[data-sup-group="devices"] .gs-sup-item').count()===3,'devices found by name without a configuration open');
  await page.locator('#global-search').fill('10.0.99.2');await page.waitForTimeout(500);
  ok((await page.locator('.gs-sup-group[data-sup-group="devices"]').innerText()).includes('EXAMPLE-CORE'),'a device is found by its IP address');
  await page.locator('#global-search').fill('');await page.waitForTimeout(400);
  // The configuration joins with the export by name.
  await page.locator('#import-file').setInputFiles(file('example-access1.conf',cfg));
  await page.waitForFunction(()=>document.querySelectorAll('[data-remove-workspace]').length===1);await page.waitForTimeout(400);
  const facts=await page.locator('.device-summary-facts').innerText();ok(/Links up \(live\)\s+3 of 5 reported interfaces/i.test(facts),'overview shows live link state: '+facts);
  ok(await page.locator('.interface-badge.live-up').count()===3&&await page.locator('.interface-badge.live-down').count()===2,'port tiles show live link state');
  ok((await page.locator('.interface-badge.live-up').first().getAttribute('title')).includes('Live link: Up'),'tile tooltips include live data');
  await page.locator('.nav-scroll [data-view="interfaces"]').click();await page.waitForTimeout(400);
  const headers=await page.locator('table.data thead th').allInnerTexts();ok(headers[1].includes('Link (live)')&&headers[2].includes('Connected to'),'live columns follow the interface name: '+headers.join(','));
  const ap=page.locator('tr').filter({hasText:'GigabitEthernet1/0/1'}).first();const apText=await ap.innerText();ok(apText.includes('EXAMPLE-AP1 · eth0')&&apText.includes('1 MAC'),'neighbor and devices seen on the port: '+apText);
  const printer=page.locator('tr').filter({hasText:'GigabitEthernet1/0/7'}).first();ok((await printer.innerText()).includes('10.0.10.50'),'ARP from the firewall names the device behind a switch port');
  await printer.click();await page.locator('#drawer .live-panel').waitFor();const live=await page.locator('#drawer .live-panel').innerText();ok(live.includes('Printer')&&live.includes('00:00:5e:00:53:a1')&&live.includes('100 Mb/s'),'interface details show live data: '+live);
  ok(await page.locator('#drawer .live-panel td [data-copy-value="00:00:5e:00:53:a1"]').count()===1&&await page.locator('#drawer .live-panel td [data-copy-value="10.0.10.50"]').count()===1,'MAC and IP addresses on a port can be copied');
  ok((await page.locator('#drawer .live-copy-all').getAttribute('data-copy-value')).includes('00:00:5e:00:53:a1\t10.0.10.50'),'all devices on a port can be copied at once');
  await page.keyboard.press('Escape');
  await page.locator('.nav-scroll [data-view="diagram"]').click();await page.locator('.diagram-scroll > svg').waitFor();
  ok((await page.locator('.diagram-panel .panel-title').innerText())==='EXAMPLE-ACCESS1 and below'&&(await page.locator('#diagram-focus').inputValue())==='exampleaccess1','with a configuration selected the diagram opens on its device');
  ok((await page.locator('.diagram-scroll').textContent()).includes('EXAMPLE-CORE')&&(await page.locator('.diagram-scroll').textContent()).includes('EXAMPLE-AP1'),'with its upstream device and access points');
  const tabNames=await page.locator('[data-diagram-tab]').allInnerTexts();ok(tabNames.length>=3&&tabNames.some(t=>/^Port map: /.test(t))&&tabNames.some(t=>/^Port inventory: /.test(t))&&tabNames.includes('VLANs and routing'),'documentation pages follow the diagram: '+tabNames.join(', '));
  const [full]=await Promise.all([page.waitForEvent('download'),page.locator('[data-diagram-export="vsdx"]').click()]);ok(require('./stencil-writer.cjs').unzip(fs2.readFileSync(await full.path()))['visio/pages/pages.xml'].toString().match(/<Page /g).length===tabNames.length,'the Visio download has every page');
  await page.locator('[data-diagram-tab]',{hasText:'Port map'}).first().click();await page.waitForTimeout(300);ok(/^Port map: /.test(await page.locator('.diagram-panel .panel-title').innerText())&&(await dtext()).includes('NETWORK PORT MAP')&&(await dtext()).includes('VLAN key'),'a documentation page is shown in the viewer');
  const [onePage]=await Promise.all([page.waitForEvent('download'),page.locator('.diagram-download summary').click().then(()=>page.locator('[data-diagram-export="vsdx-page"]').click())]);ok(require('./stencil-writer.cjs').unzip(fs2.readFileSync(await onePage.path()))['visio/pages/pages.xml'].toString().match(/<Page /g).length===1&&/Port map.*\.vsdx$/.test(onePage.suggestedFilename()),'or just the page shown: '+onePage.suggestedFilename());
  await page.locator('[data-diagram-tab="0"]').click();await page.waitForTimeout(300);
  await page.locator('.diagram-pages summary').click();await page.locator('[data-diagram-page="trunks"]').uncheck();await page.waitForTimeout(300);
  ok(!(await page.locator('[data-diagram-tab]').allInnerTexts()).some(x=>/Trunk VLANs/.test(x)),'pages can be left out');
  ok(await page.locator('.diagram-pages[open]').count()===1,'the pages menu stays open while you choose');await page.locator('[data-diagram-page="trunks"]').check();await page.waitForTimeout(300);
  const pmBoxes=page.locator('[data-diagram-portmap]');ok(await pmBoxes.count()>=1,'the port map devices are listed');const pmKey=await pmBoxes.first().getAttribute('data-diagram-portmap');
  const pmName=(await pmBoxes.first().locator('xpath=..').innerText()).split(' · ')[0].trim();await pmBoxes.first().uncheck();await page.waitForTimeout(300);await page.keyboard.press('Escape');
  const pmTabs=await page.locator('[data-diagram-tab]').allInnerTexts();let onPortMap=false;for(let i=0;i<pmTabs.length;i++)if(/^Port map/.test(pmTabs[i])){await page.locator('[data-diagram-tab="'+i+'"]').click();await page.waitForTimeout(200);if((await page.locator('.diagram-scroll').textContent()).includes(pmName))onPortMap=true;}
  ok(!onPortMap,'a device can be left off the port map: '+pmName);
  await page.locator('[data-diagram-tab="0"]').click();await page.locator('.diagram-pages summary').click();await page.locator('[data-diagram-portmap="'+pmKey+'"]').check();await page.waitForTimeout(300);await page.keyboard.press('Escape');
  // The editor: move devices, align them, change a label, choose a link's ports, undo and reset.
  await page.locator('[data-diagram-tab="0"]').click();await page.locator('[data-diagram-editmode]').click();await page.waitForTimeout(300);
  ok(await page.locator('.diagram-editbar').count()===1,'the editor shows its alignment tools');
  const devGroup=key=>page.locator('.diagram-scroll [data-diagram-node="'+key+'"]').first();await devGroup('exampleaccess1').scrollIntoViewIfNeeded();const edBefore=await devGroup('exampleaccess1').boundingBox();
  await page.mouse.move(edBefore.x+20,edBefore.y+edBefore.height/2);await page.mouse.down();await page.mouse.move(edBefore.x+120,edBefore.y+edBefore.height/2+40,{steps:6});await page.mouse.up();await page.waitForTimeout(400);
  const edAfter=await devGroup('exampleaccess1').boundingBox();ok(edAfter.x>edBefore.x+20,'a device can be dragged to a new place: '+Math.round(edBefore.x)+' -> '+Math.round(edAfter.x));
  const edStored=JSON.parse(await page.evaluate(()=>localStorage.getItem('config-inspector-diagram-edits')||'{}'));ok(Object.values(edStored).some(v=>v.moves&&v.moves.exampleaccess1),'the move is kept');
  {// Shift while dragging keeps the move horizontal or vertical (owner request).
   await devGroup('exampleaccess1').evaluate(g=>g.scrollIntoView({block:'center'}));await page.waitForTimeout(200);const b0=await devGroup('exampleaccess1').boundingBox();
   await page.mouse.move(b0.x+20,b0.y+b0.height/2);await page.mouse.down();await page.mouse.move(b0.x+30,b0.y+b0.height/2+3,{steps:2});await page.keyboard.down('Shift');await page.mouse.move(b0.x+130,b0.y+b0.height/2+35,{steps:6});await page.mouse.up();await page.keyboard.up('Shift');await page.waitForTimeout(400);
   const b1=await devGroup('exampleaccess1').boundingBox();ok(b1.x>b0.x+20&&Math.abs(b1.y-b0.y)<1,'Shift keeps a drag horizontal: '+JSON.stringify([[b0.x,b0.y],[b1.x,b1.y]]));
   await page.keyboard.press('Control+z');await page.waitForTimeout(300);}
  ok((await page.locator('.diagram-panel .panel-title').innerText())==='EXAMPLE-ACCESS1 and below','clicking in the editor does not open another view');
  await devGroup('exampleaccess1').click();await devGroup('examplecore').click({modifiers:['Shift']});await page.waitForTimeout(200);ok(await page.locator('[data-diagram-align="left"]:not([disabled])').count()===1,'two selected devices can be aligned');
  await page.locator('[data-diagram-align="left"]').click();await page.waitForTimeout(400);const l1=await devGroup('exampleaccess1').boundingBox(),l2=await devGroup('examplecore').boundingBox();ok(Math.abs(l1.x-l2.x)<6,'left edges aligned: '+Math.round(l1.x)+' / '+Math.round(l2.x));
  await devGroup('examplecore').locator('text[data-text]').filter({hasText:'EXAMPLE-CORE'}).first().dblclick();await page.locator('[data-label-edit]').fill('Renamed label\nSecond line of a much longer label');await page.locator('[data-label-save]').click();await page.waitForTimeout(400);ok((await dtext()).includes('Renamed label')&&(await dtext()).includes('Second line'),'a label can be changed, on several lines');
  {const fit=await page.locator('.diagram-scroll [data-diagram-node="examplecore"]').evaluate(g=>{const r=g.querySelector('rect').getBBox(),t=[...g.querySelectorAll('text')].find(x=>/Second line/.test(x.textContent)).getBBox();return t.x+t.width<=r.x+r.width+1&&t.y+t.height<=r.y+r.height+1;});ok(fit,'the box grows to fit the longer label');}
  await page.locator('.diagram-scroll polyline[data-line]').first().evaluate(l=>{const r=l.getAttribute('data-route').split(' ').map(q=>q.split(',').map(Number));let k=0,best=-1;for(let i=0;i<r.length-1;i++){const d=Math.abs(r[i][0]-r[i+1][0])+Math.abs(r[i][1]-r[i+1][1]);if(d>best){best=d;k=i;}}const svg=l.ownerSVGElement,box=svg.closest('.diagram-scroll'),p=svg.createSVGPoint();p.x=(r[k][0]+r[k+1][0])/2;p.y=(r[k][1]+r[k+1][1])/2;const c=p.matrixTransform(svg.getScreenCTM()),b=box.getBoundingClientRect();box.scrollTop+=c.y-(b.top+b.height/2);box.scrollLeft+=c.x-(b.left+b.width/2);box.scrollIntoView({block:'center'});});const onLine=await page.locator('.diagram-scroll polyline[data-line]').first().evaluate(l=>{const r=l.getAttribute('data-route').split(' ').map(q=>q.split(',').map(Number));let k=0,best=-1;for(let i=0;i<r.length-1;i++){const d=Math.abs(r[i][0]-r[i+1][0])+Math.abs(r[i][1]-r[i+1][1]);if(d>best){best=d;k=i;}}const svg=l.ownerSVGElement,p=svg.createSVGPoint();p.x=(r[k][0]+r[k+1][0])/2;p.y=(r[k][1]+r[k+1][1])/2;const c=p.matrixTransform(svg.getScreenCTM());return [c.x,c.y];});await page.mouse.dblclick(onLine[0],onLine[1]);await page.waitForTimeout(300);ok(await page.locator('[data-link-port]').count()>=1,'a link\'s ports can be chosen');await page.keyboard.press('Escape');await page.waitForTimeout(200);
  await page.locator('[data-diagram-undo]').click();await page.waitForTimeout(300);ok(!(await dtext()).includes('Renamed label'),'undo');
  // Wireless connections pages are edited like the diagram, with their own hand edits.
  {const tabs=await page.locator('[data-diagram-tab]').allInnerTexts(),wi=tabs.findIndex(t=>/^Wireless/.test(t));if(wi>0){await page.locator('[data-diagram-tab="'+wi+'"]').click();await page.waitForTimeout(400);
   ok(await page.locator('.diagram-editing .diagram-editbar').count()===1,'a wireless connections page has the same editor');const ep=page.locator('.diagram-scroll [data-diagram-ep]').first();await ep.scrollIntoViewIfNeeded();const e0=await ep.boundingBox();await page.mouse.move(e0.x+e0.width/2,e0.y+e0.height/2);await page.mouse.down();await page.mouse.move(e0.x+e0.width/2+60,e0.y+e0.height/2,{steps:5});await page.mouse.up();await page.waitForTimeout(400);
   const keys=await page.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('config-inspector-diagram-edits')||'{}')));ok(keys.some(k=>k.startsWith('["wireless"')),'and keeps its own hand edits: '+keys.length);await page.keyboard.press('Control+z');await page.waitForTimeout(300);await page.locator('[data-diagram-tab="0"]').click();await page.waitForTimeout(300);}}
  // A diagram too small to read splits into continuation pages, but its first page still shows
  // every device below the selected one and every endpoint (owner request).
  {const focus0=await page.locator('#diagram-focus').inputValue();await page.locator('#diagram-focus').selectOption('examplecore');await page.waitForTimeout(500);await page.locator('[data-diagram-tab="0"]').click();await page.waitForTimeout(500);const whole=await dtext();
   await page.evaluate(()=>{window.DIAGRAM_READABLE=5;});await page.locator('[data-diagram-tab="0"]').click();await page.waitForTimeout(500);
   const t=await dtext();ok(t===whole,'the first page of a split diagram is the diagram as chosen (Show choices, such as access point grouping, kept)');ok(['EXAMPLE-ACCESS1','EXAMPLE-ACCESS2','EXAMPLE-ACCESS3','EXAMPLE-PRINTER'].every(n=>t.includes(n)),'a split diagram keeps every switch and endpoint on its first page: '+t.slice(0,400));
   await page.evaluate(()=>{delete window.DIAGRAM_READABLE;});await page.locator('#diagram-focus').selectOption(focus0);await page.waitForTimeout(500);}
  await page.locator('[data-diagram-reset]').click();await page.waitForTimeout(300);ok(JSON.stringify(JSON.parse(await page.evaluate(()=>localStorage.getItem('config-inspector-diagram-edits')||'{}')))==='{}','reset removes the hand edits');
  await page.locator('[data-diagram-editmode]').click();await page.waitForTimeout(300);
  const apBoxes=async()=>(await page.locator('.diagram-scroll text').allTextContents()).filter(x=>/EXAMPLE-AP/.test(x)).length,apBefore=await apBoxes();
  await page.locator('.diagram-show summary').click();await page.locator('[data-diagram-option="apGroup"]').check();await page.waitForTimeout(300);
  ok(await apBoxes()<=apBefore&&(apBefore<2||(await page.locator('.diagram-scroll').textContent()).match(/\d+ access points/)),'access points can be grouped into one box per switch: '+apBefore+' -> '+await apBoxes());
  await page.locator('[data-diagram-option="apGroup"]').uncheck();await page.waitForTimeout(300);await page.keyboard.press('Escape');
  // The network map shows live link state and connected devices.
  await page.locator('.nav-scroll [data-view="topology"]').click();await page.waitForTimeout(500);
  ok(await page.locator('.live-neighbors-panel.collapsed').count()===1,'connected devices start collapsed like the other map groups');
  await page.locator('[data-map-collapse-all="expand"]').first().click();await page.waitForTimeout(300);
  ok(await page.locator('.map-interface .live-dot.up').count()>=3,'live link dots on the network map');
  ok((await page.locator('[data-map-interface]').filter({hasText:'TenGigabitEthernet1/1/1'}).first().innerText()).includes('EXAMPLE-CORE'),'map rows name the neighbor');
  const connected=await page.locator('.live-neighbors-panel').innerText();ok(connected.includes('EXAMPLE-CORE')&&connected.includes('EXAMPLE-AP1'),'connected devices on the map: '+connected);
  await page.locator('#map-query').fill('example-core');await page.waitForTimeout(400);ok(await page.locator('[data-map-interface]').count()===1,'map search finds interfaces by neighbor name');await page.locator('#map-query').fill('');await page.waitForTimeout(300);
  // Neighbor details.
  await page.locator('.live-neighbors-panel [data-neighbor-device="EXAMPLE-CORE"]').click();await page.locator('.neighbor-details').waitFor();
  const nd=await page.locator('#modal').innerText();ok(['EXAMPLE-CORE','10.0.99.2','EXAMPLE-CORE-0001','TenGigabitEthernet1/1/1','TenGigabitEthernet1/0/11','00:00:5e:00:53:12'].every(t=>nd.includes(t)),'neighbor details show hostname, address, serial, both ports and the remote MAC: '+nd);
  ok(await page.locator('#modal td [data-copy-value="TenGigabitEthernet1/0/11"]').count()===1&&await page.locator('#modal td [data-copy-value="00:00:5e:00:53:12"]').count()===1,'neighbor ports and MAC addresses can be copied');
  await page.locator('#modal [data-neighbor-sitemap]').click();await page.locator('.site-map-detail').waitFor();ok((await page.locator('.site-map-detail .panel-title').first().innerText()).includes('EXAMPLE-CORE'),'show on site map');
  await page.locator('[data-workspace="0"]').first().click();await page.waitForTimeout(400);
  // Live tabs in the sections they belong to.
  await page.locator('.nav-scroll [data-view="switching"]').click();await page.waitForTimeout(400);
  const subs=await page.locator('.nav-subsections .nav-subsection').allInnerTexts();ok(subs.some(t=>t.startsWith('Neighbors (live)'))&&subs.some(t=>t.startsWith('MAC address table (live)')),'Switching has live neighbor and MAC tabs: '+subs.join(' | '));
  await page.locator('.nav-subsection').filter({hasText:'MAC address table (live)'}).click();await page.waitForTimeout(300);
  ok((await page.locator('[data-live-tab="live-mac"]').innerText()).includes('10.0.10.50'),'MAC table with IP addresses from ARP');
  await page.locator('.nav-subsection').filter({hasText:'Neighbors (live)'}).click();await page.waitForTimeout(300);
  await page.locator('[data-live-tab] [data-neighbor-device="EXAMPLE-AP1"]').first().click();await page.locator('.neighbor-details').waitFor();ok((await page.locator('#modal').innerText()).includes('10.0.30.21'),'neighbors in section tabs open details');await page.keyboard.press('Escape');
  await page.locator('.nav-scroll [data-view="system"]').click();await page.waitForTimeout(300);
  if(await page.locator('.nav-subsection').filter({hasText:'Monitoring data (live)'}).count())await page.locator('.nav-subsection').filter({hasText:'Monitoring data (live)'}).click();await page.waitForTimeout(300);
  ok((await page.locator('[data-live-tab="live-device"]').innerText()).includes('Example Access 48P'),'collected device facts under System & management');
  // Search with a configuration open: configuration results plus supplementary data by type.
  await page.locator('#global-search').fill('00:00:5e:00:53:a1');await page.waitForTimeout(800);
  const types=await page.locator('[data-gs-type]').allInnerTexts();ok(types.some(t=>t.startsWith('Supplementary data')),'type tabs include supplementary data: '+types.join(' | '));
  const groups=await page.locator('.gs-sup-group').evaluateAll(g=>g.map(x=>x.dataset.supGroup));ok(groups.includes('mac')&&groups.includes('arp'),'a MAC address is found in the MAC table and ARP: '+groups.join(','));
  await page.locator('#global-search').fill('0000.5e00.53a1');await page.waitForTimeout(800);
  ok(await page.locator('.gs-sup-group[data-sup-group="mac"] .gs-sup-item').count()===1,'Cisco MAC notation matches too');
  await page.locator('[data-gs-type="supplementary"]').click();await page.waitForTimeout(300);
  ok(await page.locator('.global-search-page.gs-sup-only').count()===1&&await page.locator('.gs-result:visible').count()===0,'the supplementary tab shows only supplementary matches');
  await page.locator('.gs-sup-group[data-sup-group="mac"] [data-sup-interface]').first().click();await page.locator('#drawer .live-panel').waitFor();
  ok((await page.locator('#drawer h2').first().innerText()).includes('GigabitEthernet1/0/7'),'a MAC table match opens its interface');
  await page.keyboard.press('Escape');await page.locator('#global-search').fill('');await page.waitForTimeout(400);
  await page.locator('.nav-scroll [data-view="overview"]').click();await page.waitForTimeout(300);
  // Command output pasted for the open configuration.
  await page.locator('.workspace-add [data-action="paste-settings"]').click();await page.locator('#paste-config').fill(SHOW);await page.locator('#paste-submit').click();await page.waitForTimeout(500);
  ok(!(await page.locator('#modal').evaluate(m=>m.open)),'pasted command output is accepted');
  await page.locator('.nav-scroll [data-view="interfaces"]').click();await page.waitForTimeout(400);
  ok((await page.locator('tr').filter({hasText:'GigabitEthernet1/0/4'}).first().innerText()).includes('Up'),'show interfaces status updates the port');
  // Supplementary data page.
  await page.locator('[data-view="evidence"]').first().click();await page.waitForTimeout(400);
  const tabs=await page.locator('[data-evidence-tab]').allInnerTexts();
  ok(['Files','Neighbors','Interface state','Network devices','Past last support date','Known vulnerabilities'].every(t=>tabs.some(x=>x.startsWith(t))),'each table has its own tab: '+tabs.join(' | '));
  ok(await page.locator('[data-evidence-tab][aria-pressed="true"]').innerText().then(t=>t.startsWith('Neighbors')),'the first table opens by default');
  ok(await page.locator('.evidence-panel').count()===1,'one table at a time');
  const nested=await page.evaluate(()=>[...document.querySelectorAll('#content *')].filter(e=>{const s=getComputedStyle(e);return /auto|scroll/.test(s.overflowY)&&e.scrollHeight>e.clientHeight+1;}).map(e=>e.className));
  ok(nested.length===0,'no scroll areas inside the page: '+nested.join(','));
  await page.setViewportSize({width:1440,height:520});await page.evaluate(()=>{const c=document.getElementById('content');c.scrollTop=c.scrollHeight;});await page.waitForTimeout(200);
  const pinned=await page.evaluate(()=>{const c=document.getElementById('content').getBoundingClientRect(),t=document.querySelector('.evidence-tabs').getBoundingClientRect(),scrolled=document.getElementById('content').scrollTop;return {scrolled,top:t.top-c.top,height:t.height};});
  ok(pinned.scrolled>0&&pinned.top>=-1&&pinned.top<4,'the section tabs stay at the top while the page scrolls: '+JSON.stringify(pinned));
  await page.locator('[data-evidence-tab="ports"]').click();await page.setViewportSize({width:1440,height:420});await page.evaluate(()=>{const c=document.getElementById('content'),p=document.querySelector('.evidence-panel');c.scrollTop=p.offsetTop+60;});await page.waitForTimeout(200);
  const head=await page.evaluate(()=>{const t=document.querySelector('.evidence-tabs'),ph=document.querySelector('.evidence-panel .panel-head'),th=document.querySelector('.evidence-panel thead');return {tabs:[t.style.position,t.style.top,t.offsetHeight],panel:[ph.style.position,parseFloat(ph.style.top),ph.offsetHeight],head:[getComputedStyle(th).position,parseFloat(th.style.top)],panelTop:ph.getBoundingClientRect().top,tabsBottom:t.getBoundingClientRect().bottom,filter:!!ph.querySelector('#evidence-query')};});
  ok(head.tabs[0]==='sticky'&&head.panel[0]==='sticky'&&head.panel[1]===head.tabs[2]&&head.head[0]==='sticky'&&head.head[1]===head.tabs[2]+head.panel[2]&&Math.abs(head.panelTop-head.tabsBottom)<2&&head.filter,'tabs, the title row with its filter and the column headings stay stacked at the top: '+JSON.stringify(head));
  await page.locator('[data-evidence-tab="neighbors"]').click();
  await page.setViewportSize({width:1440,height:900});await page.evaluate(()=>{document.getElementById('content').scrollTop=0;});
  await page.locator('[data-evidence-tab="ports"]').click();await page.locator('#evidence-query').fill('1/0/7');await page.waitForTimeout(300);
  ok(await page.locator('[data-evidence-section="ports"] tbody tr').count()===1&&(await page.locator('#evidence-query').evaluate(e=>document.activeElement===e)),'a tab filters its table and keeps focus');
  ok((await page.locator('[data-evidence-section] [data-copy-value^="Interface"]').getAttribute('data-copy-value')).split('\n')[0]==='Interface\tLink\tSpeed\tDescription reported\tDevices seen','tables can be copied with their column names');
  ok(await page.locator('[data-evidence-section] tbody td [data-copy-value]').count()>0,'table values can be copied');
  await page.locator('[data-evidence-tab="files"]').click();await page.waitForTimeout(300);
  ok(await page.locator('.evidence-file').count()===2,'both imports are listed');
  await page.locator('[data-evidence-file] [data-remove-evidence]').last().click();await page.waitForTimeout(300);ok(await page.locator('.evidence-file').count()===1,'an import can be removed');
  // A neighbor reported on the wrong local port (a monitoring export put a firewall's link on its
  // down "ha" port): the far end's description names this device and the real port, so the
  // Neighbors table shows that port and keeps the reported one for reference.
  {const r=(admin,oper,name,parent,connected)=>[admin,oper,name,'00:00:5e:00:53:7'+name.length,'Ethernet',parent,'1.0 Gbit/s',connected,''];
   await page.locator('#import-file').setInputFiles(file('example-edge.xlsx',xlsx([{name:'Devices',rows:[['DEVICES','','','','','','','','','','',''],['Status','Device Name','Type','Make & Model','MAC Address(es)','IP Address(es)','Network(s)','Connected To','Software Version','Serial Number','Firmware Version','Description'],['Up','EXAMPLE-EDGE','Switch','Example Edge 8','10.0.99.40','','','EXAMPLE-ACCESS1 through GigabitEthernet1/0/3','','','','']]},
    {name:'Interfaces',rows:[['INTERFACES','','','','','','','',''],['Admin Status','Oper Status','Interface Name','MAC Address','Type','Parent Device','Negotiated Speed','Connected To','Configuration Details'],r('Up','Down','GigabitEthernet1/0/3','EXAMPLE-ACCESS1','eth9  on EXAMPLE-EDGE'),r('Up','Up','eth9 (Uplink-to-EXAMPLE-ACCESS1-GigabitEthernet1/0/4)','EXAMPLE-EDGE','GigabitEthernet1/0/3  on EXAMPLE-ACCESS1')]}]),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'));await page.waitForTimeout(800);
   await page.locator('[data-view="evidence"]').first().click();await page.waitForTimeout(300);await page.locator('[data-evidence-tab="neighbors"]').click();await page.waitForTimeout(300);
   const rows=await page.locator('.evidence-panel tbody tr').allInnerTexts(),row=rows.find(t=>t.includes('EXAMPLE-EDGE'))||'';
   ok(/^GigabitEthernet1\/0\/4 \(reported GigabitEthernet1\/0\/3\)/.test(row),'a neighbor on a down port is moved to the port the far end describes: '+row);}
  {// Owner's site: monitoring exports also report neighbours on VLAN interfaces (routing neighbours, not cables)
   // and a switch port against both a firewall's data port and its HA heartbeat port. Neither becomes a cable.
   const r=(admin,oper,name,parent,connected)=>[admin,oper,name,'00:00:5e:00:53:7'+name.length,'Ethernet',parent,'10 Gbit/s',connected,'VLAN 10 (USERS)'];
   const dv=(name,type,model,ip)=>['Up',name,type,model,'',ip,'','','','','',''];
   await page.locator('#import-file').setInputFiles(file('example-logical.xlsx',xlsx([{name:'Devices',rows:[['DEVICES','','','','','','','','','','',''],['Status','Device Name','Type','Make & Model','MAC Address(es)','IP Address(es)','Network(s)','Connected To','Software Version','Serial Number','Firmware Version','Description'],dv('EXAMPLE-HA-FW','Firewall','Example Firewall 600','10.0.98.1'),dv('EXAMPLE-L3-CORE','Switch','Example Core 9500','10.0.98.2'),dv('EXAMPLE-L3-IDF','Switch','Example Access 48P','10.0.98.3')]},
    {name:'Interfaces',rows:[['INTERFACES','','','','','','','',''],['Admin Status','Oper Status','Interface Name','MAC Address','Type','Parent Device','Negotiated Speed','Connected To','Configuration Details'],r('Up','Up','B11','EXAMPLE-L3-CORE','ha  on EXAMPLE-HA-FW, port2  on EXAMPLE-HA-FW'),r('Up','Up','VLAN10','EXAMPLE-L3-CORE','VLAN10  on EXAMPLE-L3-IDF'),r('Up','Up','A3','EXAMPLE-L3-CORE','1/50  on EXAMPLE-L3-IDF'),r('Up','Up','1/50','EXAMPLE-L3-IDF','A3  on EXAMPLE-L3-CORE, VLAN10  on EXAMPLE-L3-CORE')]}])));await page.waitForTimeout(1200);
   await page.locator('.nav-scroll [data-view="diagram"]').first().click();await page.locator('.diagram-scroll > svg').first().waitFor({timeout:20000});
   await page.evaluate(()=>{const b=document.createElement('button');b.setAttribute('data-site-links','');document.body.appendChild(b);b.click();b.remove();});await page.waitForTimeout(800);
   const links=(await page.locator('.site-link-row').allInnerTexts()).map(t=>t.replace(/\s+/g,' ')).filter(t=>/EXAMPLE-(HA-FW|L3-)/.test(t));
   ok(links.length&&!links.some(t=>/VLAN10/.test(t)),'neighbours on VLAN interfaces are not cables: '+links.join(' | '));
   ok(links.some(t=>/B11 — EXAMPLE-HA-FW port2|EXAMPLE-HA-FW port2 — EXAMPLE-L3-CORE B11/.test(t))&&!links.some(t=>/EXAMPLE-HA-FW ha\b/.test(t)),'a port seen against a firewall\'s data and HA ports is cabled to the data port: '+links.join(' | '));
   ok(links.some(t=>/A3/.test(t)&&/1\/50/.test(t)),'the real uplink between the two switches stays: '+links.join(' | '));
   await page.keyboard.press('Escape');}
  {// Owner's site: a neighbour reported without its port (a switch's B12 "Inside-FW" against the second firewall): the
   // firewall interface whose alias the switch port's description names ("Inside" -> port2), when only one does.
   const r=(name,parent,connected)=>['Up','Up',name,'00:00:5e:00:53:8'+name.length,'Ethernet',parent,'1 Gbit/s',connected,''];
   const fw=['#config-version=FG200G-7.6.8-FW-build3600-250101:opmode=0:vdom=0:user=admin','config system global','    set hostname "EXAMPLE-FW2"','end','config system interface',
    '    edit "port2"','        set vdom "root"','        set ip 10.0.97.1 255.255.255.0','        set type physical','        set alias "Inside"','        set role lan','    next',
    '    edit "port4"','        set vdom "root"','        set ip 10.0.96.1 255.255.255.0','        set type physical','        set alias "Visitor"','        set role lan','    next','end'].join('\n');
   await page.locator('#import-file').setInputFiles([file('example-fw2.conf',fw),file('example-unknown.xlsx',xlsx([{name:'Devices',rows:[['DEVICES','','','','','','','','','','',''],['Status','Device Name','Type','Make & Model','MAC Address(es)','IP Address(es)','Network(s)','Connected To','Software Version','Serial Number','Firmware Version','Description'],['Up','EXAMPLE-FW2','Firewall','Example Firewall 200','','10.0.97.1','','','','','',''],['Up','EXAMPLE-U-CORE','Switch','Example Core 9500','','10.0.97.2','','','','','','']]},
    {name:'Interfaces',rows:[['INTERFACES','','','','','','','',''],['Admin Status','Oper Status','Interface Name','MAC Address','Type','Parent Device','Negotiated Speed','Connected To','Configuration Details'],r('B12 (Inside-FW)','EXAMPLE-U-CORE','EXAMPLE-FW2'),r('B24 (Visitor-FW)','EXAMPLE-U-CORE','EXAMPLE-FW2')]}]))]);await page.waitForTimeout(1500);
   await page.locator('.nav-scroll [data-view="diagram"]').first().click();await page.locator('.diagram-scroll > svg').first().waitFor({timeout:20000});
   await page.evaluate(()=>{const b=document.createElement('button');b.setAttribute('data-site-links','');document.body.appendChild(b);b.click();b.remove();});await page.waitForTimeout(800);
   const links=(await page.locator('.site-link-row').allInnerTexts()).map(t=>t.replace(/\s+/g,' ')).filter(t=>/EXAMPLE-FW2/.test(t));
   ok(links.some(t=>/B12/.test(t)&&/EXAMPLE-FW2 port2/.test(t)&&/alias/.test(t))&&links.some(t=>/B24/.test(t)&&/EXAMPLE-FW2 port4/.test(t)),'a neighbour reported without its port is placed by the alias its description names: '+links.join(' | '));
   await page.keyboard.press('Escape');}
  // Compare configs does not accept supplementary data.
  await page.locator('[data-view="compare"]').first().click();await page.locator('#compare-left-file').setInputFiles(file('example-site.xlsx',demoSite()));await page.waitForTimeout(500);
  ok((await page.locator('#import-error').innerText()).includes('main workspace'),'compare explains where supplementary data goes');
  ok(errors.length===0,errors.join('\n'));
  console.log(checks+' supplementary data browser checks passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
