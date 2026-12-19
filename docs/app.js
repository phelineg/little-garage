import * as T from './engine.js';
import {collection,vehicle} from './library.js';
import {paint} from './hangar.js';
const $=id=>document.getElementById(id),pi=Math.PI,clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const paths={
 sound:'M3 9h4l5-4v14l-5-4H3z M16 9q3 3 0 6 M19 6q6 6 0 12',
 quiet:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6',
 expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 reset:'M4 10a8.3 8.3 0 1 1 1 7 M4 4v6h6',
 spin:'M14 5l4 4-4 4M18 9C-2 4-3 19 11 19q12 0 10-7',
 prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',close:'M5 5l14 14m0-14L5 19',
 grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
 rail:'M2 5h14l6 8v4H2zM3 21h18M3 11h17M8 5v6M13 5v6',
 air:'M11 3q1-2 2 0l1 6 8 5v2l-8-2-1 5 3 2-1 1-3-1-3 1-1-1 3-2-1-5-8 2v-2l8-5z',
 road:'M4 11l2-6h12l2 6M3 11h18v7H3zM5 18v2m14-2v2M6 14h1m10 0h1',
 water:'M12 18V9M2 12l10-3 10 3-3 6M5 18l-3-6M6 10V5h12v5M12 5V2M2 21l5-2 5 2 5-2 5 2'
};
function icon(k){
 return '<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(['prev','next','plus','minus','close'].includes(k)?3.7:2.2)+'" fill="'+(['grid','air'].includes(k)?'currentColor':'none')+'" d="'+paths[k]+'"/></svg>'
}
document.querySelectorAll('[data-icon]').forEach(b=>{b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon));b.title=b.getAttribute('aria-label')||''});
const canvas=$('stage'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})}
catch(e){$('status').textContent='Turn on WebGL 2 to open the garage.';throw e}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.05,110),pivot=new T.Group(),turn=new T.Group(),holder=new T.Group();
scene.add(pivot);pivot.add(turn);turn.add(holder);
const key=new T.DirectionalLight(0xffefd8,2.25),fill=new T.DirectionalLight(0xddf4ff,1.05);
key.position.set(5,11,3);fill.position.set(-5,5,-4);
scene.add(key,fill,new T.HemisphereLight(0xfffaff,0xd3e4ff,1.68));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0002;key.shadow.normalBias=.009;
Object.assign(key.shadow.camera,{left:-7,right:7,bottom:-7,top:7,near:1,far:30});key.shadow.camera.updateProjectionMatrix();
const ground=new T.Mesh(new T.CircleGeometry(4.96,100),new T.ShadowMaterial({opacity:.32,color:0x142948,depthWrite:false}));
ground.rotation.x=-pi/2;ground.receiveShadow=true;scene.add(ground);
const blur=document.createElement('canvas');blur.width=blur.height=128;
const bc=blur.getContext('2d'),g=bc.createRadialGradient(64,64,0,64,64,64);
g.addColorStop(0,'#09192fff');g.addColorStop(.63,'#0e243e96');g.addColorStop(1,'#0e243e00');bc.fillStyle=g;bc.fillRect(0,0,128,128);
const shadow=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(blur),transparent:true,opacity:.48,depthWrite:false}));
shadow.rotation.x=-pi/2;scene.add(shadow);
const bounds=root=>{
 const min=new T.Vector3(Infinity,Infinity,Infinity),max=new T.Vector3(-Infinity,-Infinity,-Infinity),v=new T.Vector3();
 root.updateMatrixWorld(true);
 root.traverseVisible(o=>{if(o.isMesh){
   const a=o.geometry.attributes.position;
   for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);min.min(v);max.max(v)}
 }});
 return {size:max.clone().sub(min),center:min.clone().add(max).multiplyScalar(.5)}
};
function prepare(obj,m){
 const wrapper=new T.Group();wrapper.add(obj);
 if(m.forward==='-Z')obj.rotation.y=-pi/2;
 if(m.id==='flight-mustang')obj.rotation.set(.184,-pi/2,0,'YXZ');
 obj.traverse(o=>{if(o.isMesh){
   o.castShadow=true;
   if(o.material.metalness>.25)o.material.metalness=.22
 }});
 return wrapper
}
function dispose(obj){
 const resources=new Set();
 obj.traverse(o=>{if(o.isMesh){resources.add(o.geometry);resources.add(o.material);for(const v of Object.values(o.material))if(v?.isTexture)resources.add(v)}});
 for(const r of resources)r.dispose()
}
let list=[],current,model,box,part=0,mode='All',zoom=1,panX=0,panY=0,yaw=0,pitch=0,spin=false,sound=true,request=0,dirty=true,width,height,scale,rotors=[];
const aircraft=m=>m.forward==='-Z'&&m.category==='Air';
function angle(){return part===-1?-.06:aircraft(current)?(current.id==='flight-mustang'?-.76:-.58):current.category==='Rail'?-.46:-.55}
function layout(){
 width=canvas.clientWidth;height=canvas.clientHeight;
 paint($('hangar'));
 renderer.setPixelRatio(Math.min(2,Math.max(1.35,devicePixelRatio),2100/Math.max(width,height)));
 renderer.setSize(width,height,false);
 if(!box)return;
 const fit=Math.min(1,width/height/1.49);
 const {x,y,z}=box.size;
 scale=Math.min(8.28*fit/Math.max(x,z),3.03/y);
 if(aircraft(current))scale*=current.id==='flight-mustang'?.98:1.04;
 ground.scale.setScalar(fit);holder.scale.setScalar(scale);pivot.position.y=y*scale/2;
 shadow.scale.set(scale*x*1.14,scale*Math.min(x*.65,z*1.35+.3),1);
 dirty=true
}
function render(){
 if(!box)return;
 pivot.rotation.x=pitch;turn.rotation.y=yaw;shadow.rotation.set(-pi/2,yaw,0,'YXZ');
 camera.aspect=width/height;
 camera.position.set(0,4.12,14);camera.lookAt(0,0,0);
 const y=.582+panY+(zoom-1)*pivot.position.y/7.7;
 camera.zoom=zoom;
 camera.setViewOffset(width,height,-panX*width,(.5-y)*height,width,height);
 camera.updateProjectionMatrix();
 const fade=clamp(1-Math.abs(pitch)*1.3,0,1);
 shadow.material.opacity=.52*fade;ground.material.opacity=.34*fade;
 renderer.render(scene,camera);dirty=false
}
function spinning(on){spin=on;$('spin').setAttribute('aria-pressed',String(on))}
function reset(){
 zoom=1;panX=panY=pitch=0;yaw=angle();spinning(false);dirty=true
}
function focusPart(){
 holder.remove(model);
 model.position.set(0,0,0);
 model.children[0].children.forEach(child=>{child.visible=part===-1||!current.units||(child.userData.unit||0)===part});
 box=bounds(model);model.position.copy(box.center).multiplyScalar(-1);holder.add(model);
 $('parts').hidden=!current.units;
 $('part').hidden=part===-1;
 $('part').innerHTML=icon('rail')+(part+1)+' / '+current.units;
 $('whole').textContent=part===-1?'First car':'Whole train';
 $('whole').setAttribute('aria-label',$('whole').textContent);
 $('part').title='Next carriage or whole train';
 layout();reset();render()
}
let clock=0;
function frame(now){
 const dt=Math.min(.05,(now-clock)/1000);clock=now;
 if(spin&&!document.querySelector('dialog[open]')){
  yaw+=dt*.64;dirty=true
 }
 if(rotors.length&&(spin||!reduced)&&!document.hidden){
   for(const [rotor,axis] of rotors)rotor.rotation[axis]+=dt*(spin?10:.67);
   dirty=true
 }
 if(dirty&&box)render();
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
let audio;
function beep(freq=520){
 if(!sound)return;
 try{
  audio??=new AudioContext();audio.resume();
  const o=audio.createOscillator(),v=audio.createGain(),now=audio.currentTime;
  o.type='sine';o.connect(v);v.connect(audio.destination);o.frequency.setValueAtTime(freq,now);
  o.frequency.exponentialRampToValueAtTime(freq*1.45,now+.115);v.gain.setValueAtTime(.055,now);v.gain.exponentialRampToValueAtTime(.001,now+.16);
  o.start();o.stop(now+.18)
 }catch{}
}
async function select(m,scroll=true){
 const token=++request;
 const timeout=setTimeout(()=>{if(request===token){$('status').textContent='Opening…';$('status').hidden=false}},350);
 try{
  const fresh=prepare(await vehicle(m),m);
  if(token!==request){dispose(fresh);return}
  if(model){holder.remove(model);dispose(model)}
  model=fresh;current=m;part=m.id==='rail-wagon'?1:0;
  rotors=[[m.propeller,'z'],['MainRotor','y'],['TailRotor','x']].filter(([k])=>k&&model.getObjectByName(k)).map(([k,a])=>[model.getObjectByName(k),a]);
  focusPart();$('status').hidden=true;$('title').textContent=m.name;
  for(const el of document.querySelectorAll('.card'))el.classList.toggle('selected',el.dataset.id===m.id);
  if(scroll){
    const c=$('strip').querySelector('.selected');
    if(c)c.scrollIntoView({block:'nearest',inline:'center',behavior:reduced?'instant':'smooth'})
  }
 }catch(e){console.error(e);if(token===request){$('status').textContent='Could not open '+m.name+'. Try again.';$('status').hidden=false}}
 finally{clearTimeout(timeout)}
}
function visible(){return list.filter(m=>mode==='All'||mode===m.category)}
function step(d){const a=visible();if(!a.length)return;select(a[(a.indexOf(current)+d+a.length)%a.length]);beep(d>0?600:430)}
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
$('whole').onclick=()=>{part=part===-1?0:-1;focusPart();beep()};
$('part').onclick=()=>{part=(part+1)%current.units;focusPart();beep()};
$('reset').onclick=()=>{if(current)reset();beep()};
$('spin').onclick=()=>{spinning(!spin);beep()};
$('sound').onclick=()=>{sound=!sound;$('sound').innerHTML=icon(sound?'sound':'quiet');$('sound').setAttribute('aria-pressed',String(sound));beep()};
if(!document.documentElement.requestFullscreen&&!document.documentElement.webkitRequestFullscreen)$('full').hidden=true;
$('full').onclick=async()=>{
 try{
 if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
 else{const root=document.documentElement;await (root.requestFullscreen||root.webkitRequestFullscreen).call(root)}
 }catch{$('full').hidden=true}
};
function zoomBy(f,x=.5,y=.42){
 const next=clamp(zoom*f,.52,6),ratio=next/zoom;
 panX=clamp((panX+.5-x)*ratio+x-.5,-next*.5,next*.5);
 const cy=.582-(pivot.position.y||0)/7.7;
 panY=clamp((panY+cy-y)*ratio+y-cy,-next*.44,next*.44);
 zoom=next;dirty=true
}
$('plus').onclick=()=>{zoomBy(1.3);beep(630)};$('minus').onclick=()=>{zoomBy(1/1.3);beep(380)};
const fingers=new Map();
let lastTap=-500,start=null;
function touch(){
 const [a,b=a]=[...fingers.values()];
 return [(a.clientX+b.clientX)*.5,(a.clientY+b.clientY)*.5,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)]
}
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e);spinning(false);
 start=fingers.size===1?e:null
};
canvas.onpointermove=e=>{
 if(!fingers.has(e.pointerId))return;
 const [x,y,d]=touch();fingers.set(e.pointerId,e);const [u,v,l]=touch();
 if(fingers.size>1||e.buttons===2||e.shiftKey){
  if(d>8&&l>8)zoomBy(l/d,x/width,y/height);
  panX=clamp(panX+(u-x)/width,-zoom*.5,zoom*.5);panY=clamp(panY+(v-y)/height,-zoom*.44,zoom*.44)
 }else{yaw+=(u-x)*.009;pitch=clamp(pitch+(v-y)*.008,-1.55,1.55)}
 dirty=true
};
canvas.onpointerup=e=>{
 if(start&&current&&Math.hypot(start.clientX-e.clientX,start.clientY-e.clientY)<8){
  if(e.timeStamp-lastTap<320)reset();lastTap=e.timeStamp
 }
 fingers.delete(e.pointerId);start=null
};
canvas.onlostpointercapture=canvas.onpointercancel=e=>fingers.delete(e.pointerId);
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onwheel=e=>{e.preventDefault();zoomBy(Math.exp(clamp(-e.deltaY*.002,-.5,.5)),e.clientX/width,e.clientY/height)};
canvas.addEventListener('webglcontextrestored',()=>dirty=true);
window.addEventListener('resize',layout);
window.addEventListener('keydown',e=>{
 if(!current||document.querySelector('dialog[open]'))return;
 if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1);
 if(['+','='].includes(e.key))zoomBy(1.2);if(e.key==='-')zoomBy(1/1.2);
 if(e.key==='0'||e.key==='Escape')reset()
});
$('name').onclick=()=>{
 if(!current)return;
 const m=current;$('detailName').textContent=m.name;
 $('facts').replaceChildren();
 for(const [k,v] of [['Game',m.source],['Type',m.category],['About',m.detail],['Model',m.model],['Route',m.route],['Top game speed',m.speed?m.speed+' km/h':null],['Train',m.units?m.units+' cars · tap the train button to explore':null]]){
  if(!v)continue;
  const row=document.createElement('div'),label=document.createElement('span');label.textContent=k;row.append(label,document.createTextNode(v));$('facts').append(row)
 }
 $('info').showModal();beep()
};
document.querySelectorAll('dialog').forEach(d=>{
 d.querySelector('[data-close]').onclick=()=>d.close();
 d.onclick=e=>{if(e.target===d&&!(e.clientX>=d.offsetLeft&&e.clientX<=d.offsetLeft+d.offsetWidth&&e.clientY>=d.offsetTop&&e.clientY<=d.offsetTop+d.offsetHeight))d.close()}
});
// Reuse a single small renderer for any vehicles without prebuilt portraits.
let tiny;
async function portrait(m){
 tiny??=new T.WebGLRenderer({alpha:true,antialias:true});
 tiny.setSize(360,216,false);
 const obj=prepare(await vehicle(m),m),stage=new T.Scene(),cam=new T.PerspectiveCamera(25,5/3,.1,80);
 if(m.units)obj.children[0].children.forEach(o=>o.visible=(o.userData.unit||0)===(m.id==="rail-wagon"?1:0));
 const b=bounds(obj);obj.position.copy(b.center).multiplyScalar(-1);
 const wrap=new T.Group();wrap.add(obj);wrap.rotation.y=aircraft(m)?-.55:-.39;
 const a=key.clone();a.castShadow=false;stage.add(wrap,a,fill.clone(),new T.HemisphereLight(0xffffff,0xe1ecff,1.96));
 const {x,y,z}=b.size;
 wrap.scale.setScalar(Math.min(9.7/Math.max(x,z),5.25/y));
 cam.position.set(0,3.4,15);cam.lookAt(0,0,0);tiny.render(stage,cam);
 const url=tiny.domElement.toDataURL('image/webp',.94);dispose(obj);return url
}
const images=new Map(),pending=new Set();
let drawing=false;
async function portraits(){
 if(drawing)return;drawing=true;
 while(pending.size){
  const m=pending.values().next().value;pending.delete(m);
  try{
   const url=await portrait(m);images.set(m.id,url);
   for(const img of document.querySelectorAll('.card img'))if(img.parentNode.dataset.id===m.id)img.src=url
  }catch(e){console.warn(e)}
  await new Promise(r=>setTimeout(r,40))
 }
 drawing=false
}
function card(m,large){
 const b=document.createElement('button'),img=new Image();
 b.className='card'+(m===current?' selected':'');b.dataset.id=m.id;b.title=m.name;b.setAttribute('aria-label',m.name);
 b.style.setProperty('--tint',['#ffbd77','#87d9bc','#9fd2ff','#b2b1f5','#ffe087','#7bceec'][list.indexOf(m)%6]);
 img.alt='';b.append(img);
 if(images.has(m.id))img.src=images.get(m.id);else{pending.add(m);portraits()}
 if(large){const label=document.createElement('span');label.textContent=m.name;b.append(label)}
 b.onclick=()=>{if(large){$('library').close();mode=filter;strip()}select(m,true);beep()};
 return b
}
let filter='All';
function strip(){$('strip').replaceChildren(...visible().map(m=>card(m,false)))}
function gallery(){
 const nav=document.querySelector('nav'),section=document.querySelector('section');
 nav.replaceChildren();
 for(const cat of new Set(['All',...list.map(m=>m.category)])){
   const k=cat.toLowerCase(),b=document.createElement('button');
   if(paths[k])b.innerHTML=icon(k);b.append(document.createTextNode(cat));
   b.classList.toggle('active',cat===filter);b.onclick=()=>{filter=cat;gallery();beep()};nav.append(b)
 }
 const entries=list.filter(m=>filter==='All'||m.category===filter);
 $('count').textContent=entries.length;
 section.replaceChildren(...entries.map(m=>card(m,true)));section.scrollTop=0
}
$('all').onclick=()=>{filter=mode;gallery();$('library').showModal();beep()};
async function load(){
 const updated=await collection();
 if(JSON.stringify(updated)===JSON.stringify(list))return;
 list=updated;mode='All';images.clear();pending.clear();
 if(typeof stills!=='undefined')for(const m of list)if(stills[m.rev])images.set(m.id,stills[m.rev]);
 await select(list.find(m=>m.id===current?.id)||list[0],false);strip();
 if($('library').open){filter='All';gallery()}
}
layout();
load().catch(e=>{console.error(e);$('status').textContent='Unable to open the collection. Please reload.'});
if(typeof inlineCatalog==='undefined'){
 if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./worker.js').catch(console.warn);
 if(location.protocol==='http:')setInterval(()=>{if(!document.hidden)load().catch(()=>{})},20000)
}


