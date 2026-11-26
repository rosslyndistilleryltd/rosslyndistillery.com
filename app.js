document.documentElement.classList.add('enhanced');
const menuButton=document.querySelector('.menu-toggle'),nav=document.querySelector('nav'),header=document.querySelector('header');
function closeMenu(returnFocus=false){nav.classList.remove('open');document.body.classList.remove('menu-open');menuButton.setAttribute('aria-expanded','false');menuButton.setAttribute('aria-label','Open navigation');menuButton.textContent='☰';document.querySelector('main')?.removeAttribute('inert');document.querySelector('footer')?.removeAttribute('inert');if(returnFocus)menuButton.focus()}
menuButton?.addEventListener('click',()=>{const open=menuButton.getAttribute('aria-expanded')!=='true';if(!open){closeMenu();return}menuButton.setAttribute('aria-expanded','true');menuButton.setAttribute('aria-label','Close navigation');menuButton.textContent='×';nav.classList.add('open');document.body.classList.add('menu-open');document.querySelector('main')?.setAttribute('inert','');document.querySelector('footer')?.setAttribute('inert','');nav.querySelector('a')?.focus()});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>closeMenu()));
document.addEventListener('keydown',e=>{if(!nav.classList.contains('open'))return;if(e.key==='Escape'){closeMenu(true);return}if(e.key==='Tab'){const items=[menuButton,...nav.querySelectorAll('a')].filter(x=>x.getClientRects().length),first=items[0],last=items[items.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
addEventListener('resize',()=>{if(innerWidth>960)closeMenu()});
const syncHeaderOffset=()=>{const height=Math.ceil(header.getBoundingClientRect().height);document.documentElement.style.setProperty('--header-offset',(height+24)+'px');if(innerWidth<=720&&!header.classList.contains('scrolled')&&(scrollY===0||!document.documentElement.style.getPropertyValue('--header-resting-height')))document.documentElement.style.setProperty('--header-resting-height',height+'px')};if('ResizeObserver'in window)new ResizeObserver(syncHeaderOffset).observe(header);syncHeaderOffset();
const compactHeader=()=>header.classList.toggle('scrolled',scrollY>80);addEventListener('scroll',compactHeader,{passive:true});compactHeader();
const navLinks=[...nav.querySelectorAll('a'),...document.querySelectorAll('header .header-cta')];
if(location.pathname==='/'||location.pathname==='/index.html'){
 const sections=[...document.querySelectorAll('main>section[id],main>section[data-scroll-group]')],groups={villa:'hotel',wellness:'hotel',project:'enquiries',letter:'founder'};let scheduled=false;
 const trackSection=()=>{scheduled=false;const line=header.getBoundingClientRect().bottom+Math.min(120,innerHeight*.18);let current='home';sections.forEach(section=>{if(section.getBoundingClientRect().top<=line)current=section.dataset.scrollGroup||groups[section.id]||section.id});navLinks.forEach(a=>{const key=a.dataset.section||new URL(a.href).hash.slice(1);if(key===current)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})};
 const schedule=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(trackSection)}};
 if('IntersectionObserver'in window){const activeObserver=new IntersectionObserver(schedule,{threshold:[0,.1,.25,.5,.75,1]});sections.forEach(section=>activeObserver.observe(section))}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);addEventListener('hashchange',schedule);trackSection();
}
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
function prepareMediaMotion(){document.documentElement.classList.toggle('motion-enabled',!motionPreference.matches);const first=document.querySelector('main img');const media=[...document.querySelectorAll('main .image-frame,main .studio-panel,main .merch-photo,main .place-photo')].filter(e=>!e.contains(first)&&!e.querySelector('img[fetchpriority=high]')&&e.getBoundingClientRect().top>=innerHeight);if(motionPreference.matches||!('IntersectionObserver'in window)){media.forEach(e=>e.classList.remove('media-reveal-ready'));return}const drift=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('plate-seen');drift.unobserve(e.target)}},{threshold:.01});document.querySelectorAll('main .motion-plate').forEach(e=>drift.observe(e));const reveal=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('media-revealed');reveal.unobserve(e.target)}},{threshold:.1});for(const e of media){e.classList.add('media-reveal-ready');reveal.observe(e)}}
prepareMediaMotion();motionPreference.addEventListener('change',prepareMediaMotion);
document.querySelectorAll('.essence-rail').forEach(rail=>rail.addEventListener('keydown',e=>{if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;e.preventDefault();const card=rail.querySelector('.essence-card');rail.scrollBy({left:(e.key==='ArrowRight'?1:-1)*((card?.getBoundingClientRect().width||300)+24),behavior:motionPreference.matches?'auto':'smooth'})}));

let dialogTrigger;document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();dialogTrigger=b;document.getElementById(b.dataset.open).showModal();document.body.classList.add('modal-open')}));document.querySelectorAll('dialog').forEach(d=>{d.querySelector('.close').addEventListener('click',()=>d.close());d.addEventListener('close',()=>{document.body.classList.remove('modal-open');dialogTrigger?.focus()});d.addEventListener('click',e=>{const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()})});document.querySelectorAll('[data-enquiry]').forEach(a=>a.addEventListener('click',()=>{document.querySelector('select[name=interest]').value=a.dataset.enquiry}));

const form=document.getElementById('enquiry'),status=document.getElementById('form-status');
if(form){
const merchField=document.getElementById('enquiry-merchandise'),merchContext=document.getElementById('merchandise-context');function clearMerchandise(){merchField.value='';merchContext.hidden=true;const u=new URL(location.href);u.searchParams.delete('merchandise');history.replaceState(null,'',u)}if(merchField.value){const clear=document.createElement('button');clear.type='button';clear.textContent='Remove merchandise selection';clear.addEventListener('click',clearMerchandise);merchContext.append(clear)}
const interest=form.elements.interest,selection=form.querySelector('.select-current');const syncSelection=()=>{if(selection)selection.textContent=interest.options[interest.selectedIndex].text;document.getElementById('expression-label').hidden=interest.value!=='Whisky partnerships'};interest.addEventListener('change',()=>{syncSelection();if(interest.value!=='Merchandise and brand partnerships')clearMerchandise();if(interest.value!=='Whisky partnerships'){expressionField.value='';context.hidden=true;const u=new URL(location.href);u.searchParams.delete('expression');u.searchParams.delete('whisky');history.replaceState(null,'',u)}});syncSelection();
const expressionField=document.getElementById('enquiry-expression'),context=document.getElementById('expression-context');expressionField.addEventListener('change',()=>{clearMerchandise();context.hidden=!expressionField.value;context.textContent=expressionField.value?'Enquiry about '+expressionField.selectedOptions[0].textContent:'';if(expressionField.value){interest.value='Whisky partnerships';syncSelection()}const u=new URL(location.href);u.searchParams.delete('expression');if(expressionField.value)u.searchParams.set('whisky',expressionField.value);else u.searchParams.delete('whisky');history.replaceState(null,'',u)});
document.querySelectorAll('[data-whisky-partnership]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();form.elements.interest.value='Whisky partnerships';syncSelection();expressionField.value='';context.hidden=true;clearMerchandise();const u=new URL(location.href);u.searchParams.delete('expression');u.searchParams.set('whisky','partnership');u.hash='enquiries';history.replaceState(null,'',u);document.getElementById('enquiries').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});form.elements.name.focus({preventScroll:true})}));
function clearErrors(){form.querySelectorAll('[aria-invalid]').forEach(x=>{x.removeAttribute('aria-invalid');x.removeAttribute('aria-errormessage')});form.querySelectorAll('.field-error').forEach(x=>x.remove())}
function fieldError(field,message){field.setAttribute('aria-invalid','true');const error=document.createElement('span');error.className='field-error';error.id=field.id+'-error';error.textContent=message;field.setAttribute('aria-errormessage',error.id);field.closest('label').append(error)}
form.addEventListener('input',e=>{if(e.target.hasAttribute('aria-invalid')&&e.target.validity.valid){const id=e.target.getAttribute('aria-errormessage');document.getElementById(id)?.remove();e.target.removeAttribute('aria-invalid');e.target.removeAttribute('aria-errormessage')}});
form.addEventListener('submit',async e=>{e.preventDefault();clearErrors();if(!form.checkValidity()){form.querySelectorAll(':invalid').forEach(field=>{fieldError(field,field.name==='consent'?'Please confirm consent to handle your enquiry.':field.type==='email'?'Enter a valid email address.':'Please enter your name.')});const bad=form.querySelector(':invalid');bad?.focus();status.textContent='Please check the highlighted fields.';return}const data=Object.fromEntries(new FormData(form));data.consent=form.elements.consent.checked;const button=form.querySelector('[type=submit]');button.disabled=true;form.setAttribute('aria-busy','true');status.textContent='Sending your enquiry…';try{const r=await fetch('/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const result=await r.json();if(!r.ok)throw new Error(result.error||'Your enquiry could not be sent. Please try again.');window.dispatchEvent(new Event('rosslyn:enquiry-saved'));form.reset();expressionField.value='';context.hidden=true;clearMerchandise();const u=new URL(location.href);u.searchParams.delete('expression');u.searchParams.delete('whisky');history.replaceState(null,'',u);form.hidden=true;status.classList.add('success');status.textContent='Thank you. The Rosslyn team will be in touch.';status.focus();}catch(err){status.textContent=err.message||'We could not send your enquiry. Please try again or contact enquiries@rosslyndistillery.com.'}finally{button.disabled=false;form.removeAttribute('aria-busy')}});

}

// Native details remain readable and usable without JavaScript.
for(const details of document.querySelectorAll('details')){
 const summary=details.querySelector('summary'),body=document.createElement('div');body.className='accordion-body';
 for(const child of [...details.childNodes])if(child!==summary)body.append(child);details.append(body);
 let animation;const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 summary.setAttribute('aria-expanded',String(details.open));
 summary.addEventListener('click',event=>{event.preventDefault();const expand=summary.getAttribute('aria-expanded')!=='true';const from=details.open?body.getBoundingClientRect().height:0;animation?.cancel();summary.setAttribute('aria-expanded',String(expand));details.open=true;
  if(reduced()||!body.animate){details.open=expand;body.style.overflow='';return}
  body.style.overflow='hidden';animation=body.animate([{height:from+'px',opacity:expand?.7:1},{height:(expand?body.scrollHeight:0)+'px',opacity:expand?1:.7}],{duration:250,easing:'ease',fill:'both'});
  animation.onfinish=()=>{details.open=expand;animation.cancel();body.style.overflow='';animation=null};
 });
 details.addEventListener('toggle',()=>{if(!animation)summary.setAttribute('aria-expanded',String(details.open))});
}
const backTopLinks=[...document.querySelectorAll('[data-back-top]')];
function syncBackTop(){const hero=document.querySelector('.hero')||document.querySelector('main>section');const visible=!!hero&&hero.getBoundingClientRect().bottom<=header.getBoundingClientRect().bottom;backTopLinks.forEach(link=>link.hidden=!visible)}
addEventListener('scroll',syncBackTop,{passive:true});addEventListener('resize',syncBackTop);syncBackTop();

// This measured layout affects only map labels; all geography stays fixed.
function layoutRoslinMap(svg){
 const view=svg.viewBox.baseVal,bounds=svg.getBoundingClientRect(),scale=bounds.width/view.width;
 if(!scale)return;
 const narrow=innerWidth<=480,fontPixels=innerWidth>=1024?14:12;
 const labels=[...svg.querySelectorAll('[data-place-label]')],circles=[...svg.querySelectorAll('[data-map-place]')];
 circles.forEach(c=>c.style.display=narrow&&['North Berwick','Melrose'].includes(c.dataset.mapPlace)?'none':'');
 const points=circles.filter(c=>c.style.display!=='none').map(c=>({name:c.dataset.mapPlace,x:(+c.getAttribute('cx')-view.x)*scale,y:(+c.getAttribute('cy')-view.y)*scale,r:+c.getAttribute('r')*scale}));
 const coast=[...svg.querySelector('.map-land').getAttribute('d').matchAll(/[ML](-?[\d.]+),(-?[\d.]+)/g)].map(m=>[(+m[1]-view.x)*scale,(+m[2]-view.y)*scale]);
 const intersects=(a,b,pad=1.5)=>a.x<b.x+b.w+pad&&a.x+a.w+pad>b.x&&a.y<b.y+b.h+pad&&a.y+a.h+pad>b.y;
 const distance=(r,p)=>Math.hypot(Math.max(r.x-p.x,0,p.x-r.x-r.w),Math.max(r.y-p.y,0,p.y-r.y-r.h));
 const segmentHit=(r,a,b)=>{let lo=0,hi=1;const dx=b[0]-a[0],dy=b[1]-a[1];for(const [p,q]of[[-dx,a[0]-r.x],[dx,r.x+r.w-a[0]],[-dy,a[1]-r.y],[dy,r.y+r.h-a[1]]]){if(Math.abs(p)<1e-9){if(q<0)return false}else{const t=q/p;if(p<0)lo=Math.max(lo,t);else hi=Math.min(hi,t);if(lo>hi)return false}}return true};
 const onCoast=r=>coast.some((p,i)=>i&&segmentHit({x:r.x-.75,y:r.y-.75,w:r.w+1.5,h:r.h+1.5},coast[i-1],p));
 const setPosition=(el,r,metric)=>{const x=view.x+r.x/scale,y=view.y+r.y/scale-metric.y;el.setAttribute('x',x);el.setAttribute('y',y);el.querySelectorAll('tspan').forEach(t=>t.setAttribute('x',x))};
 const reserved=[];
 // Bearing 120 degrees is four o'clock; the unchanged ring has 120 segments.
 for(const el of svg.querySelectorAll('[data-ring-label]')){
  el.style.fontSize=(11/scale)+'px';el.setAttribute('x',0);el.setAttribute('y',0);
  const metric=el.getBBox(),path=svg.querySelector('[data-ring-miles="'+el.dataset.ringLabel+'"]'),v=[...path.getAttribute('d').matchAll(/[ML](-?[\d.]+),(-?[\d.]+)/g)],p=v[40],r={x:(+p[1]-view.x)*scale-metric.width*scale/2,y:(+p[2]-view.y)*scale-metric.height*scale/2,w:metric.width*scale,h:metric.height*scale};
  setPosition(el,r,metric);reserved.push(r);
 }
 const items=[];
 for(const el of labels){
  const hidden=narrow&&['North Berwick','Melrose'].includes(el.dataset.placeLabel);el.style.display=hidden?'none':'';
  const line=svg.querySelector('[data-place-leader="'+el.dataset.placeLabel+'"]');line.setAttribute('hidden','');if(hidden)continue;
  if(el.dataset.placeLabel==='Edinburgh Airport'){const split=true;el.dataset.airportLines=split?'2':'1';el.innerHTML=split?'<tspan x="0" dy="0">Edinburgh </tspan><tspan x="0" dy="1.2em">Airport</tspan>':'Edinburgh Airport'}
  el.style.fontSize=(fontPixels/scale)+'px';el.setAttribute('x',0);el.setAttribute('y',0);el.querySelectorAll('tspan').forEach(t=>t.setAttribute('x',0));
  const metric=el.getBBox(),p=points.find(p=>p.name===el.dataset.placeLabel);items.push({el,p,line,metric,w:metric.width*scale,h:metric.height*scale,candidates:[]});
 }
 const order=['Roslin','Edinburgh Airport','Edinburgh','Stirling','Glasgow','Perth','St Andrews','Peebles','North Berwick','Melrose'];items.sort((a,b)=>order.indexOf(a.p.name)-order.indexOf(b.p.name));
 for(const item of items){
  const {p,w,h}=item,raw=[],gaps=[2,3,4,6,8,12,16,18,22,28,34,40];
  const add=(x,y,side)=>{const r={x,y,w,h,side},d=distance(r,p);if(d>40.001||x<2||y<2||x+w>bounds.width-2||y+h>bounds.height-2)return;if(points.some(dot=>distance(r,dot)<dot.r+1.5))return;if(reserved.some(b=>intersects(r,b)))return;r.distance=d;r.crossesCoast=onCoast(r);raw.push(r)};
  if(p.name==='Edinburgh Airport'){
   for(const gy of gaps)for(const gx of [-8,-6,-4,-2,0,...gaps])if(Math.hypot(Math.max(0,gx),gy)<=40)add(p.x-w-gx,p.y-h-gy,'upper-left');
  }else if(p.name==='Roslin'){
   for(const y of [p.y-h*.75,p.y-h/2,p.y+2,p.y-h-2])for(const g of gaps)add(p.x+g,y,'right');
  }else{
   for(const g of gaps){add(p.x+g,p.y-h/2,'right');add(p.x-w-g,p.y-h/2,'left');add(p.x-w/2,p.y-h-g,'top');add(p.x-w/2,p.y+g,'bottom')}
   for(const shift of [-h*.75,h*.75,-h*1.5,h*1.5])for(const g of gaps){add(p.x+g,p.y-h/2+shift,'right');add(p.x-w-g,p.y-h/2+shift,'left')}
  }
  item.candidates=raw.filter(r=>!r.crossesCoast||p.name==='Stirling').sort((a,b)=>(a.distance>18)-(b.distance>18)||a.distance-b.distance||Number(a.crossesCoast)-Number(b.crossesCoast));
  // Roslin has a mandatory right-side position; its halo preserves readability
  // if the narrow map leaves no coastline-clear position within forty pixels.
  if(!item.candidates.length&&['Roslin','Edinburgh Airport'].includes(p.name))item.candidates=raw;
 }
 let steps=0;const placed=[];
 function solve(i){if(i===items.length)return true;if(++steps>30000)return false;for(const r of items[i].candidates){if(placed.some(b=>intersects(r,b)))continue;placed.push(r);if(solve(i+1))return true;placed.pop()}return false}
 const solved=solve(0);svg.dataset.labelLayout=solved?'clear':'constrained';svg.dataset.labelLayoutSteps=steps;
 if(!solved){placed.length=0;for(const item of items){const r=item.candidates.find(r=>!placed.some(b=>intersects(r,b)))||item.candidates[0]||{x:item.p.x+6,y:item.p.y-item.h/2,w:item.w,h:item.h,distance:6,crossesCoast:true};placed.push(r)}}
 items.forEach((item,i)=>{const r=placed[i],{el,p,line,metric}=item;setPosition(el,r,metric);el.dataset.dotDistance=r.distance.toFixed(3);el.dataset.coastlineCrossing=String(r.crossesCoast);el.classList.toggle('map-coast-halo',r.crossesCoast);el.dataset.labelSide=r.side||'right';if(r.distance>18){const end={x:Math.max(r.x,Math.min(p.x,r.x+r.w)),y:Math.max(r.y,Math.min(p.y,r.y+r.h))};line.setAttribute('x2',view.x+end.x/scale);line.setAttribute('y2',view.y+end.y/scale);line.removeAttribute('hidden');line.dataset.length=Math.hypot(end.x-p.x,end.y-p.y).toFixed(3)}else line.dataset.length='0'});
 // Persist native getBBox evidence for regression checks without affecting UI.
 const boxes=[...svg.querySelectorAll('[data-place-label],[data-ring-label]')].filter(el=>getComputedStyle(el).display!=='none').map(el=>{const b=el.getBBox();return {name:el.dataset.placeLabel||el.textContent,x:(b.x-view.x)*scale,y:(b.y-view.y)*scale,w:b.width*scale,h:b.height*scale,distance:+el.dataset.dotDistance||0,coastlineCrossing:el.dataset.coastlineCrossing==='true'}});
 const dots=circles.filter(el=>getComputedStyle(el).display!=='none').map(el=>{const b=el.getBBox();return {name:el.dataset.mapPlace,x:(b.x-view.x)*scale,y:(b.y-view.y)*scale,w:b.width*scale,h:b.height*scale}}),overlaps=[];
 boxes.forEach((a,i)=>{boxes.slice(i+1).forEach(b=>{if(intersects(a,b,0))overlaps.push([a.name,b.name])})});
 const dotOverlaps=[];boxes.forEach(a=>dots.forEach(b=>{if(intersects(a,b,0))dotOverlaps.push([a.name,b.name])}));
 svg.dataset.mapFrame=JSON.stringify({viewBox:[view.x,view.y,view.width,view.height],marginFraction:.04});
 svg.dataset.labelMeasurements=JSON.stringify({method:'native SVG getBBox scaled to CSS pixels',boxes,dots,labelOverlaps:overlaps,labelDotOverlaps:dotOverlaps});
}
for(const map of document.querySelectorAll('.geographic-map svg')){
 const update=()=>layoutRoslinMap(map);update();document.fonts?.ready.then(update);
 if('ResizeObserver'in window)new ResizeObserver(update).observe(map);else addEventListener('resize',update);
}

// Resolve incoming chapter links after fonts and the compact header settle.
// Never move a visitor who has already begun interacting with the page.
if(location.hash && location.hash!=='#privacy'){
 let userMoved=false;
 const noteInteraction=()=>{userMoved=true};
 for(const event of ['wheel','touchstart','pointerdown','keydown'])addEventListener(event,noteInteraction,{once:true,passive:true});
 const alignIncomingChapter=async()=>{
  await Promise.resolve(document.fonts?.ready);
  let id;try{id=decodeURIComponent(location.hash.slice(1))}catch{return}
  const target=document.getElementById(id);if(!target||target.tagName==='DIALOG')return;
  for(let pass=0;pass<2;pass++){
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
   await Promise.allSettled((header.getAnimations?.({subtree:true})||[]).map(animation=>animation.finished));
   if(userMoved)return;
   const root=document.documentElement,old=root.style.scrollBehavior;root.style.scrollBehavior='auto';
   window.scrollTo({top:Math.max(0,scrollY+target.getBoundingClientRect().top-header.getBoundingClientRect().height-24),behavior:'instant'});
   root.style.scrollBehavior=old;
  }
 };
 if(document.readyState==='complete')alignIncomingChapter();else addEventListener('load',alignIncomingChapter,{once:true});
}
