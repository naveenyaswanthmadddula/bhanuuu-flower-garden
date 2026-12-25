// Arc length keeps the pair of lights moving evenly around the two lobes.
function lightPath(){
 const nodes=[{a:0,d:0}];
 let [x,z]=heart(0),length=0;
 for(let i=1;i<=200;i++){
  const a=i*Math.PI/200,[xx,zz]=heart(a);
  length+=Math.hypot(x-xx,z-zz);nodes.push({a,d:length});x=xx;z=zz;
 }
 return many(121,i=>{
  const d=i/120*length,k=Math.max(1,nodes.findIndex(n=>n.d>=d));
  const a=nodes[k-1],b=nodes[k];
  return heart(mix(a.a,b.a,(d-a.d)/(b.d-a.d)));
 });
}
function makeStar(){
 const ctx=layer(128,128);
 ctx.drawImage(spark.canvas,0,0,128,128);
 ctx.translate(64,64);ctx.fillStyle='#fff9e4';
 ctx.beginPath();

  ctx.moveTo(0,-61);ctx.quadraticCurveTo(2,-2,47,0);
  ctx.quadraticCurveTo(1,1,0,61);ctx.quadraticCurveTo(-1,1,-47,0);
  ctx.quadraticCurveTo(-2,-2,0,-61);ctx.closePath();

 ctx.fill();
 return ctx.canvas;
}
let atmosphere;
function radiance(img,x,y,r,a){
 if(a<.012)return;
 const dest=atmosphere||c;
 dest.globalAlpha=Math.min(1,a);dest.drawImage(img,x-r,y-r,2*r,2*r);
}
function traceHeart(clock,t){
 const fade=1-smooth(.93,1.65,t);
 if(!fade)return;
 const lead=clamp((clock-.12)/1.96)*120;
 const pulse=.5+.5*sin(clock*3.6-.5);
 const beat=Math.exp(-((clock-2.13)**2)/.048);
 c.save();c.globalCompositeOperation='lighter';
 for(let side of [-1,1]){
  for(let i=0;i<=120;i++){
   const [x,z]=outline[i],p=project(side*x,.594,z);
   if(!p)continue;
   const delta=lead-i,tail=Math.exp(-Math.abs(delta)/(delta>0?9:2.5))*(1-smooth(2.1,2.39,clock));
   const a=fade*Math.min(1,p.k/56);
   const flicker=pow(.5+.5*cos(i*7.53+side*3.31+clock*5.7),12);
   radiance(coronas[4],p.x,p.y,p.k*.94,a*(.021+.013*pulse+.08*tail+.024*beat));
   radiance(coronas[5],p.x,p.y,p.k*.42,a*(.024+.012*pulse+.15*tail+.023*beat));
   if(i%6===2){
    const u=p.x+sin(i*2)*p.k*.18,v=p.y+cos(i*5)*p.k*.23;
    radiance(starlight,u,v,p.k*(.2+.25*flicker),a*(flicker+.88*tail));
   }
   if(Math.abs(delta)<.501){
    radiance(spark.canvas,p.x,p.y,p.k*1.35,a*tail);
    radiance(starlight,p.x,p.y,p.k*(.63+.47*beat),a*tail);
   }
  }
 }
 c.restore();
}
// Small scattered highlights, independent of distance from the camera.
// Accumulate at lower resolution to limit overdraw. Composite once to
// keep the moonlit daisies from clipping when many blooms overlap.
let haze;
function shimmer(t){
 const scale=.36;
 const w=Math.ceil(width*scale),h=Math.ceil(height*scale);
 if(!haze||haze.canvas.width!==w||haze.canvas.height!==h)haze=layer(w,h);
 haze.setTransform(scale,0,0,scale,w*.5,h*.5);
 haze.clearRect(-width*.5-1,-height*.5-1,width+2,height+2);
 atmosphere=haze;
 const soar=smooth(7,8.15,t)*smooth(10.9,9.86,t);
 const sun=smooth(9.04,9.94,t)*smooth(10.96,10,t);
 c.save();c.globalCompositeOperation='lighter';
 for(const f of visible){
  if(f.skip||f.s<7)continue;
  const x=f.sx,y=f.sy,r=f.s;
  const a=f.alpha,shine=f.light**12;
  if(f.zone===1&&t>1.1&&t<7.8&&f.index%2===0)
   radiance(coronas[5],x,y,r*.88,a*(.1+.13*shine)*smooth(1.1,2,t));
  if((r>54&&f.index%3===0)||shine>.48){
   radiance(coronas[f.id],x,y,r*1.06,a*(.08+.27*shine));
   if(shine>.65){
    const xx=x+.21*r*sin(f.q),yy=y+.24*r*cos(f.q);
    radiance(spark.canvas,xx,yy,Math.min(64,r*.94),a*shine*.92);
    if(f.index%4===1)radiance(starlight,xx,yy,Math.min(36,r*.75),a*shine);
   }
  }
  if(soar&&f.index%9===3){
    const d=soar*r*(1+f.delay*2);
    const u=cos(f.p+t*2)*d,v=sin(f.p+t*2)*d;
    for(let i=1;i<=4;i++)
     radiance(spark.canvas,x+u*i*.25,y+v*i*.25,(5-i)*2.8,soar*a*(1-i*.17));
  }
 }
 atmosphere=null;
 c.globalCompositeOperation='screen';
 c.globalAlpha=.52;
 c.drawImage(haze.canvas,-width/2,-height/2,width,height);
 if(sun){
  radiance(coronas[6],0,-28,388,sun*.48);
  radiance(coronas[4],0,-28,224,sun*.56);
  radiance(spark.canvas,0,-28,241,sun*.88);
 }
 c.restore();
}
function flightDust(at,kind,opacity,s){
 c.save();c.globalCompositeOperation='lighter';
 for(let j=1;j<=11;j++){
  const dt=j*.036,[x,y]=at(dt),u=(12-j)/11;
  radiance(coronas[wingLights[kind]],x,y,s*.34*u,opacity*u*.22);
  radiance(spark.canvas,x+sin(j*5)*s*.082,y+cos(j*4)*s*.11,s*.17*u,opacity*u*.75);
 }
 c.restore();
}

// A bank of slender, backlit blades sits behind the close-up stems.
let grass;
function meadowGrass(t,low){
 if(!grass){
  const g=layer(768,640);
  const tint=g.createLinearGradient(0,0,0,610);
  tint.addColorStop(0,'#689b60');tint.addColorStop(.38,'#1e623b');tint.addColorStop(1,'#03150f');
  g.fillStyle=tint;
  for(let j=0;j<770;j++){
   const x=384+384*sin(732.347*j),d=35*cos(j*82.47),y=36+410*(.5+.5*sin(j*1.567));
   g.globalAlpha=.23+.18*sin(j*6.76);
   g.beginPath();g.moveTo(x-4,640);g.quadraticCurveTo(x,443,x+d,y);
   g.quadraticCurveTo(x+6,442,x+4,640);g.fill();
  }
  grass=g.canvas;
 }
 const offset=((t*186)%768),y=45+smooth(5.5,7.8,t)*98;
 c.globalAlpha=low*.85;
 for(let x=-width/2-offset;x<width/2;x+=768)c.drawImage(grass,x,y,768,Math.max(478,height/2-y));
 c.globalAlpha=1;
}
