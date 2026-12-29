// Parametric petals. Local z points out of the flower. Each strip rolls around
// its own midrib. Both sides are visible, including the undersides of the tips.
function nursery(){
 const {PI,sin,cos,pow,sqrt,max,min,abs}=Math, turn=2*PI;
 const colors=[
 ['580525','d20740','ff416d','ffb2ae'],['94310a','ec7814','ffbd4b','fff6bc'],
 ['480953','a20cbb','e645fa','ffbaff'],['121154','163ab7','478af9','baf5ff'],
 ['9a2817','ff663b','ff9560','ffe4ae'],['ba6e35','ffeacb','fffaf3','fffffe'],
 ['8f284c','ff647f','ffb5b8','ffedd3'],['76082f','e01b74','ff68ae','ffcddb'],
 ['976881','f1d4e6','fff0f5','fffaf5'],['331161','7640d1','b889ff','f5dfff']
 ].map(p=>p.map(hex=>[0,2,4].map(k=>parseInt(hex.slice(k,k+2),16))));
 function model(id){
  const rose=[0,1,4].includes(id),lily=id===6||id===9, daisy=id===5||id===8;
  let xyz=[],attr=[],idx=[],norm=[],p=colors[id],state=31+id*101;
  function rand(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
  function strip(rows,cols,fn){
   let base=xyz.length/3;
   for(let j=0;j<=rows;j++)for(let k=0;k<=cols;k++){
    const [x,y,z,h,rim,shade,custom]=fn(j/rows,2*k/cols-1);
    const t=max(0,min(2.9999,h)),i=t|0;
    xyz.push(x,y,z);
    for(let ch=0;ch<3;ch++)attr.push((custom?custom[ch]:p[i][ch]+(p[i+1][ch]-p[i][ch])*(t-i))*shade);
    attr.push(rim);
    if(j&&k){let d=base+j*(cols+1)+k,a=d-cols-2;idx.push(a,a+1,d,a,d,d-1)}
   }
  }
  let rings=rose?[6,5,5,4,4,3,3]:lily?[3,3]:daisy?[16,13,11]:id===7?[10,8,6]:[8];
  rings.forEach((count,j)=>{
   for(let i=0;i<count;i++){
    let a=i*turn/count+j*(lily?1.047:1.79)+(rand()-.5)*.13,phase=rand()*turn,len=.92+rand()*.09;
    let noise=rand()*.12-.06,albedo=.91+.12*rand();
    if(rose){
     // Overlapping, cupped spiral whorls with an everted lip.
     let R=[.94,.755,.544,.38,.254,.158,.091][j]*len;
     let height=[.09,.24,.35,.423,.48,.5,.518][j]+noise;
     strip(14,16,(t,u)=>{
      let edge=abs(u),v=t*(1-.235*u*u-.025*sin(phase+5*u)*t);
      let angle=a+u*(4.3/count)*(.63+.37*t)+.42*t;
      let r=R*(.04+.96*pow(v,.86)+.12*sin(PI*v)+.17*u*v+.064*sin(phase+5*u)*v*v);
      let fold=pow(t,6)*(.32+.68*(1-j/7));
      let z=-.36+(height+.36)*sin(v*1.62)+v*(.14*u-.11*u*u+.046*sin(phase+u*5))-.153*fold;
      r+=.062*fold*R;
      let tint=.16+1.65*pow(t,1.38)+.54*pow(t,7)+.28*u+.17*sin(phase+u*4)-j*.032;
      return [r*cos(angle),r*sin(angle),z,tint,.88*pow(t,19)+.2*pow(edge,12),albedo];
     });
    }else{
     const length=len*(lily?1-.09*j:daisy?1-.177*j:1-.2*j),w=(lily?.394:daisy?.171:id===7?.32:.44)*length;
     strip(14,daisy?8:14,(t,u)=>{
      const edge=abs(u),v=t*(1-(lily?.12:.162)*u*u-(lily?0:daisy?.012:.037)*cos(6*u)*pow(t,4));
      let r=(lily?.008:.08)+length*v*(.93-.035*j),b=w*u*(lily?pow(sin(PI*t*.986),.77):pow(sin(PI*t*.76),.69));
      let bend=sin(v*PI);
      let z=(lily?-.02:-.103)+(.15+j*.126+noise)*v+(lily?.337:daisy?.113:.153)*bend+
       (lily?.125:.062)*u*u*sin(t*2.1)+.021*cos(u*9+phase)*v+.082*u*v;
      if(lily){z+=.09*j*v-.196*pow(v,5);r-=.08*v*v}
      else z+=.03*sin(phase+u*7)*v*v;
      let h=.31+1.57*sqrt(t)+.26*cos(u*8+phase)+.48*u*u+.44*t**6+.1*sin(27*u);
      if(lily)h=2.8-1.51*v+.25*cos(5*u)+.64*u*u;
      if(daisy)h=.32+2.06*sqrt(t)+.21*cos(u*9);
      return [r*cos(a)-b*sin(a),r*sin(a)+b*cos(a),z,h,.6*t**20+.5*edge**9,albedo];
     });
    }
   }
  });
  if(!rose){
   // Pollen grains on a domed receptacle and the long filaments of lilies.
   const count=lily?7:daisy?132:88;
   for(let i=0;i<count;i++){
    const a=i*2.39996,r=sqrt(i/count),x=cos(a)*r*(lily?.16:.205),y=sin(a)*r*(lily?.16:.205);
    const z=lily?.46+rand()*.14:.02+.113*sqrt(1-r*r)+.033*rand(),size=lily?.035:.028+rand()*.009;
    if(lily)strip(2,4,(t,u)=>[x*t+.01*cos(PI*u),y*t+.01*sin(PI*u),t*z-.05*(1-t),1,0,1,[255,226,155]]);
    strip(4,6,(t,u)=>[x+size*cos(u*PI)*sin(PI*t),y+size*sin(u*PI)*sin(PI*t),z+(t-.7)*size*(lily?3.3:2.7),0,.45*t*t,.65+t*.53,lily?[229,122,37]:[255,127+92*t,11+66*t]]);
   }
  }else strip(4,8,(t,u)=>[.07*t*cos(PI*u),.07*t*sin(PI*u),.43+.049*t,1,0,1]);
  // Smooth normals stay independent at the edge of every petal.
  norm=new Float32Array(xyz.length);
  for(let i=0;i<idx.length;i+=3){
   const a=idx[i]*3,b=idx[i+1]*3,d=idx[i+2]*3,
    x=xyz[b]-xyz[a],y=xyz[b+1]-xyz[a+1],z=xyz[b+2]-xyz[a+2],
    u=xyz[d]-xyz[a],v=xyz[d+1]-xyz[a+1],w=xyz[d+2]-xyz[a+2];
   for(let k of [a,b,d]){norm[k]+=y*w-z*v;norm[k+1]+=z*u-x*w;norm[k+2]+=x*v-y*u}
  }
  for(let i=0;i<norm.length;i+=3){
   let n=Math.hypot(norm[i],norm[i+1],norm[i+2])||1;
   norm[i]/=n;norm[i+1]/=n;norm[i+2]/=n;
  }
  return {pos:new Float32Array(xyz),norm,attr:new Float32Array(attr),idx:new Uint16Array(idx)};
 }
 const meshes=Array.from({length:10},(_,i)=>model(i));
 // An offscreen depth buffer also works on devices without WebGL.
 const buf=new Float32Array(100000),depth=new Float32Array(512*512);
 function draw(id,size,tilt,spin=0,target){
  const g=target||layer(size,size),frame=g.createImageData(size,size),rgba=frame.data;
  const {pos,norm,attr,idx}=meshes[id],ct=cos(tilt),st=sin(tilt),ca=cos(spin),sa=sin(spin);
  depth.fill(-10,0,size*size);
  for(let i=0,j=0,k=0;i<pos.length;i+=3,j+=6,k+=4){
   const x=pos[i]*ca-pos[i+1]*sa,y=pos[i]*sa+pos[i+1]*ca,z=pos[i+2];
   const d=y*st+z*ct,s=size*.463/(1-.092*d);
   buf[j]=size*.5+x*s;buf[j+1]=size*.5+(y*ct-z*st)*s;buf[j+2]=d;
   const nx=norm[i]*ca-norm[i+1]*sa,ny=norm[i]*sa+norm[i+1]*ca,nz=norm[i+2];
   const up=ny*ct-nz*st,front=ny*st+nz*ct;
   const light=(-.47*nx-.63*up+.62*front)*(front>0?1:-1);
   const diffuse=.69+.38*light+.071*z,shine=max(0,light)**8*22+attr[k+3]*87+34*(1-abs(front))**3;
   buf[j+3]=attr[k]*diffuse+shine;buf[j+4]=attr[k+1]*diffuse+shine*.85;buf[j+5]=attr[k+2]*diffuse+shine*.77+9;
  }
  for(let i=0;i<idx.length;i+=3){
   let a=idx[i]*6,b=idx[i+1]*6,d=idx[i+2]*6,x0=buf[a],y0=buf[a+1],x1=buf[b],y1=buf[b+1],x2=buf[d],y2=buf[d+1];
   let xlo=max(0,Math.ceil(min(x0,x1,x2))),xhi=min(size-1,max(x0,x1,x2)|0),ylo=max(0,Math.ceil(min(y0,y1,y2))),yhi=min(size-1,max(y0,y1,y2)|0);
   if(xlo>xhi||ylo>yhi)continue;
   let det=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(abs(det)<1e-7)continue;
   let dx=(y2-y0)/det,dy=(x0-x2)/det,ex=(y0-y1)/det,ey=(x1-x0)/det;
   for(let y=ylo;y<=yhi;y++){
    let u=(xlo-x0)*dx+(y-y0)*dy,v=(xlo-x0)*ex+(y-y0)*ey;
    for(let x=xlo;x<=xhi;x++,u+=dx,v+=ex){
     let w=1-u-v;if(u<-.0001||v<-.0001||w<-.0001)continue;
     let z=w*buf[a+2]+u*buf[b+2]+v*buf[d+2],n=y*size+x;
     if(depth[n]>=z)continue;
     depth[n]=z;n*=4;
     rgba[n]=w*buf[a+3]+u*buf[b+3]+v*buf[d+3];rgba[n+1]=w*buf[a+4]+u*buf[b+4]+v*buf[d+4];rgba[n+2]=w*buf[a+5]+u*buf[b+5]+v*buf[d+5];rgba[n+3]=255;
    }
   }
  }
  g.putImageData(frame,0,0);return g.canvas;
 }
 return draw;
}
