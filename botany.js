// The distant flowers reuse views of the same meshes as the near ones.
const flowerView=nursery(),angles=[];
function paintBotany(){
 const shade=(g,colors)=>{colors.forEach((v,j)=>g.addColorStop(j/(colors.length-1),v));return g};
 function dot(a,x,y,r,color){a.fillStyle=color;a.beginPath();a.arc(x,y,r,0,tau);a.fill()}

 for(let i=0;i<10;i++){
   const raw=flowerView(i,320,.15,i*1.77);
   const set=[raw];for(let size of [176,64,24]){
    const a=layer(size,size);a.imageSmoothingQuality='high';a.drawImage(set[set.length-1],0,0,size,size);set.push(a.canvas);
   }
   flowers.push(set[2]);atlas.push(set);
   angles.push([raw,...[.5,.79,1.05,1.29].map(t=>flowerView(i,166,t,i*1.77))]);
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
