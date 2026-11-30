// Site map features in the style of network monitoring maps (owner request: like Auvik's map): device icons,
// link kinds with their own line styles and a map view, a card with each cable's ports and VLANs while pointing
// at a link, count badges for attached devices, legend filters, device panel tabs, export and full screen.
// Fictional data only (documentation addresses).
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{xlsx}=require('./xlsx-writer.cjs');
let playwright;try{playwright=require('playwright');}catch{playwright=require(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/playwright');}
let checks=0;function ok(v,m){checks++;assert.ok(v,m);}
const dev=(name,type,model,ip,status='Up')=>[status,name,type,model,'',ip,'VLAN 1 (DEFAULT_VLAN), VLAN 10 (CAMERAS)','0','16.11.0001','SG00EXAMPLE','','Fictional '+type.toLowerCase()];
const devices=[['DEVICES','','','','','','','','','','',''],['Status','Device Name','Type','Make & Model','MAC Address(es)','IP Address(es)','Network(s)','Connected To','Software Version','Serial Number','Firmware Version','Description'],
 dev('LAB-FW','Firewall','Example Firewall 100','192.0.2.1'),dev('LAB-CORE-01','Switch','Example Switch 24','192.0.2.2'),dev('LAB-AP-01','Access Point','Example AP 5','192.0.2.20'),dev('LAB-MESH-02','Access Point','Example AP 5','192.0.2.21'),
 dev('LAB-PRN-01','Printer','Example LaserJet','192.0.2.30'),dev('LAB-CAM-01','Camera','Example Cam','192.0.2.31'),dev('LAB-CAM-02','Camera','Example Cam','192.0.2.32')];
const row=(name,parent,connected,type='Ethernet')=>['Up','Up',name,'',type,parent,'1.0 Gbit/s',connected,''];
const interfaces=[['INTERFACES','','','','','','','',''],['Admin Status','Oper Status','Interface Name','MAC Address','Type','Parent Device','Negotiated Speed','Connected To','Configuration Details'],
 row('port1','LAB-FW','1  on LAB-CORE-01'),row('1','LAB-CORE-01','port1  on LAB-FW'),row('10','LAB-CORE-01','Wired Interface  on LAB-AP-01'),row('11','LAB-CORE-01','Wired Interface  on LAB-PRN-01'),
 row('12','LAB-CORE-01','Wired Interface  on LAB-CAM-01'),row('13','LAB-CORE-01','Wired Interface  on LAB-CAM-02'),row('WiFi Interface','LAB-AP-01','WiFi Interface  on LAB-MESH-02','IEEE 802.11')];
// The core's configuration tags VLAN 10 on its uplinks; LAB-EDGE-02 is only in the configurations, joined by
// the port descriptions (an inferred link).
const core=['; J9729A Configuration Editor; Created on release #WB.16.10.0009','hostname "LAB-CORE-01"','interface 1','   name "LAB-FW port1"','   exit','interface 24','   name "LAB-EDGE-02 24"','   exit','vlan 1','   name "DEFAULT_VLAN"','   untagged 1-11,14-24','   ip address 192.0.2.2 255.255.255.0','   exit','vlan 10','   name "CAMERAS"','   untagged 12-13','   tagged 1,24','   exit',''].join('\n');
const edge=['; J9729A Configuration Editor; Created on release #WB.16.10.0009','hostname "LAB-EDGE-02"','interface 24','   name "LAB-CORE-01 24"','   exit','vlan 1','   name "DEFAULT_VLAN"','   untagged 1-24','   ip address 192.0.2.3 255.255.255.0','   exit','vlan 10','   name "CAMERAS"','   tagged 24','   exit',''].join('\n');
const book=xlsx([{name:'Devices',rows:devices},{name:'Interfaces',rows:interfaces}]);
(async()=>{
 const browser=await playwright.chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CI_CHROME_PATH?{executablePath:process.env.CI_CHROME_PATH}:{})});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('file://'+path.resolve('webview/index.html'));
  await page.locator('#import-file').setInputFiles([{name:'lab-core-01.txt',mimeType:'text/plain',buffer:Buffer.from(core)},{name:'lab-edge-02.txt',mimeType:'text/plain',buffer:Buffer.from(edge)},{name:'lab-site.xlsx',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:book}]);
  await page.locator('.nav-scroll [data-view="sitemap"]').first().click();await page.locator('.site-map').waitFor({timeout:15000});
  const kindOf=async key=>page.locator('.site-node[data-sitemap-node="'+key+'"]').getAttribute('class');
  // Icons by kind and attached-device badges.
  ok(await page.locator('.site-node').count()===3&&await page.locator('.site-node .node-icon .icon-lines').count()===3,'every device has an icon');
  ok(/kind-firewall/.test(await kindOf('labfw'))&&/kind-switch/.test(await kindOf('labcore01')),'icons follow the device kind');
  const badges=await page.locator('.site-node[data-sitemap-node="labcore01"] .node-cluster').evaluateAll(c=>c.map(x=>x.getAttribute('data-cluster')+':'+x.querySelector('text').textContent).join(' '));
  ok(badges==='ap:1 camera:2 printer:1','attached devices are grouped by kind with counts: '+badges);
  // Link kinds: discovered cables solid, inferred links dashed, wireless dotted; all in the legend.
  ok(await page.locator('.site-edge.kind-wired[data-sitemap-edge="edge:labcore01~labfw"]').count()===1,'the imported cable is a discovered (wired) link');
  ok(await page.locator('.site-edge.kind-inferred[data-sitemap-edge="edge:labcore01~labedge02"]').count()===1,'the link only the configurations imply is inferred');
  const dash=await page.locator('.site-edge.kind-inferred path.edge-line').evaluate(p=>getComputedStyle(p).strokeDasharray);ok(dash&&dash!=='none','inferred links are dashed: '+dash);
  const legend=await page.locator('[data-sitemap-hide-kind]').evaluateAll(b=>b.map(x=>x.getAttribute('data-sitemap-hide-kind')).join(' '));ok(legend==='wired wireless inferred','the legend lists each kind of link in the data: '+legend);
  await page.locator('#sitemap-access').check();
  ok(await page.locator('.site-edge.kind-wireless[data-sitemap-edge="edge:labap01~labmesh02"]').count()===1,'a link on Wi-Fi ports is wireless');
  ok((await page.locator('.site-edge.kind-wireless path.edge-line').evaluate(p=>getComputedStyle(p).strokeDasharray))!=='none','wireless links are dotted');
  await page.locator('#sitemap-access').uncheck();
  // Pointing at a link shows its cables with the ports and VLANs on each end.
  await page.locator('[data-sitemap-edge="edge:labcore01~labfw"] path.edge-hit').hover({force:true});await page.locator('.site-hover-card:not([hidden])').waitFor({timeout:3000});
  const card=await page.locator('.site-hover-card').innerText();
  ok(/1 connection/.test(card)&&/port1/.test(card)&&/LAB-FW/.test(card)&&/LAB-CORE-01/.test(card),'the link card names both ends: '+card);
  ok(/native VLAN 1 · tagged 10/.test(card)&&/link up/.test(card),'the link card shows the VLANs of the configured end and the link state: '+card);
  const inCard=await page.evaluate(()=>{const c=document.querySelector('.site-hover-card').getBoundingClientRect(),v=document.querySelector('.site-map-viewport').getBoundingClientRect();return c.left>=v.left&&c.right<=v.right+1&&c.top>=v.top;});ok(inCard,'the card stays inside the map');
  await page.mouse.move(5,5);await page.waitForTimeout(100);ok(await page.locator('.site-hover-card[hidden]').count()===1,'the card hides when the pointer leaves the link');
  // Map view and legend filters.
  await page.locator('#sitemap-view').selectOption('physical');await page.waitForTimeout(200);
  ok(await page.locator('.site-edge.kind-inferred').count()===0&&await page.locator('[data-sitemap-hide-kind="inferred"]').isDisabled(),'Physical view leaves out inferred links');
  await page.locator('#sitemap-view').selectOption('hybrid');await page.waitForTimeout(200);ok(await page.locator('.site-edge.kind-inferred').count()===1,'Hybrid view shows them again');
  await page.locator('[data-sitemap-hide-kind="wired"]').click();ok(await page.locator('.site-edge.kind-wired').count()===0&&(await page.locator('[data-sitemap-hide-kind="wired"]').getAttribute('aria-pressed'))==='false','a legend entry hides its links');
  await page.locator('[data-sitemap-hide-kind="wired"]').click();ok(await page.locator('.site-edge.kind-wired').count()===1,'and shows them again');
  await page.locator('[data-sitemap-hide-role="firewall"]').click();ok(await page.locator('.site-node[data-sitemap-node="labfw"]').count()===0,'a device legend entry hides those devices');
  await page.locator('[data-sitemap-hide-role="firewall"]').click();ok(await page.locator('.site-node[data-sitemap-node="labfw"]').count()===1,'and shows them again');
  // Device panel: overview facts, VLANs and ports.
  await page.locator('.site-node[data-sitemap-node="labcore01"]').click();await page.locator('.site-map-detail').waitFor();
  const over=await page.locator('.site-map-detail').innerText();ok(/Status\s+Up/.test(over)&&/Serial number/.test(over)&&/Firmware|Software/.test(over)&&/1 access point, 2 cameras, 1 printer/.test(over),'the overview lists status, identity and the attached devices by kind: '+over.slice(0,400));
  await page.locator('[data-sitemap-tab="vlans"]').click();const vl=await page.locator('.site-map-detail').innerText();ok(/VLAN 10/.test(vl)&&/CAMERAS/.test(vl)&&/VLAN 1\b/.test(vl),'the VLANs tab lists the configuration VLANs: '+vl.slice(0,300));
  await page.locator('[data-sitemap-tab="ports"]').click();const pr=await page.locator('.site-map-detail').innerText();ok(/12[\s\S]*LAB-CAM-01/.test(pr)&&/VLAN 10/.test(pr),'the Ports tab lists each port with its far end and VLANs');
  ok(await page.locator('.site-map-detail .site-port-state.up').count()>=1,'imported link state is shown per port');
  await page.locator('[data-sitemap-tab="overview"]').click();
  // Export: a stand-alone SVG with the drawn styles, and a PNG.
  const [svgDl]=await Promise.all([page.waitForEvent('download'),(async()=>{await page.locator('.site-map-export summary').click();await page.locator('[data-sitemap-export="svg"]').click();})()]);
  const svg=fs.readFileSync(await svgDl.path(),'utf8');ok(/\.svg$/.test(svgDl.suggestedFilename())&&/^<\?xml/.test(svg)&&/<svg[^>]+xmlns="http:\/\/www\.w3\.org\/2000\/svg"/.test(svg),'the SVG download is a stand-alone picture: '+svgDl.suggestedFilename());
  ok(/LAB-CORE-01/.test(svg)&&!/class="/.test(svg)&&/stroke-dasharray/.test(svg)&&!/edge-hit/.test(svg),'it carries the drawn styles (no app classes or hit areas)');
  const [pngDl]=await Promise.all([page.waitForEvent('download'),(async()=>{await page.locator('.site-map-export summary').click();await page.locator('[data-sitemap-export="png"]').click();})()]);
  const png=fs.readFileSync(await pngDl.path());ok(png.length>2000&&png.slice(1,4).toString()==='PNG','the PNG download is a picture: '+png.length+' bytes');
  // Full screen fills the window; Escape leaves it.
  const h0=await page.locator('.site-map-scroll').evaluate(b=>b.getBoundingClientRect().height);
  await page.locator('[data-sitemap-full]').click();const full=await page.evaluate(()=>{const p=document.querySelector('.site-map-page.full'),b=document.querySelector('.site-map-scroll').getBoundingClientRect();return {on:!!p,h:b.height,bottom:b.bottom};});
  ok(full.on&&full.h>h0&&full.bottom<=900,'full screen gives the map the window: '+h0+' -> '+full.h);
  await page.keyboard.press('Escape');ok(await page.locator('.site-map-page.full').count()===0,'Escape leaves full screen');
  ok(!errors.length,'no page errors: '+errors.join('; '));
  if(process.env.SHOT){await page.locator('[data-sitemap-edge="edge:labcore01~labfw"] path.edge-hit').hover({force:true});await page.waitForTimeout(150);await page.screenshot({path:process.env.SHOT});}
  console.log(checks+' site map feature checks passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
