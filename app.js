const photos=Array.from({length:8},(_,i)=>'assets/photo-0'+(i+1)+'.jpg');
const images=photos.map(src=>{const im=new Image();im.src=src;return im});
const canvas=document.querySelector('#ribbon'),ctx=canvas.getContext('2d');
let width=0,height=0,phase=0,velocity=0,drag=null,last=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);width=r.width;height=r.height;canvas.width=width*d;canvas.height=height*d;ctx.setTransform(d,0,0,d,0,0)}
new ResizeObserver(resize).observe(canvas);resize();
function point(t){return {x:Math.sin(t),y:Math.sin(2*t)*.72,z:Math.cos(t)}}
function roundedRect(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function draw(time){
 const dt=last?Math.min(32,time-last):16;last=time;
 if(!drag){phase+=velocity*dt/16;velocity*=Math.pow(.94,dt/16);if(!reduced)phase+=dt*.00012}
 ctx.clearRect(0,0,width,height);
 const sx=width*.405,sy=height*.36,cx=width/2,cy=height*.48;
 const count=24,tiles=[];
 for(let i=0;i<count;i++){const t=i*Math.PI*2/count+phase,p=point(t),q=point(t+.012);tiles.push({i,p,angle:Math.atan2((q.y-p.y)*sy,(q.x-p.x)*sx)})}
 tiles.sort((a,b)=>a.p.z-b.p.z);
 for(const {i,p,angle} of tiles){
  const depth=.78+.23*(p.z+1)/2;
  const w=Math.max(19,Math.min(width*.105,120))*depth;
  const h=w*1.12;
  ctx.save();ctx.translate(cx+p.x*sx,cy+p.y*sy);ctx.rotate(angle);
  const flip=Math.cos(angle)<0?-1:1;
  if(flip<0)ctx.rotate(Math.PI);
  ctx.scale(1, .66+.34*Math.abs(p.z));
  roundedRect(-w/2,-h/2,w,h,Math.min(10,w*.1));ctx.clip();
  const im=images[i%images.length];
  if(im.complete&&im.naturalWidth){const s=Math.max(w/im.naturalWidth,h/im.naturalHeight),iw=im.naturalWidth*s,ih=im.naturalHeight*s;ctx.drawImage(im,-iw/2,-ih/2,iw,ih)}
  else{ctx.fillStyle='#c66d2c';ctx.fillRect(-w/2,-h/2,w,h)}
  ctx.restore();
 }
 requestAnimationFrame(draw)
}
requestAnimationFrame(draw);
canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,t:performance.now()};velocity=0;canvas.setPointerCapture(e.pointerId);canvas.classList.add('dragging')});
canvas.addEventListener('pointermove',e=>{if(!drag)return;const now=performance.now(),dx=e.clientX-drag.x,dy=e.clientY-drag.y,delta=(dx+dy*.35)*.006;phase+=delta;velocity=delta*16/Math.max(8,now-drag.t);drag={x:e.clientX,y:e.clientY,t:now}});
function release(){drag=null;canvas.classList.remove('dragging')}
canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release);
canvas.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();phase+=e.key==='ArrowLeft'?-.22:.22}});
document.querySelector('#pull').onclick=()=>{canvas.focus();velocity=.045};
const menu=document.querySelector('.menu'),nav=document.querySelector('#nav');
menu.onclick=()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))};
nav.querySelectorAll('a').forEach(a=>a.onclick=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')});
const gallery=document.querySelector('#gallery'),viewer=document.querySelector('#viewer'),viewImage=document.querySelector('#view-image');
let current=0;
function show(i){current=(i+photos.length)%photos.length;viewImage.src=photos[current];viewImage.alt='Lens in Pocket photograph '+(current+1)}
photos.forEach((src,i)=>{const b=document.createElement('button');b.setAttribute('aria-label','Open photograph '+(i+1));const im=document.createElement('img');im.src=src;im.alt='Lens in Pocket photograph '+(i+1);im.loading='lazy';b.append(im);b.onclick=()=>{show(i);viewer.showModal()};gallery.append(b)});
document.querySelector('#close').onclick=()=>viewer.close();
document.querySelector('#prev').onclick=()=>show(current-1);
document.querySelector('#next').onclick=()=>show(current+1);
viewer.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(current-1);if(e.key==='ArrowRight')show(current+1)});
viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
document.querySelector('#contact-form').addEventListener('submit',async e=>{e.preventDefault();const data=new FormData(e.target),message='Project inquiry from '+data.get('name')+'\n'+data.get('details'),status=document.querySelector('#form-status');status.replaceChildren();const field=document.createElement('textarea');field.value=message;field.readOnly=true;field.setAttribute('aria-label','Prepared inquiry');status.append('Your inquiry is ready to copy. ',field);field.focus();field.select();try{await navigator.clipboard.writeText(message);status.prepend('Copied. ')}catch{}});
