'use strict';
const mail=document.getElementById('mail'),letter=document.getElementById('letter');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let openHandle=0;
function decorate(){
 for(const canvas of document.querySelectorAll('.spray')){
  const b=canvas.getContext('2d');
  for(const [x,y,dir] of [[4,140,-1],[115,4,-1],[228,12,-1],[362,58,-1],[522,124,1],[450,230,1],[358,287,1],[61,268,-1]]){
    b.save();b.translate(202,182);b.rotate(Math.atan2(y-182,x-202));
    const l=Math.hypot(y-182,x-202);
    b.strokeStyle='#95703d';b.lineWidth=3;b.beginPath();b.moveTo(0,0);b.quadraticCurveTo(.64*l,dir*36,l,0);b.stroke();
    for(let i=2;i<7;i++){
     b.save();b.translate(i*l/7,dir*15);b.rotate((i%2?.62:-.89)-.2*dir);
     const long=(9-i)*12;
     b.beginPath();b.moveTo(0,0);b.quadraticCurveTo(long*.5,-27,long,0);b.quadraticCurveTo(long*.44,21,0,0);
     b.fillStyle=['#9fa073','#647964','#c19657','#849679'][i%4];b.fill();b.lineWidth=.9;b.strokeStyle='#f6dca0';b.stroke();
     b.beginPath();b.moveTo(0,0);b.lineTo(long*.86,-1);b.stroke();b.restore();
    }
    b.restore();
  }
  for(let [x,y,n,s] of [[90,181,9,88],[176,111,2,114],[312,170,6,132],[236,166,0,168],[135,209,6,126],[298,231,5,92],[385,157,9,91],[412,211,8,44],[73,117,5,61],[186,253,8,62],[260,56,8,61],[110,64,6,44]]){
   b.shadowBlur=7;b.shadowOffsetY=6;b.shadowColor='#49163f55';b.drawImage(atlas[n][s>115?0:1],x-s/2,y-s/2,s,s);
  }
 }
}
const music=document.getElementById('music'),sound=document.getElementById('sound');
function audioState(playing){
 sound.classList.toggle('playing',playing);
 sound.title=playing?'Pause music':'Play music';
 sound.setAttribute('aria-label',sound.title);
}
function playSong(){
 music.play().catch(()=>audioState(false));
}
function stopSong(){
 music.pause();
 if(music.readyState)music.currentTime=0;
 audioState(false);
}
music.onplaying=()=>audioState(true);
music.onpause=music.onended=music.onerror=()=>audioState(false);
sound.onclick=()=>{if(music.paused)playSong();else music.pause()};
function resetLetter(){
 stopSong();
 clearTimeout(openHandle);if(letter.open)letter.close();
 mail.hidden=true;mail.classList.remove('opening');
}
mail.onclick=()=>{
 if(mail.classList.contains('opening'))return;
 mail.classList.add('opening');
 // Play from the tap for mobile browsers. The file has a silent lead-in
 // covering the envelope's 710ms animation. Gate even a delayed dialog.
 music.muted=true;
 playSong();
 openHandle=setTimeout(()=>{
  letter.showModal();music.muted=false;letter.querySelector('.message').scrollTop=0;
  document.getElementById('closeLetter').focus({preventScroll:true});
 },reduce.matches?0:710);
};
letter.addEventListener('close',()=>{stopSong();mail.classList.remove('opening');if(!mail.hidden)mail.focus({preventScroll:true})});
document.getElementById('closeLetter').onclick=()=>letter.close();
letter.onclick=e=>{if(e.target===letter)letter.close()};
