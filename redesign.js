const tabs=[...document.querySelectorAll('[data-tab]')];
const panel=document.querySelector('#panel'),indicator=document.querySelector('.liquid-indicator');
const lens='https://lensinpocket.vercel.app/',instagram='https://www.instagram.com/lens_inpocket/';
const ext={16:'jpeg',19:'jpeg',26:'jpeg',27:'jpeg'};
const photos=Array.from({length:32},(_,i)=>({src:'assets/gallery-'+String(i).padStart(2,'0')+'.'+'jpg',thumb:'assets/thumb-gallery-'+String(i).padStart(2,'0')+'.jpg',title:'Lens in Pocket '+String(i+1).padStart(2,'0')}));
const films=[
 ['hoysala-wide','The Art of Hoysala Dynasty'],['heritage-ready-wide','Heritage study'],
 ['sunset-ready-wide','Sunset study'],['colour-ready-wide','Colour study'],
 ['green-ready-wide','Nature study'],['train-ready-wide','Train study'],
 ['grassland','Grassland'],['valley','Valley'],['motion-ready','Motion study']
].map(([file,title])=>({src:'assets/'+file+'.mp4',title}));
const sites=[
 ['vihanya.webp','Vihanya Industrial Solutions','https://vihanyaindustrialsolutions.app/'],
 ['amazonin.webp','Amazon Ecommerce Redesign','https://ecommerceredesign.vercel.app/'],
 ['floorpulse.webp','Floorpulse','https://ganeshgaikwadportfolio1.vercel.app/'],
 ['vasool.webp','Vasool','https://ganeshgaikwadportfolio1.vercel.app/'],
 ['thumb-gallery-04.jpg','Lens in Pocket',lens]
].map(([src,title,url])=>({src:'assets/'+src,title,url}));
const box=document.querySelector('#lightbox'),large=document.querySelector('#large');
const cache=new Map();
const videoObserver=new IntersectionObserver(entries=>{
 entries.forEach(({target, isIntersecting})=>{
  if(isIntersecting&&target.isConnected){target.play().catch(()=>{});}
  else target.pause();
 });
},{rootMargin:'160px'});
function makeLink(label,url){const a=document.createElement('a');a.className='action';a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener';return a}
function build(key){
 const section=document.createElement('div');
 if(key!=='web'){
  const row=document.createElement('div');row.className='link-row category-links';
  const name=document.createElement('strong');name.textContent='Lens in Pocket';row.append(name,makeLink('Visit website ↗',lens),makeLink('View on Instagram ↗',instagram));section.append(row);
 }
 const grid=document.createElement('div');grid.className='work-grid '+key+'-grid';
 (key==='web'?sites:key==='photo'?photos:films).forEach((item,i)=>{
  const card=document.createElement('article');card.className='card';
  const info=document.createElement('div');info.className='card-info';
  const title=document.createElement('strong');title.textContent=item.title;
  const tag=document.createElement('small');tag.textContent=key==='web'?'Website':key==='photo'?'Photography':'Film';info.append(title,tag);
  if(key==='video'){
   const video=document.createElement('video');video.src=item.src;video.controls=true;video.preload='auto';video.muted=true;video.defaultMuted=true;video.loop=true;video.playsInline=true;video.setAttribute('playsinline','');videoObserver.observe(video);card.append(video,info);
  }else{
   const link=document.createElement(key==='web'?'a':'button');
   if(key==='web'){link.href=item.url;link.target='_blank';link.rel='noopener'}
   const img=document.createElement('img');img.src=item.thumb||item.src;img.alt=item.title;img.loading='lazy';img.decoding='async';
   link.append(img,info);
   if(key==='photo')link.onclick=()=>{large.src=item.src;large.alt=item.title;box.showModal()};
   card.append(link);
  }
  grid.append(card);
 });
 section.append(grid);
 if(key!=='web'){const bottom=document.createElement('div');bottom.className='link-row category-links';bottom.append(makeLink('View on Instagram ↗',instagram),makeLink('Visit Lens in Pocket ↗',lens));section.append(bottom)}
 return section;
}
function selectTab(key,focus=false){
 const index=tabs.findIndex(t=>t.dataset.tab===key);
 panel.querySelectorAll('video').forEach(v=>v.pause());
 tabs.forEach((t,i)=>{t.setAttribute('aria-selected',String(i===index));t.tabIndex=i===index?0:-1});
 indicator.classList.remove('moving'); void indicator.offsetWidth; indicator.style.transform='translateX('+index*100+'%)'; indicator.classList.add('moving');
 if(!cache.has(key))cache.set(key,build(key));
 panel.replaceChildren(cache.get(key));
 if(key==='video'){panel.querySelectorAll('video').forEach(v=>{videoObserver.unobserve(v);videoObserver.observe(v);});}
 if(focus)tabs[index].focus();
}
tabs.forEach((t,i)=>{
 t.onclick=()=>selectTab(t.dataset.tab);
 t.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const n=(i+(e.key==='ArrowRight'?1:2))%3;selectTab(tabs[n].dataset.tab,true)}};
});
document.querySelector('#close').onclick=()=>box.close();
box.onclick=e=>{if(e.target===box)box.close()};
selectTab('web');


