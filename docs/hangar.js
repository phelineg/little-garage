// Painted backdrop and turntable. All coordinates are in design pixels.
export function paint(canvas){
 const {width:w,height:h}=canvas.getBoundingClientRect(),r=Math.min(devicePixelRatio,2);
 canvas.width=w*r;canvas.height=h*r;
 const c=canvas.getContext('2d'),W=w/h*900,H=900,M=W/2,sz=Math.min(1,W/1240),wide=Math.min(1.24,W/1320);
 c.scale(r*h/H,r*h/H);
 function rect(x,y,a,b,k,r=0){c.beginPath();c.roundRect(x,y,a,b,r);c.fillStyle=k;c.fill()}
 function poly(k,...p){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fillStyle=k;c.fill()}
 function oval(x,y,a,b,k){c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fillStyle=k;c.fill()}
 function line(k,l,...p){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.lineWidth=l;c.strokeStyle=k;c.stroke()}
 function grad(a,b,...stops){const g=c.createLinearGradient(0,a,0,b);stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g}
 function group(x,y,s,fn){c.save();c.translate(x,y);c.scale(s,s);fn();c.restore()}
 let seed=5;const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 rect(0,0,W,H,grad(55,345,'#2998ea','#64c7fa','#c8f2ff'));
 // Clouds
 function cloud(x,y,s){
  group(x,y,s,()=>{
    const k=grad(-65,8,'#fff','#fff','#d9f3ff');
    for(const a of [[-65,-8,47,16],[-26,-22,46,34],[13,-34,40,44],[44,-22,33,27],[80,-10,49,19],[7,0,136,12]])oval(...a,k)
  })
 }
 cloud(M-W*.19,200,.79*sz);cloud(M+W*.15,167,.47*sz);cloud(M+W*.32,244,1.15*sz);cloud(M-W*.36,257,1.42*sz);
 for(let i=0;i<17;i++)cloud(rng()*W,280+rng()*28,.16+rng()*.34);
 // Far mountains and fields
 for(let j=0;j<3;j++){
   const k=['#84c4dc','#55a8c1','#60b59e'][j],p=[-5,370];
   for(let x=-5;x<W+120;x+=40){
    const y=317+j*13-(Math.sin(x*.014+j)+1)*13-rng()*21;
    p.push(x,y)
   }poly(k,...p,W+30,370)
 }
 rect(0,338,W,57,grad(338,391,'#98d45d','#6ab760'));
 for(let i=0;i<110;i++){
   const x=rng()*W,y=342+rng()*12,a=5+rng()*22;
   poly(['#368476','#458f63','#2a8265'][i%3],x-a*.43,y,x,y-a,x+a*.43,y)
 }
 // Control tower with a glass observation room
 group(M+W*.285,359,.86*sz,()=>{
  rect(-17,-88,34,88,'#fff5d8');rect(3,-88,14,88,'#95b8c5');
  for(let i=0;i<4;i++)rect(-8,-18-i*16,9,7,'#3b758b');
  rect(-24,-84,48,9,'#dc4937');poly('#244e6a',-26,-84,-35,-113,35,-113,26,-84);
  for(let i=-2;i<=2;i++)rect(i*12-5,-109,10,19,i<1?'#93edff':'#40a1c9');
  rect(-37,-117,74,7,'#fff9e7');rect(-40,-122,80,6,'#ed4e39');rect(-17,-134,34,12,'#325e75');
  line('#25445b',3,4,-164,4,-134);oval(4,-164,4,4,'#ff553e');
  line('#25445b',2,-12,-150,-12,-134)
 });
 group(M-W*.292,365,sz,()=>{
   rect(-2,-133,5,133,'#526e7f');oval(0,-133,6,6,'#ffd13c');
   line('#6a8292',1.8,0,-130,20,-138,20,-110,0,-130);
   for(let i=0;i<6;i++){
     const x=20+14*i,y=-138+i*i*.62;
     poly(i%2?'#fffbef':'#fa5132',x,y,x+14,y+(i*2+1)*.62,x+14,y+(i*2+1)*.62+27-(i+1)*2.4,x,y+27-i*2.4)
   }
 });
 rect(0,365,W,19,'#7f9ca8');for(let x=0;x<W;x+=94)rect(x,372,45,3,'#fffbea');
 rect(0,384,W,13,'#c4d985');rect(0,397,W,20,'#9fb5bd');
 rect(0,412,W,500,grad(412,886,'#b1c8d0','#7898ad','#476987'));
 for(let x=-10;x<=10;x++)line('#607f9559',2,M+x*132,412,M+x*427,900);
 for(let y of [431,472,534,628,807])rect(0,y,W,2,'#58758b4f');
 for(const d of [1,-1]){
   c.save();if(d<0){c.translate(W,0);c.scale(-1,1)}
   const u=wide*193;
   // Ribbed hangar wall, steel door slide and overhead braces
   rect(0,0,u,452,'#678da9');
   for(let i=0;i<u;i+=24){rect(i,0,4,448,'#527692');rect(i+4,0,3,445,'#80a2b9')}
   rect(0,307,u,139,'#28577a');rect(0,304,u,11,'#ffb32e');rect(0,430,u,20,'#193d60');
   rect(u-31,0,36,444,'#254563');rect(u-28,0,13,440,'#4e7693');rect(u-15,0,5,440,'#7197ae');
   rect(u-32,328,40,119,'#1c344b');
   for(let j=0;j<4;j++)poly('#ffb932',u-31,348+j*25,u+7,328+j*25,u+7,342+j*25,u-31,362+j*25);
   rect(u-38,431,51,21,'#344e64',3);
   group(u-44,202,sz,()=>{
     rect(-104,0,91,57,'#315976',4);
     for(let j=0;j<3;j++)for(let i=0;i<2;i++)rect(-99+j*28,5+i*25,24,21,'#9fdef3',2)
   });
   poly('#294f70',u-11,203,u-10,175,u+107,62,u+140,62);
   line('#83a0b7',4,u-10,177,u+105,65);
   poly('#385b74aa',0,449,u+8,449,u+55,470,0,551);
   // Workshop tools
   if(d===1)group(u*.37,508,sz,()=>{
     oval(0,2,122,16,'#2b475e70');
     for(let x of [-55,54]){rect(x-9,-23,18,23,'#203044',4);oval(x,-9,4,4,'#899fae')}
     rect(-71,-121,143,102,'#a32f26',5);rect(-68,-118,128,95,'#f34c34',3);
     for(let i=0;i<4;i++){rect(-62,-110+i*21,114,19,'#ba3027',2);rect(-58,-107+i*21,106,5,'#ff7755',1);rect(-49,-107+i*21,88,4,'#fff4cf',2)}
     rect(-77,-129,154,12,'#233c54',3);rect(-76,-129,151,3,'#92aabf');
     rect(-49,-157,49,28,'#ffb727',4);rect(-38,-165,26,8,'#203b50',3);rect(-49,-148,49,4,'#ca6926')
   });
   else group(u*.37,495,sz,()=>{
     oval(0,0,96,12,'#2b475e70');
     for(let i=0;i<3;i++){let x=i===2?9:0,y=-36*i-30;rect(x-57,y,114,36,'#1c3143',9);oval(x,y,55,11,'#364c5c');oval(x,y,31,6,'#14283d');rect(x-57,y+16,114,3,'#0e2032')}
   });
   group(u-19,509+(d===1?10:-12),.92*sz,()=>{
     oval(7,1,39,7,'#39546e91');rect(-29,-9,58,11,'#bc4824',4);
     poly('#ff6627',-22,-9,22,-9,5,-79,-5,-79);
     for(let y of [22,49])poly('#fff9ec',-24+y*.24,-y,24-y*.24,-y,21-y*.24,-y-12,-21+y*.24,-y-12)
   });
   c.restore()
 }
 // Roof truss
 rect(0,0,W,83,grad(0,83,'#132f51','#325e83'));rect(0,75,W,14,'#1e3e5b');
 rect(0,88,W,5,'#527e9c');
 for(let i=0;i<W;i+=137)line('#183859',10,i,85,i+68,9,i+137,85);
 rect(0,0,W,15,'#152f50');
 for(let i of [-1,0,1]){const x=M+i*W*.303;rect(x-81*sz,68,162*sz,17,'#112f49',7);rect(x-74*sz,75,148*sz,7,'#ecffff',5)}
 // Rotating plinth
 const rx=Math.min(572,W*.425),ry=rx*.249,Y=524;
 oval(M,Y+31,rx+14,ry+8,'#23436050');oval(M,Y+26,rx+4,ry+2,'#192f47');
 oval(M,Y+20,rx,ry,'#42627a');oval(M,Y+11,rx,ry,'#203e59');oval(M,Y+7,rx,ry,'#fead24');
 oval(M,Y,rx,ry,grad(Y-ry,Y+ry,'#d3e2e7','#f1f7f8','#b9d1de'));
 oval(M,Y,rx-11,ry-3,'#68899f');oval(M,Y,rx-16,ry-5,grad(Y-ry,Y+ry,'#b4d2df','#e3edf2','#c6dce9'));
 for(let i=0;i<64;i++){
   const a=i*Math.PI/32,x=Math.sin(a),y=Math.cos(a);
   line(i%4?'#7195ab':'#fff',i%4?2:5,M+(rx-23)*x,Y+(ry-7)*y,M+(rx-(i%4?34:49))*x,Y+(ry-(i%4?10:13))*y)
 }
 for(let i=-2;i<=2;i++){let x=M+rx*.39*i,y=Y+ry*Math.sqrt(1-(i*.39)**2)+16;rect(x-15*sz,y,30*sz,5,'#142a3b',4);rect(x-11*sz,y+1,22*sz,3,'#95efff',3)}
}
