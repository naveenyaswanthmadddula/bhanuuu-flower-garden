// Build botanical textures once. All contours, shading, veins and pollen are drawn locally.
function paintBotany(){
 const resolution=512;
 const palettes=[
 ['#530525','#b60b48','#fc2d64','#ff91a5','#fff1cb'],
 ['#732304','#c96300','#ffad23','#ffe58b','#fff8cc'],
 ['#3e0647','#86289e','#d345dc','#ff9aff','#fff0f8'],
 ['#090d61','#1834ab','#2867ed','#76ceff','#e4fcff'],
 ['#962c06','#dc6815','#fca340','#ffcd81','#fff1c5'],
 ['#886046','#e4b380','#fff0d7','#fffefd','#ffffff'],
 ['#99264e','#dd5b7a','#ffa1b0','#ffd5c6','#fff6dd'],
 ['#660542','#b40b75','#fb3998','#ff93e4','#fff5e8'],
 ['#604687','#c3b1d1','#f4e7ec','#fff5de','#fffdf3'],
 ['#150a61','#5332ac','#9373fe','#bcacff','#f1e7ff']];
 const shade=(g,colors)=>{colors.forEach((v,j)=>g.addColorStop(j/(colors.length-1),v));return g};
 function dot(a,x,y,r,color){a.fillStyle=color;a.beginPath();a.arc(x,y,r,0,tau);a.fill()}
 function head(id){
   const g=layer(resolution,resolution),p=palettes[id],rose=id===0||id===1||id===4;
   g.translate(256,256);g.scale(2.29,2.29);
   const n=[8,9,11,5,10,22,6,12,16,8][id];
   const layers=rose?6:id===3?1:2;
   for(let j=0;j<layers;j++){
    let count=rose?Math.max(3,n-j):n;
    for(let i=0;i<count;i++){
     g.save();g.rotate((i+j*.48)*tau/count+j*.39+(rnd()-.5)*(rose?.175:.09));
     let h=(93+rnd()*9)*(rose?pow(.76,j):1-.21*j),w=h*(rose?.72:id===3?.77:id===6?.52:3.85/n);
     const petal=new Path2D();
     petal.moveTo(0,5);
     if(rose){
      petal.bezierCurveTo(-w*.73,-h*.13,-w*1.28,-h*.96,-w*.43,-h*.92);
      petal.bezierCurveTo(-w*.15,-h*.96,w*.06,-h*1.13,w*.44,-h*.91);
      petal.bezierCurveTo(w*.99,-h*.86,w*.75,-h*.38,0,5);
     }else{
      petal.bezierCurveTo(-w*.53,-h*.28,-w*1.54,-h*.99,-w*.23,-h);
      petal.quadraticCurveTo(0,-h*.92,w*.26,-h);
      petal.bezierCurveTo(w*1.36,-h*.97,w*.58,-h*.31,0,5);
     }
     g.shadowColor=p[0]+'a0';g.shadowBlur=rose?15:6;g.shadowOffsetY=2;
     let colors=rose?[p[0],p[0],p[1],p[2],p[3]]:[p[0],p[1],p[2],p[2],p[3]];
     g.fillStyle=shade(g.createLinearGradient(w*.27,-h*.08,0,-h),colors);
     g.fill(petal);g.shadowColor='transparent';g.clip(petal);
     if(rose){
      g.fillStyle=shade(g.createRadialGradient(-w*.24,-h*.68,1,0,-h*.6,w*.98),[p[0]+'df',p[1]+'af',p[3]+'25',p[4]+'95']);
      g.fill(petal);
      g.beginPath();g.moveTo(-w,-h*.65);g.bezierCurveTo(-w*.44,-h*1.13,w*.24,-h*.48,w*.9,-h*.97);g.lineTo(w,-h*1.2);g.lineTo(-w,-h*1.2);
      g.fillStyle=shade(g.createLinearGradient(0,-h*.7,0,-h),[p[4]+'bf',p[2]+'7a',p[4]+'9a']);g.fill();
     }else{
      g.fillStyle=shade(g.createLinearGradient(-w,-h*.6,w,-h*.5),[p[4]+'ac',p[0]+'50',p[4]+'30',p[0]+'32',p[4]+'a9']);g.fill(petal);
      for(let k=-7;k<=7;k++){
       g.beginPath();g.moveTo(k*w*.013,-h*.13);g.quadraticCurveTo(k*w*.13,-h*.56,k*w*.065,-h);
       g.strokeStyle=k%2?p[4]+'48':p[0]+'2a';g.lineWidth=.44;g.stroke();
      }
     }
     
     // Fine folds follow the curvature of each petal.
     for(let k=-8;k<=8;k++){
      const v=k*.083;
      g.beginPath();g.moveTo(w*v*.34,-h*.26);
      g.bezierCurveTo(w*v*.69,-h*.52,w*v*1.3,-h*.72,w*v,-h);
      g.strokeStyle=(k%2?p[4]:p[0])+(rose?'16':'20');g.lineWidth=.37;g.stroke();
     }
     g.strokeStyle=p[4]+'c8';g.lineWidth=1.2;g.stroke(petal);
     g.restore();
    }
   }
   if(!rose){
    let rad=id===5||id===8?20:14;
    dot(g,0,0,rad+1,shade(g.createRadialGradient(-5,-6,0,0,0,rad+1),['#ffc651','#f2940e','#943900']));
    for(let i=0;i<260;i++){
      const r=rad*sqrt(i/260),a=i*2.4,x=cos(a)*r,y=sin(a)*r;
      dot(g,x,y,1.3,'#9d4007');dot(g,x,y-.85,.5+rnd()*.92,rnd()>.7?'#fffac7':'#ffcc42');
    }
   }else{
    for(let i=0;i<5;i++){
     g.rotate(2.34);g.beginPath();g.arc(2,1,13-i*2,-2.9,.6);g.strokeStyle=p[3];g.lineWidth=1.5;g.stroke()
    }
   }
   g.globalCompositeOperation='source-atop';
   g.fillStyle=shade(g.createLinearGradient(-60,-79,63,79),['#fff4baa3','#fff8df17','#6616500a','#45123165']);
   g.fillRect(-112,-112,224,224);
   return g.canvas;
 }
 for(let i=0;i<10;i++){
   const raw=head(i);
   const ctx=raw.getContext('2d'),pixels=ctx.getImageData(0,0,resolution,resolution),rgba=pixels.data;
   for(let ix=0;ix<rgba.length;ix+=4){
     let lum=.23*rgba[ix]+.61*rgba[ix+1]+.16*rgba[ix+2];
     for(let ch=0;ch<3;ch++)rgba[ix+ch]=(lum+(rgba[ix+ch]-lum)*1.34-110)*1.095+110;
   }
   ctx.putImageData(pixels,0,0);
   const set=[raw]; for(let size of [176,64,22]){
    const a=layer(size,size);a.imageSmoothingQuality='high';a.drawImage(set[set.length-1],0,0,size,size);set.push(a.canvas);
   }
   flowers.push(set[2]);atlas.push(set);
 }
 for(const [rim,mid,inner] of [['#ffecdb','#ff2873','#5e063d'],['#fff4a6','#ffad07','#932000'],['#ffda70','#168dfc','#071573'],['#fffbe8','#e0ddff','#b587bc'],['#b7fff4','#0cdcc8','#075068'],['#f8dfff','#c568ff','#3c0b82']]){
   let g=layer(256,384);g.scale(2.56,2.56);g.translate(1,80);
   const top=new Path2D('M0 0 C8 -26 40 -67 88 -70 Q100 -69 93 -52 C85 -35 94 -25 75 -13 Q58 3 25 6 L0 8 Z');
   const bottom=new Path2D('M1 4 Q53 -10 68 9 Q81 22 65 31 Q67 45 53 45 Q45 55 36 49 Q28 59 36 64 Q4 53 1 4Z');
   for(let main of [false,true]){
    let p=main?top:bottom;
    g.save();g.clip(p);
    g.fillStyle=shade(g.createRadialGradient(0,3,1,0,3,main?104:69),[inner,mid,mid,inner,mid]);g.fill(p);
    for(let i=0;i<8;i++){
     let a=(main?-.93:.05)+i*(main?.127:.15),r=main?112:80;
     g.beginPath();g.moveTo(0,2);g.quadraticCurveTo(cos(a+.1)*36,sin(a+.1)*36,cos(a)*r,sin(a)*r);
     g.lineWidth=2;g.strokeStyle=inner+'ca';g.stroke();g.translate(0,-.76);g.lineWidth=.65;g.strokeStyle=rim;g.stroke();g.translate(0,.76);
    }
    g.fillStyle=shade(g.createLinearGradient(10,-57,58,49),[rim+'a0',rim+'17',mid+'22',inner+'5e']);g.fill(p);
    for(let i=0;i<6;i++){
     const u=i/5;
     g.beginPath();g.ellipse(main?26+40*u:15+24*u,main?-21-15*u:11+13*u,main?13:7,2.3,-.68,0,tau);
     g.fillStyle=rim+'57';g.fill();
    }
    g.lineWidth=13;g.strokeStyle=inner+'cb';g.stroke(p);g.lineWidth=4;g.strokeStyle=rim;g.stroke(p);
    g.globalCompositeOperation='lighter';g.shadowColor=mid;g.shadowBlur=12;
    g.lineWidth=2.6;g.strokeStyle=rim;g.stroke(p);g.shadowBlur=0;
    g.fillStyle=shade(g.createRadialGradient(0,0,0,0,0,55),[rim+'bc',mid+'44',mid+'00']);g.fill(p);
    for(let i=0;i<290;i++)dot(g,rnd()*95,rnd()*130-70,rnd(),rim+'88');
    g.restore();
   }
   for(const [x,y] of [[81,-60],[68,-55],[56,-47],[84,-46],[79,-34],[74,-24],[63,-15],[53,-10],[61,17],[56,27],[46,36],[36,39],[28,35]]){dot(g,x,y,3.45,inner);dot(g,x,y,2.54,rim);dot(g,x-.5,y-.5,1.1,'#fffceb')}
   const small=layer(70,105);small.imageSmoothingQuality='high';small.drawImage(g.canvas,0,0,70,105);
   wings.push([g.canvas,small.canvas])
 }
}
