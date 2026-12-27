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
 ['amazonin.webp','Amazon Ecommerce Redesign','https://ecommerceredesign.vercel.app/','https://www.behance.net/gallery/259922215/Amazonin-Redesigned-A-calmer-way-to-shop'],
 ['floorpulse.webp','FloorPulse','https://floorpulseweb.vercel.app/#home','https://www.behance.net/gallery/258849165/FloorPulse-Every-breakdown-in-rupees'],
 ['vasool.webp','Vasool','https://vasoolapp.vercel.app/index.html','https://www.behance.net/gallery/258633099/Vasool-B2B-Collections-App-UX-Case-Study'],
 ['https://ganeshgaikwadportfolio1.vercel.app/public/assets/aura-skin-lab.webp','AURA Skin Lab','https://brandidentity-iota.vercel.app/','https://www.behance.net/gallery/260053631/AURA-Skin-Lab-Brand-Identity-UXUI'],
 ['thumb-gallery-04.jpg','Lens in Pocket',lens]
].map(([src,title,url,caseStudy])=>({src:src.startsWith('https://')?src:'assets/'+src,title,url,caseStudy}));
const webDimensions=[[1200,750],[1200,675],[1200,939],[1200,693],[1440,810],[900,615]];
const photoDimensions=[[900,506],[900,506],[900,795],[900,506],[900,615],[640,900],[900,615],[606,900],[638,900],[638,900],[900,506],[900,506],[638,900],[638,900],[507,900],[506,900],[675,900],[675,900],[900,615],[675,900],[900,615],[638,900],[638,900],[900,506],[638,900],[638,900],[675,900],[675,900],[638,900],[638,900],[506,900],[506,900]];
const box=document.querySelector('#lightbox'),large=document.querySelector('#large');
const projectDialog=document.createElement('dialog');
projectDialog.className='project-dialog';projectDialog.id='studio-project-dialog';
projectDialog.setAttribute('aria-labelledby','studio-project-title');
projectDialog.innerHTML='<button type="button" class="project-dialog-close" aria-label="Close project options">×</button><p class="project-dialog-label">PROJECT LINKS</p><h2 id="studio-project-title"></h2><p>Choose where you’d like to go.</p><div class="project-dialog-actions"><a class="project-dialog-live" target="_blank" rel="noopener noreferrer">View live website ↗</a><a class="project-dialog-case" target="_blank" rel="noopener noreferrer">View Behance case study ↗</a></div>';
document.body.append(projectDialog);
let projectTrigger=null;
function openProject(item,trigger){
 projectTrigger=trigger;
 projectDialog.querySelector('#studio-project-title').textContent=item.title;
 projectDialog.querySelector('.project-dialog-live').href=item.url;
 projectDialog.querySelector('.project-dialog-case').href=item.caseStudy;
 projectDialog.showModal();
}
projectDialog.querySelector('.project-dialog-close').onclick=()=>projectDialog.close();
projectDialog.addEventListener('click',e=>{if(e.target!==projectDialog)return;const r=projectDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)projectDialog.close()});
projectDialog.addEventListener('close',()=>{if(projectTrigger?.isConnected)projectTrigger.focus();projectTrigger=null});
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
   const isProject=key==='web'&&!!item.caseStudy;
   const link=document.createElement(key==='web'&&!isProject?'a':'button');
   if (isProject){link.type='button';link.setAttribute('aria-haspopup','dialog');link.setAttribute('aria-label',item.title+' — choose live website or Behance');link.onclick=()=>openProject(item,link)}
   else if(key==='web'){link.href=item.url;link.target='_blank';link.rel='noopener'}
   const img=document.createElement('img');img.src=item.thumb||item.src;img.alt=item.title;img.loading='lazy';img.decoding='async';const size=(key==='web'?webDimensions:photoDimensions)[i];if(size){img.width=size[0];img.height=size[1];img.style.setProperty('--media-ratio',size[0]+' / '+size[1]);}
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


