'use strict';
const $=id=>document.getElementById(id),scene=$('scene');
const W=720,H=790,tau=Math.PI*2,{sin,cos,pow,abs,sqrt}=Math;
const c=scene.getContext('2d',{alpha:false});
let width,height,ratio;
function resize(){
 const unit=Math.min(innerWidth/720,innerHeight/790);
 ratio=Math.min(1.66,unit*Math.min(3,devicePixelRatio));
 width=innerWidth/unit;height=innerHeight/unit;
 scene.width=Math.round(width*ratio);scene.height=Math.round(height*ratio);
 c.setTransform(ratio,0,0,ratio,scene.width/2,scene.height/2);
}
resize();addEventListener('resize',resize);
const atlas=[];
const clamp=x=>Math.max(0,Math.min(1,x));
function smooth(a,b,x){x=clamp((x-a)/(b-a));return x*x*(3-2*x)}
function layer(w,h){let cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv.getContext('2d')}
// Preserve the original garden layout and butterfly paths. The new 3D meshes use their own random sequence.
let seed=726744036;
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const fetchImage=path=>new Promise((ok,fail)=>{let img=new Image;img.onload=()=>ok(img);img.onerror=fail;img.src=path});
const flowers=[],wings=[],spark=layer(64,64);
let glow=spark.createRadialGradient(32,32,0,32,32,32);
['#fff','#ffdfb9ba','#ffac711f','#ff768800'].forEach((v,i)=>glow.addColorStop([0,.08,.33,1][i],v));
spark.fillStyle=glow;spark.fillRect(0,0,64,64);
let art,mosaic,glints=[],points=[];
function compose(photo,original){
 const img=layer(W*2,H*2);
 img.scale(2,2);
 if(original)img.drawImage(photo,-147,-16,977,1221);
 else{
  const s=Math.max(650/photo.width,760/photo.height);
  img.drawImage(photo,360-photo.width*s/2,388-photo.height*s/2,photo.width*s,photo.height*s);
  let oval=img.createRadialGradient(360,390,0,360,390,370);
  oval.addColorStop(0.72,'white');oval.addColorStop(1,'transparent');
  img.globalCompositeOperation='destination-in';img.save();img.scale(1,1.12);img.fillStyle=oval;img.fillRect(0,0,W,H);img.restore();
 }
 const fade=img.createLinearGradient(0,0,0,H);
 fade.addColorStop(.79,'#fff');fade.addColorStop(.94,'#0000');
 img.globalCompositeOperation='destination-in';img.fillStyle=fade;img.fillRect(0,0,W,H);
 const pixels=img.getImageData(0,0,W*2,H*2).data;
 const accents=[]; const out=layer(W*2,H*2);out.scale(2,2);
 out.drawImage(img.canvas,0,0,W,H);
 points=[];glints=[];
 const field=layer(W*2,H*2);field.scale(2,2);
 // A dense layer of tiny flowers follows the shading of the original face.
 for(let y=16;y<760;y+=2.7){
  for(let x=0;x<W;x+=2.7){
   const u=x+rnd()*2.7,v=y+rnd()*2.7;
   const i=4*((v*2|0)*1440+(u*2|0)),a=pixels[i+3]/255;
   if(a<rnd()||!a)continue;
   let r=pixels[i],g=pixels[i+1],b=pixels[i+2],lum=(r*2+g*3+b)/6;
   let face=smooth(1.12,.78,Math.hypot((u-375)/148,(v-257)/175));
   if(!original)face=smooth(1.08,.58,Math.hypot((u-360)/250,(v-323)/270));
   let depth=sin(u*.043+sin(v*.06))+cos(v*.036-u*.02)+sin(u*.012+v*.012)+rnd()*2-1;
   let slot=depth<-.9?3:depth<-.35?2:depth<.95?0:depth<1.65?4:1;
   if(lum>105&&r>1.25*b)slot=rnd()<.6?4:6;
   if(lum>180&&rnd()>.64)slot=5;
   if(y>550&&rnd()>.62)slot=[2,7,0,6,9][rnd()*5|0];
   
   const garment=original&&v>495+110*(1-Math.min(1,abs(u-370)/180));
   const hair=original&&lum<105&&face<.18;
   const floral=garment||hair;
   if(floral){
      if(garment)slot=depth<-.94?9:depth<-.4?3:depth<.16?7:depth<1.45?0:depth<1.8?1:4;
      if(hair)slot=depth<-.25?3:depth<.32?9:depth<1.32?0:depth<1.95?2:1;
      if(rnd()<.18)slot=[0,3,2,1,5][rnd()*5|0];
      if(garment){r*=.54;g*=.25;b*=.47}
      else{r*=.84;g*=.6;b*=1.5}
   }
   let size=(4.8+rnd()*5.9)*(1-.5*face);
   if(floral&&rnd()<.109)accents.push({u,v,s:6+pow(rnd(),2.3)*13,slot,hair});
   
   let mult=.65+rnd()*.66;
   field.globalAlpha=floral?.96:.8;
   field.fillStyle='rgb('+Math.min(255,r*mult|0)+','+Math.min(255,g*mult|0)+','+Math.min(255,b*mult|0)+')';
   field.beginPath();field.arc(u,v,size*.42,0,tau);field.fill();
   field.globalAlpha=floral? (.61+.36*rnd())*(hair?.66:1):(.26+.5*rnd())*(1-.83*face)*(.52+.48*smooth(8,68,lum));
   field.drawImage(flowers[slot],u-size/2,v-size/2,size,size);
   if(rnd()<.11)points.push({x:u,y:v,slot,face,size});
   if(rnd()<.005&&face<.2)glints.push({x:u,y:v,z:7+rnd()*28,p:rnd()*tau});
  }
 }
 
 for(const {u,v,s,slot,hair} of accents){
   field.globalAlpha=hair?.69:.86;
   field.drawImage(flowers[slot],u-s/2,v-s/2,s,s);
 }
 out.globalAlpha=.96;out.drawImage(field.canvas,0,0,W,H);
 // Preserve full resolution around her eyes, bindi, smile and jewellery.
 const detail=layer(W*2,H*2);detail.scale(2,2);detail.drawImage(img.canvas,0,0,W,H);
 let mask=detail.createRadialGradient(370,265,62,370,265,240);
 mask.addColorStop(0,'#ffffffcc');mask.addColorStop(.53,'#ffffff9c');mask.addColorStop(1,'#ffffff02');
 
 const facialMask=layer(W*2,H*2);
 facialMask.scale(2,2);facialMask.fillStyle=mask;facialMask.fillRect(0,0,W,H);
 if(original){
  const necklace=facialMask.createRadialGradient(372,493,52,372,493,165);
  necklace.addColorStop(0,'#ffffffa2');necklace.addColorStop(.63,'#ffffff75');necklace.addColorStop(1,'#ffffff00');
  facialMask.fillStyle=necklace;facialMask.fillRect(0,0,W,H);
 }
 detail.globalCompositeOperation='destination-in';detail.drawImage(facialMask.canvas,0,0,W,H);
 out.globalAlpha=1;out.drawImage(detail.canvas,0,0,W,H);

 art=out.canvas;
 // An intermediate, fully floral face settles before the fine details come into focus.
 const bloom=layer(W*2,H*2);bloom.scale(2,2);
 for(let y=8;y<740;y+=3.4)for(let x=0;x<720;x+=3.4){
    const u=x+3.25*rnd(),v=y+3.25*rnd(),i=4*((v*2|0)*1440+(u*2|0));
    if(!pixels[i+3]||pixels[i+3]/255<rnd())continue;
    const r=pixels[i],g=pixels[i+1],b=pixels[i+2], l=(r+g*2+b)*.25;
    const skin=l>80&&r>b*1.25&&g>60;
    const slot=skin?(g<110?0:l>198?5:rnd()<.51?4:6):l<68?(rnd()<.55?3:0):b>g?(rnd()<.6?2:9):0;
    const z=skin?3.7+2.5*rnd():5+4*rnd();
    bloom.globalAlpha=skin?.68:.58;
    bloom.fillStyle='#140326';bloom.beginPath();bloom.arc(u,v,z*.54,0,tau);bloom.fill();
    bloom.globalAlpha=(.5+.5*rnd())*(.2+.8*smooth(16,150,l));
    bloom.drawImage(flowers[slot],u-z/2,v-z/2,z,z);
 }
 mosaic=bloom.canvas;
}
paintBotany();decorate();
const mix=(a,b,t)=>a+(b-a)*t;
const petal=(id,s)=>atlas[id][s*ratio>155?0:s*ratio>52?1:s*ratio>17?2:3];
function light(color){
 const g=layer(96,96),r=g.createRadialGradient(48,48,0,48,48,48);
 for(let [s,a] of [[0,'df'],[.32,'80'],[.6,'37'],[1,'00']])r.addColorStop(s,color+a);
 g.fillStyle=r;g.fillRect(0,0,96,96);return g.canvas;
}
const coronas=['#ff1654','#ffab37','#d44eff','#467aff','#ff882d','#fff1c1','#ff9091','#ff5bce','#fff4ed','#883cff'].map(light);
const wingLights=[0,1,3,8,3,2],outline=lightPath(),starlight=makeStar();
function butterfly(x,y,s,angle,phase,kind,opacity){
 const wing=wings[kind][s*ratio<108?1:0];
 c.save();c.translate(x,y);c.rotate(angle);c.scale(s/200,s/200);
 c.globalCompositeOperation='lighter';
 c.globalAlpha=opacity*(.43+.16*cos(phase)**2);c.drawImage(coronas[wingLights[kind]],-181,-181,362,362);
 c.globalCompositeOperation='source-over';c.globalAlpha=opacity;
 for(let sign of [-1,1]){
   c.save();c.scale(sign,1);
   let flap=sin(phase+sign*.1),open=.13+.87*cos(1.34*flap);
   c.transform(open,-.32*flap,.03*flap,.89,0,0);
   c.drawImage(wing,0,-80,100,150);c.restore();
 }
 c.strokeStyle='#ffedaf';c.lineWidth=1.7;
 c.beginPath();c.moveTo(-12,-39);c.quadraticCurveTo(0,-34,0,-8);c.quadraticCurveTo(0,-34,12,-39);c.stroke();
 
 c.fillStyle='#452139';c.beginPath();c.ellipse(0,4,3.6,24,0,0,tau);c.fill();c.stroke();
 c.fillStyle='#ffe6a6';c.beginPath();c.arc(0,-17,3.9,0,tau);c.fill();
 c.restore();
}
const stars=many(1350,()=>({x:rnd(),y:rnd(),r:.56+rnd()*1.34,p:tau*rnd()}));
const dust=many(600,()=>({x:rnd(),y:rnd(),z:1+rnd()*3,p:tau*rnd()}));
const meadow=[],rim=[];
function flower(x,z,kind,size,zone,y){
 let f={x,z,y,kind,size,zone,p:rnd()*tau,q:rnd()*tau,spin:rnd()*tau,speed:1+rnd(),delay:rnd(),r:sqrt(rnd()),index:meadow.length};
 meadow.push(f);return f;
}
function heart(a){return [5*sin(a)**3,-(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))*.313-.74]}
for(let i=0;i<192;i++)rim.push(heart(i*tau/192));
function inside(x,z){
 let val=false;
 for(let i=0,j=rim.length-1;i<rim.length;j=i++){
   const [a,b]=rim[i],[d,e]=rim[j];
   if((b>z)!=(e>z)&&x<a+(d-a)*(z-b)/(e-b))val=!val;
 }
 return val;
}
for(let i=0;i<520;i++){
 const [x,z]=heart(tau*(i+rnd())/520),a=rnd()*tau,r=rnd()*.165;
 flower(x+r*sin(a),z+r*cos(a),i%3?5:8,.22+.24*rnd(),1,.52+rnd()*.14);
}
for(let i=0;i<1300;){
 let x=rnd()*10-5,z=rnd()*9.7-4.8;
 if(!inside(x,z))continue;
 const id=[0,0,1,1,2,3,3,4,5,6,7,8,9][rnd()*13|0];
 flower(x,z,id,.205+rnd()*.253,0,.25+.28*rnd());i++;
}
for(let i=0;i<2450;){
 let x=rnd()*34-17,z=rnd()*34-17;
 if(abs(x)<5.2&&abs(z)<5.2&&inside(x,z))continue;
 flower(x,z,rnd()*10|0,.22+.3*rnd(),-1,.24+.27*rnd());i++;
}
const flock=many(105,i=>({x:rnd()*11-5.5,z:rnd()*11-5.5,y:.89+rnd()*1.64,kind:i%6,s:.28+.26*rnd(),p:rnd()*tau,q:rnd()*tau,rate:.55+rnd()*.44}));
// A perspective camera follows the same flower bed from the overhead heart to ground level.
// Keyframes: seconds, distance, pitch, azimuth, focus X, focus Z, focus elevation.
const path=[
 [0,13.94,1.558,0,0,0,.42],[.77,13.07,1.53,.045,0,0,.42],
 [1.9,4.7,1.14,1.23,-1.1,-.55,.43],[2.9,2.42,.56,2.47,-3.57,-1.03,.5],
 [3.73,1.44,.213,3.46,-4.98,-1.92,.81],[4.27,1.67,.17,3.99,-4.45,-1.73,.82],
 [5.45,1.6,.115,5.07,-1.25,-.53,.8],[6.56,2.72,.04,6.07,.03,0,.81],
 [7.42,5.9,-.019,6.36,0,0,1.36],[8.65,9.6,0,6.7,0,0,2.85]
];
function lens(t){
 let i=0;
 while(i<path.length-2&&t>path[i+1][0])i++;
 const a=path[Math.max(i-1,0)],b=path[i],d=path[i+1],e=path[Math.min(path.length-1,i+2)],step=d[0]-b[0],u=clamp((t-b[0])/step);
 const u2=u*u,u3=u2*u;
 return b.map((v,k)=>{
  let m=(d[k]-a[k])/(d[0]-a[0])*step,n=(e[k]-b[k])/(e[0]-b[0])*step;
  if((d[k]-v)*(v-a[k])<=0)m=0;
  if((e[k]-d[k])*(d[k]-v)<=0)n=0;
  return (2*u3-3*u2+1)*v+(u3-2*u2+u)*m+(3*u2-2*u3)*d[k]+(u3-u2)*n;
 });
}
flower(-1.25,-.53,1,.78,2,.69);
flower(-4.98,-1.92,5,.67,2,.71);
// A separate set of short-lived petals follows a finger or pointer.
const motes=[];
let lead=null;
function trail(e,burst=false){
 if(reduce.matches||letter.open)return;
 const x=(e.clientX/innerWidth-.5)*width,y=(e.clientY/innerHeight-.5)*height;
 let now=performance.now(),r=Math.random;
 if(!lead||now-lead.at>1300)lead={x,y,tx:x,ty:y,at:now};
 let dist=Math.hypot(x-lead.tx,y-lead.ty);
 if(!burst&&dist<5)return;
 const total=burst?22:Math.min(7,Math.ceil(dist/11));
 for(let j=0;j<total;j++){
  const p=r()*tau,v=(burst?65:22)+r()*(burst?125:37);
  motes.push({x:burst?x:mix(x,lead.tx,j/total),y:burst?y:mix(y,lead.ty,j/total),
   vx:cos(p)*v,vy:sin(p)*v-30,at:now,s:7+r()*16,a:p,id:r()<.22?[0,6,7,8,9][r()*5|0]:-1});
 }
 if(motes.length>90)motes.splice(0,motes.length-90);
 Object.assign(lead,{tx:x,ty:y,at:now});
}
function sparkleTrail(){
 if(reduce.matches||!lead)return;
 let now=performance.now(),dt=(now-lead.at)/1000;
 c.save();
 for(let j=motes.length-1;j>=0;j--){
  let m=motes[j],a=(now-m.at)/1000;if(a>1){motes.splice(j,1);continue}
  let x=m.x+a*m.vx,y=m.y+a*m.vy+a*a*93,s=m.s*(1-.55*a);
  c.globalAlpha=1-smooth(.1,1,a);
  if(m.id>=0){
   c.save();c.translate(x,y);c.rotate(m.a+a*3.2);c.drawImage(flowers[m.id],-s*.51,-s*.46,s,s*.92);c.restore()
  }else{
   c.drawImage(spark.canvas,x-s,y-s,s*2,s*2);
   c.fillStyle='#fff6cd';c.fillRect(x-.8,y-s*.32,1.6,s*.64);c.fillRect(x-s*.18,y-.8,s*.36,1.6);
  }
 }
 lead.x+=(lead.tx-lead.x)*.23;lead.y+=(lead.ty-lead.y)*.23;
 if(dt<1.34){
  const offset=Math.max(27,width/innerWidth*20);
  const bx=lead.x+(lead.tx>width*.36?-offset:offset)+11*cos(now*.004),by=lead.y+(lead.ty<-height*.35?offset:-offset)+7*sin(now*.005);
  butterfly(bx,by,Math.min(84,46*width/innerWidth),.32*sin(now*.005),now*.011,1,1-smooth(.56,1.34,dt));
 }else lead=null;
 c.restore();
}

let pointer=0,tilt=0,turn=0,pitch=0;
function interact(e){
 pointer=clamp(e.clientX/innerWidth)*2-1;tilt=clamp(e.clientY/innerHeight)*2-1;
}
scene.onpointermove=e=>{interact(e);trail(e)};scene.onpointerdown=e=>{interact(e);trail(e,true)};
scene.onpointerleave=scene.onpointerup=()=>{pointer=tilt=0};
const F=790;
let D,S,C,A,B,tx,tz,ty;
function camera(t){
 let [,d,angle,az,x,z,y]=lens(t);
 D=d;angle+=.1*pitch;az+=turn*.56;tx=x+turn*.24;tz=z;ty=y;
 S=sin(angle);C=cos(angle);A=cos(az);B=sin(az);
}
function project(x,y,z){
 x-=tx;z-=tz;
 const h=ty-y,forward=z*A+x*B,depth=D-forward*C+h*S;
 if(depth<.18)return null;
 const k=F/depth;
 return {x:(x*A-z*B)*k,y:(forward*S+h*C)*k,k,depth}
}
function sky(t){
 const horizon=-(F*S/Math.max(.0001,C)),w=width,h=height;
 c.globalAlpha=1;
 const top=c.createLinearGradient(0,-h*.56,0,h*.58);
 top.addColorStop(0,'#010216');top.addColorStop(.5,'#090a30');top.addColorStop(1,'#010214');
 c.fillStyle=top;c.fillRect(-w/2-1,-h/2-1,w+2,h+2);
 const lift=smooth(7.25,9.25,t),night=smooth(8.15,9.7,t);
 if(horizon>-h/2-90||lift>0){
   const mx=279+(6.36-Math.atan2(B,A)-tau)*620,my=horizon-254+114*lift;
   if(t<9.3){
    c.globalAlpha=smooth(5.6,6.6,t)*(1-smooth(7.96,9.2,t));
    const moon=c.createRadialGradient(mx,my,0,mx,my,265);
    [[0,'#ffffff'],[.139,'#fffff1'],[.15,'#fff4fd'],[.185,'#d9e6ffd9'],[.36,'#c7d7ff66'],[.77,'#7a9aff17'],[1,'#8496ff00']].forEach(([s,col])=>moon.addColorStop(s,col));
    c.fillStyle=moon;c.fillRect(mx-265,my-265,530,530);
   }
   c.fillStyle='#ffe9dc';
   for(let v of stars){
     const sx=(((v.x+2-B*.23*(1-lift))%1)-.5)*w,sy=(v.y-.5)*h;
     if(sy>horizon&&lift===0)continue;
     c.globalAlpha=(.55+.38*sin(t*v.r+v.p))*(sy>horizon?lift:1);
     c.fillRect(sx,sy,v.r*1.25,v.r*1.25);
     if(v.r>1.69)c.drawImage(spark.canvas,sx-9,sy-9,18,18);
   }
 }
 if(t<9.7){
   let y=Math.max(-height/2-2,horizon-40);
   let ground=c.createLinearGradient(0,y,0,height/2);
   ground.addColorStop(0,horizon>-height/2?'#0b0c2900':'#04110c');
   ground.addColorStop(.12,'#0b1319');ground.addColorStop(.58,'#05100c');ground.addColorStop(1,'#010706');
   c.globalAlpha=1-night;c.fillStyle=ground;c.fillRect(-w/2-1,y,w+2,height/2-y+2);
 }
 c.globalAlpha=1;
}
function stem(x,y,size,p){
 c.save();c.translate(x,y);c.scale(size,size);
 c.strokeStyle='#376038';c.lineWidth=.023;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.08,.76,.05*sin(p),1.54);c.stroke();
 for(let direction of [-1,1]){
   c.save();c.scale(direction,1);c.translate(.02,.98+.22*direction);
   c.fillStyle=direction>0?'#194430':'#102e26';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.07,-.47,.5,-.51);c.quadraticCurveTo(.36,-.14,0,0);c.fill();
   c.restore();
 }
 c.restore();
}
// Each flower follows one continuous path from its stem into a sampled point of the portrait.
const closeUp=layer(288,288);
const visible=[],occupied=new Uint8Array(192*192);
function occlusion(){
 // Cover opaque flower centres from front to back before painting distant layers.
 occupied.fill(0);
 const cell=14;
 for(let j=visible.length-1;j>=0;j--){
  const f=visible[j];f.skip=false;
  const ix=Math.floor(f.sx/cell)+96,iy=Math.floor(f.sy/cell)+96;
  if(ix<0||iy<0||ix>=192||iy>=192)continue;
  const k=iy*192+ix;
  if((occupied[k]>1&&f.s<36)||(occupied[k]>3&&f.s<104&&f.zone!==2)){f.skip=true;continue}
  if(f.alpha>.6){
   const r=Math.min(7,f.s*.31/cell|0);
   occupied[k]++;
   for(let u=-r;u<=r;u++)for(let v=-r;v<=r;v++)if(u||v)occupied[k+u+v*192]++;
  }
 }
}
function garden(t,clock){
 const lift=smooth(7.18,8.9,t),land=smooth(9.55,11.63,t);
 visible.length=0;
 const low=smooth(1.55,3.3,t)*(1-lift);
 for(let f of meadow){
   let {p,q,zone,kind}=f,delay=f.delay;
   let y=f.y+.02*sin(t*2+p);
   const rise=smooth(7.12+.56*delay,8.8+.5*delay,t);
   const near=smooth(8.02+.47*delay,9.3+.5*delay,t);
   const u=smooth(9.02+.85*delay,11.07+.66*delay,t);
   if(u>=1)continue;
   let x1=f.x+.03*sin(t*1.62+p),z1=f.z+.025*cos(q+t*1.72);
   if(rise>0){
    y+=rise*(2.2+f.r*6.56);let a=rise*(1.65+.6*sin(p)),r=1-.49*rise;
    const rx=(x1*cos(a)-z1*sin(a))*r;z1=(x1*sin(a)+z1*cos(a))*r;x1=rx;
   }
   const pos=project(x1,y,z1);
   if(!pos)continue;
   let {x,y:sy,k,depth}=pos;
   let size=k*f.size*(zone===0?.84+.16*smooth(1.3,2.5,t):1),bright=.5+.5*sin(clock*(2.3+f.speed)+p+.6*sin(clock*2+q));
   let opacity=zone===-1?.12+.61*bright*bright:zone===1?.9+bright*.1:zone===2?1:.26+.68*bright*bright;
   opacity=mix(opacity,.96,rise);
   if(low>0)opacity=mix(opacity,.91+.09*bright,low)*smooth(.765,.94,depth)*(.26+.74*smooth(19,6,depth));
   if(rise>0&&zone===1)kind=[0,1,2,6,7,8][f.index%6];
   if(near>0){
     const target=f.target,theta=p+near*1.92+u*.9,rad=(1-u)*f.r*Math.max(510,Math.min(780,height*.51));
     const px=cos(theta)*rad+(target.x-360)*u,py=sin(theta)*rad+(target.y-395)*u;
     x=mix(x,px,near);sy=mix(sy,py,near);
     size=mix(size,mix(13+delay*22,target.size*1.2,u),near);
     opacity*=1-smooth(.38,1,u);
     if(u>.52)kind=target.slot;
   }
   if(opacity<.025||abs(x)>width*.51+size||abs(sy)>height*.52+size||size<1)continue;
   f.sx=x;f.sy=sy;f.s=size;f.order=depth-(zone===2?.53:0);f.alpha=opacity;f.id=kind;f.light=bright;
   visible.push(f);
 }
 visible.sort((a,b)=>b.order-a.order);
 occlusion();
 if(low>.18&&t<7.9){
   meadowGrass(t,low);
   for(let f of visible)if(!f.skip&&f.s>49&&f.order<7){
    c.globalAlpha=low*f.alpha*smooth(7.9,7.13,t);stem(f.sx,f.sy,f.s,f.p);
   }
 }
 let detailed=0;
 for(let j=visible.length-1;j>=0;j--){
   const f=visible[j];
   f.detail=!f.skip&&f.s*ratio>139&&f.s>140&&detailed++<2;
 }
 for(let f of visible){
   if(f.skip)continue;
   let x=f.sx,y=f.sy,s=f.s,alpha=f.alpha;
   let a=f.light;
   if((a>.91||f.zone===1&&a>.68||s>70&&a>.56)&&s>8){
    c.globalAlpha=alpha*(.1+.24*a*a);
    c.drawImage(coronas[f.id],x-s,y-s,s*2,s*2);
   }
   c.globalAlpha=alpha;
   if(s<36)c.drawImage(petal(f.id,s),x-s*.5,y-s*.5,s,s);
   else{
    // Tilt into the passing camera, with individual stems facing different ways.
    const tilt=.15+low*(.565+.38*cos(f.q)+.21*sin(A*3.2+f.p)+.08*sin(t*2+f.p));
    const roll=.46*sin(f.spin+A*1.7)+.1*cos(t+f.p)+lift*2.2;
    const sprite=f.detail?flowerView(f.id,288,tilt,1.77*f.id+.42*sin(f.q+B*2.2)+.12*sin(t*2+f.p),closeUp):
      angles[f.id][Math.min(4,Math.round(Math.max(0,tilt-.15)/.29))];
    c.save();c.translate(x,y);c.rotate(roll);
    c.drawImage(sprite,-s*.5,-s*.5,s,s);c.restore();
   }
   if(a>.974&&s>10){
    let r=Math.min(58,s*.45);c.globalAlpha=alpha*.85;c.drawImage(spark.canvas,x-r*.5,y-r*.6,r,r);
   }
 }
 c.globalAlpha=1;
}
function fly(t,clock){
 const fade=smooth(7.5,9.45,t);
 if(t<9.45){
   for(let b of flock){
    const a=b.p+b.rate*t;
    let p=project(b.x+cos(a)*.86,b.y+.18*sin(3*t+b.q)+fade*4+smooth(6.7,7.85,t)*.9,b.z+.73*sin(a*1.26));
    if(!p||p.depth<.91||abs(p.x)>width/2+100||abs(p.y)>height/2+100)continue;
    butterfly(p.x,p.y,p.k*b.s,.53*cos(a*1.8),b.q+clock*(7.2+b.rate*3),b.kind,(1-fade)*smooth(.91,1.48,p.depth));
   }
   // A few nearer butterflies turn through the moonlight as the flowers lift.
   for(let i=0;i<5;i++){
     const u=(t-5.54-.28*i)/2.34;
     if(u<=0||u>=1)continue;
     const side=i%2===0?-1:1,kind=[4,5,2,3,0][i],a=smooth(0,.32,u)*smooth(1,.76,u);
     const at=dt=>{
      const v=u-dt/2.34;
      return [side*(408-v*470+43*sin(7*v+i*3)),32-362*v+42*sin(8*v+i*3.6)];
     };
     const [x,y]=at(0),size=50+(i===0||i===1?111:66)*a;
     flightDust(at,kind,a*.86,size);
     butterfly(x,y,size,-side*.45+.39*cos(t*4.6+i),8.3*t+i*1.8,kind,a);
   }
   // Two butterflies crossing close to the camera while it travels between flowers.
   for(let i=0;i<2;i++){
     const u=(t-2.35-i*1.84)/2.36;
     if(u<=0||u>=1)continue;
     flightDust(dt=>[(u-dt/2.36-.5)*1080*(i?1:-1),-96+65*sin(6*(u-dt/2.36))+17*cos((t-dt)*6)],i?2:0,smooth(0,.13,u)*smooth(1,.87,u),155);
     butterfly((u-.5)*1080*(i?1:-1),-96+65*sin(6*u)+17*cos(t*6),123+78*sin(u*Math.PI),.44*(i?1:-1)+.2*sin(t*5),9*t+i*2,i?2:0,smooth(0,.13,u)*smooth(1,.87,u));
   }
 }
 if(t>9.7){
   for(let i=0;i<33;i++){
    let b=flock[i],a=i*tau/33+t*(.24+b.rate*.19)+.32*sin(t+b.p);
    let x=cos(a)*(281+49*cos(t*.87+b.p))+17*cos(t*1.7+b.p);
    let y=sin(a)*(340+38*sin(2*t+b.q))+23*sin(t*1.9+b.p);
    if(i%3===1)flightDust(dt=>{
      const tm=t-dt,ang=i*tau/33+tm*(.24+b.rate*.19)+.32*sin(tm+b.p);
      return [cos(ang)*(281+49*cos(tm*.87+b.p))+17*cos(tm*1.7+b.p),sin(ang)*(340+38*sin(2*tm+b.q))+23*sin(tm*1.9+b.p)]
    },0,smooth(9.7,11.43,t)*.86,68);
    butterfly(x,y,29+34*cos(b.p)**2,.52*sin(t*1.5+b.q),t*7+b.q,i%7===0?1:i%9===0?3:i%8===0?2:0,smooth(9.7,11.43,t));
   }
 }
}
function portrait(t){
 const appear=smooth(9.72,11.07,t),drift=Math.max(0,t-11);
 c.save();
 c.translate(turn*12+4*sin(drift*.82),pitch*9+6*sin(drift*1.33));
 let s=.93+.07*smooth(10.5,14.5,t)+.01*sin(drift*1.1);
 c.scale(s,s);c.translate(-360,-395);
 c.globalAlpha=appear;c.drawImage(art,0,0,W,H);
 if(t<15.47){c.globalAlpha=appear*.67*(1-smooth(13.6,15.47,t));c.drawImage(mosaic,0,0,W,H)}
 c.globalCompositeOperation='lighter';
 for(let g of glints){
  const b=pow(.5+.5*sin(t*2.8+g.p),10);
  if(b<.05)continue;
  c.globalAlpha=appear*b*.86;c.drawImage(spark.canvas,g.x-g.z/2,g.y-g.z/2,g.z,g.z);
 }
 c.restore();
}
// Hold the opening tableau while the lights trace it, then resume the dive.
const hold=1.56;
// Sample only the blossoms in the lettering. Keep the garden's random sequence intact.
const rows=[];
fetchImage('greeting.png').then(img=>{
 for(let row=0;row<2;row++){
  const ink=layer(941,580);
  ink.scale(941/600,580/370);
  ink.beginPath();
  ink.moveTo(0,row?370:0);
  for(const [x,y] of [[0,207],[112,162],[151,148],[221,136],[300,128],[378,136],[449,148],[488,162],[600,207],[600,row?370:0]])ink.lineTo(x,y);
  ink.closePath();ink.clip();ink.drawImage(img,0,0,600,370);
  const rgba=ink.getImageData(0,0,941,580).data;
  const buds=[];
  for(let y=5;y<370;y+=9)for(let x=5;x<600;x+=9){
   if(rgba[4*(Math.floor(y*580/370)*941+Math.floor(x*941/600))+3]<170)continue;
   const p=x*7.31+y*2.71;
   buds.push({x,y,p,delay:row*.69+abs(x-300)/270+.13*sin(p),kind:[0,5,4,2][buds.length%4]});
  }
  rows.push({ink:ink.canvas,buds,mask:layer(941,580)});
 }
});
function newYear(t){
 if(rows.length!==2||t<=15.55)return;
 const time=t-15.55;
 const tall=height>=1110;
 const size=tall?Math.min(1.17,(height/2-369)/258):Math.min(1.72,(width/2-185)/251,(width/2-105)/348);
 const top=tall?-369-258*size:-height/2+Math.min(44,12+size*12);
 c.save();
 for(let row=0;row<2;row++){
  const {ink,buds,mask}=rows[row];
  const s=size*(row ? .80 : 1);
  const y0=top+(row?76*size:0);
  const split=row?288:348;
  const gap=tall?0:row?181:102;
  // Center the visible H–Y span (116..498), independent of the gap between the two Ps.
  const anchor=row ? (tall?300:split) : 307;
  const dx=x=>(x-anchor)*s+(x<split?-gap:gap);
  let paper=ink;
  if(time<3.6){
   mask.setTransform(941/600,0,0,580/370,0,0);
   mask.globalCompositeOperation='source-over';
   mask.clearRect(0,0,600,370);
   mask.fillStyle='white';
   for(const b of buds){
    const r=23*smooth(.81,1.5,time-b.delay);
    if(r>0)mask.fillRect(b.x-r,b.y-r,2*r,2*r)
   }
   // Fade the remaining edges into the original flower artwork.
   mask.globalAlpha=smooth(2.75,3.48,time);
   mask.fillRect(0,0,600,370);
   mask.globalAlpha=1;
   mask.globalCompositeOperation='source-in';
   mask.drawImage(ink,0,0,600,370);
   paper=mask.canvas;
  }
  c.globalAlpha=1;
  if(tall)c.drawImage(paper,dx(0),y0,600*s,370*s);
  else for(const [a,b] of [[0,split],[split,600]]){
   c.drawImage(paper,a*941/600,0,(b-a)*941/600,580,dx(a),y0,(b-a)*s,370*s);
  }
  for(const b of buds){
   const u=time-b.delay,x=dx(b.x),y=y0+b.y*s;
   if(u>0&&u<1.28&&sin(b.p*17)>.22){
    const k=smooth(0,1.18,u),side=x<0?-1:1;
    const bend=sin(k*Math.PI);
    const px=x*k+side*((1-k)*(64+46*cos(b.p))+bend*(112+58*sin(b.p)));
    const py=y*k+(1-k)*(-108+86*sin(b.p)) - bend*54*cos(b.p);
    const z=(11+6*sin(b.p))*s*(.45+.65*k);
    c.save();
    c.globalAlpha=smooth(0,.34,u)*(1-smooth(.88,1.28,u));
    c.translate(px,py);c.rotate(b.p+side*(1-k)*3);
    c.drawImage(flowers[b.kind],-z/2,-z/2,z,z);
    c.restore();
   }
   if(time>2.25&&sin(b.p*53)>.85){
    const sweep=smooth(2.25,3.93,time)*920-460;
    const shine=Math.max(0,1-abs(b.x-300-sweep)/64);
    const z=(24+23*shine)*s;
    c.globalAlpha=.86*shine+.32*pow(.5+.5*sin(t*2.1+b.p),14);
    c.drawImage(spark.canvas,x-z/2,y-z/2,z,z);
   }
  }
 }
 c.restore();
}
function render(clock){
 const t=clock<.77+hold?clock*.77/(.77+hold):clock-hold;
 turn=mix(turn,pointer,.085);pitch=mix(pitch,tilt,.085);
 camera(t);sky(t);
 newYear(t);
 if(t>9.72)portrait(t);
 if(t<11.75){garden(t,clock);shimmer(t);traceHeart(clock,t)}
 const mood=smooth(7.4,9.6,t);
 for(const d of dust){
  const y=mix((d.y-.5)*height,286+d.y*(height/2-215),mood)+sin(t*d.z*.47+d.p)*19;
  const x=(d.x-.5)*width+sin(t+d.p)*12;
  if(d.z<2.36&&t<9)continue;
  c.globalAlpha=(.52+.47*sin(clock*1.82+d.p))*(.5+.42*mood);
  let sz=(1+d.z)*(mood*1.25+3.62);
  c.drawImage(spark.canvas,x-sz/2,y-sz/2,sz,sz);
 }
 c.globalAlpha=1;fly(t,clock);sparkleTrail();
}
let prev=0,elapsed=0,ready=false;
function replay(){
 resetLetter();motes.length=0;lead=null;
 elapsed=0;prev=0;pointer=turn=tilt=pitch=0;
 document.querySelector('main').classList.remove('dim');render(0);
}
function animate(now){
 requestAnimationFrame(animate);
 if(document.hidden||now-prev<(letter.open?68:16))return;
 let dt=prev?Math.min(350,now-prev):0;
 prev=now;if(ready)elapsed+=dt/1000;
 if(elapsed>1.2&&elapsed<1.65)document.querySelector('main').classList.add('dim');
 if(elapsed>=16.05+hold&&mail.hidden)mail.hidden=false;
 render(elapsed);
}
function assignPortrait(img,original){
 compose(img,original);
 for(let f of meadow)f.target=points[rnd()*points.length|0]||{x:360,y:395,slot:1,size:3};
 ready=true;
}
$('replay').onclick=replay;
document.addEventListener('visibilitychange',()=>prev=0);
render(0);
fetchImage('portrait.png').then(img=>{
 assignPortrait(img,true);
 requestAnimationFrame(animate);
});
