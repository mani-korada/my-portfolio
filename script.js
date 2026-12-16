'use strict';
(()=> {
const $=(q,root=document)=>root.querySelector(q);
const $$=(q,root=document)=>[...root.querySelectorAll(q)];
const mm=matchMedia('(prefers-reduced-motion: reduce)');
const fine=matchMedia('(pointer: fine)');
const root=document.documentElement;
const nav=$$('.top nav a');
const sections=nav.map(a=>$(a.hash));
const effects=$('#motion-control'),play=$('#scene-pause'),scene=$('#scene');
const ctx=scene.getContext('2d');
const passShell=$('.pass'), studio=$('.scene-wrap'), cable=$('.cable-stage'), bio=$('#about');
const cablePaths=$$('.cable-edge path'), cableDots=$$('.cable-pulse circle');
const cableLengths=cablePaths.map(path=>path.getTotalLength());
const chapters=$$('#skills,#projects,#experience,#contact,.source-board');
const projectArts=$$('.project-art');
const clamp=x=>Math.max(0,Math.min(1,x));
const position=(el)=>el.getBoundingClientRect();
const css=(el,vars)=>Object.entries(vars).forEach(([key,value])=>el.style.setProperty('--'+key,value));
let onScreenProjects=[];
let reduced=mm.matches,paused=false,pausedScene=false,mode=0,visible=true,frame=0,last=0,time=0,readingFrame=0;
let pointerX=0,pointerY=0,camX=0,camY=0;
try {paused=localStorage.getItem('km-effects-off')==='1';} catch {}
const motion=()=>!paused&&!reduced;
function updateEffects(){
  root.classList.toggle('paused',!motion());
  root.classList.toggle('motion',motion());
  effects.setAttribute('aria-pressed',String(paused));
  effects.textContent=paused?'Resume effects':reduced?'Effects reduced by system':'Pause effects';
  effects.disabled=reduced;
  if(!motion()) $$('.reveal.pre').forEach(el=>el.classList.remove('pre'));
  play.setAttribute('aria-pressed',String(pausedScene));
  play.textContent=pausedScene?'Play scene':'Pause scene';
  play.disabled=!motion();
  scrollFrame();
  kick();
}
$('.utility').hidden=false;
effects.addEventListener('click',()=>{paused=!paused;try{localStorage.setItem('km-effects-off',paused?'1':'0');}catch{}updateEffects()});
mm.addEventListener('change',()=>{reduced=mm.matches;updateEffects()});
play.addEventListener('click',()=>{pausedScene=!pausedScene;updateEffects()});
$('.loader').addEventListener('animationend',e=>{if(e.animationName==='loader')e.currentTarget.remove()});
if(!motion()) $('.loader').remove();
const pass=$('.pass-btn');
pass.addEventListener('click',()=>{
 const back=pass.getAttribute('aria-pressed')!=='true';
 pass.setAttribute('aria-pressed',String(back));
 pass.setAttribute('aria-label',back?'Flip back to developer pass. Focus areas: computer vision, document retrieval, delivery analytics.':'Flip developer pass to view focus areas');
 $('.pass-label').textContent=back?'FLIP BACK ↻':'CLICK TO FLIP ↻';
});
const revealed=$$('.reveal'); onScreenProjects=projectArts;
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('pre');observer.unobserve(e.target)}}),{threshold:.11});
 if(motion()) revealed.forEach(el=>{if(el.getBoundingClientRect().top>innerHeight*.94){el.classList.add('pre');observer.observe(el)}});
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)kick();else if(frame){cancelAnimationFrame(frame);frame=0;last=0}}).observe(scene);
}
function scrollFrame(){
 readingFrame=0;
 const sy=scrollY; if(sy>35) $('.loader')?.remove();
 const p=Math.min(1,sy/(Math.max(1,root.scrollHeight-innerHeight)));
 root.style.setProperty('--progress',p);
 $('.top').classList.toggle('scrolled',sy>36);
 let active=sections[0];
 sections.forEach(s=>{if(s.getBoundingClientRect().top<Math.min(innerHeight*.42,300))active=s});
 nav.forEach(a=>{if(a.hash==='#'+active.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
 if(!motion()){
  cable.classList.remove('live');cable.style.removeProperty('--pulse-opacity');return;
 }
 const vh=innerHeight, narrow=innerWidth<=700, d=position(studio);
 const passBase=position($('#home')).top+passShell.offsetTop;
 const travel=Math.max(narrow?190:324,d.top-passBase-passShell.offsetHeight*(narrow?.27:.18));
 const range=Math.min(narrow?142:250,travel*.80);
 const q=clamp(sy/range);
 const drift=1-Math.pow(1-q,1.27);
 css(root,{portrait:Math.min(100,sy*.17)+'px',pass:travel*drift+'px',
  'pass-x':(narrow?98:112)*drift+'px','pass-angle':9*drift+'deg','pass-scale':1-.22*drift});
 const arrival=clamp((vh-d.top)/vh);
 css(root,{'display-angle':(12-12*arrival)+'deg','display-y':(10*(1-arrival))+'px'});
 const wirePos=position(cable);
 const electric=clamp((vh*.91-wirePos.top)/(wirePos.height+vh*.05));
 const pulse=clamp(electric/.96);
 cable.classList.toggle('live',electric>.82);
 css(cable,{'cable-weave':(-sy*.14).toFixed(2),'pulse-opacity':electric===0||electric===1?0:Math.sin(Math.PI*electric)**.38});
 cablePaths.forEach((path,i)=>{
  const xy=path.getPointAtLength(cableLengths[i]*pulse);
  cableDots[i].setAttribute('cx',xy.x);
  cableDots[i].setAttribute('cy',xy.y);
 });
 const bioTop=position(bio).top;
 const entry=clamp((vh*.96-bioTop)/(vh*.58));
 const title=clamp((entry-.05)/.75), shot=clamp((entry-.18)/.68), copy=clamp((entry-.29)/.7);
 css(bio,{'bio-y':(1-entry)*58+'px','bio-turn':(1-entry)*13+'deg','bio-scale':.94+.06*entry,'bio-alpha':.18+.82*entry,
 'bio-title-x':(title-1)*(narrow?22:82)+'px','bio-title-y':(1-title)*35+'px',
 'bio-shot-x':(shot-1)*(narrow?24:72)+'px','bio-shot-y':(1-shot)*48+'px','bio-shot-alpha':.16+.84*shot,
 'bio-copy-x':(1-copy)*(narrow?14:65)+'px','bio-copy-y':(1-copy)*40+'px','bio-copy-alpha':.16+.84*copy});
 chapters.forEach(chapter=>{
  const r=position(chapter), progress=clamp((vh*.99-r.top)/(vh*.58));
  css(chapter,{'chapter-turn':(progress-1)*84+'deg','chapter-line':.17+.83*progress,
  'leaf-y':(progress-1)*72+'px','leaf-rotation':(progress-1)*16+'deg','section-enter':progress});
 });
 onScreenProjects.forEach((art,i)=>{
  const box=position(art); if(box.bottom<0||box.top>vh*1.1)return;
  const at=clamp((vh*.98-box.top)/(vh*.65));
  css(art,{'art-scroll':(at-1)*(i%2?-40:40)+'px','art-scroll-y':(1-at)*23+'px','art-scale':.91+.09*at});
 });
}
addEventListener('scroll',()=>{if(!readingFrame)readingFrame=requestAnimationFrame(scrollFrame)},{passive:true});
addEventListener('resize',scrollFrame,{passive:true});
$$('.project').forEach(card=>{
 const toggle=$('.project-toggle',card), tabs=$$('button',toggle);
 toggle.hidden=false;
 $('.project-stack',card).hidden=true;
 tabs.forEach(b=>b.addEventListener('click',()=>{
  const stack=b.dataset.tab==='stack';
  tabs.forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
  $('.project-overview',card).hidden=stack;$('.project-stack',card).hidden=!stack;
 }));
 card.addEventListener('pointermove',e=>{
  if(!motion()||!fine.matches)return;
  const b=card.getBoundingClientRect();
  card.style.setProperty('--card-y',(e.clientY-b.top-b.height/2)/9+'px');
 });
});
const textModes=['COMPUTER VISION · CROP DISEASE DETECTION','DOCUMENT RETRIEVAL · PDF CHATBOT','DELIVERY ANALYTICS · SHIPLENS'];
$$('[data-scene]').forEach(b=>b.addEventListener('click',()=>{
 mode=Number(b.dataset.scene);$('#scene-caption').textContent=textModes[mode];
 const target=$('#scene-shortcut'), consolePanel=$('.console');
 target.href=['#vision-project','#pdf-project','#analytics-project'][mode];
 target.textContent=['Explore crop vision ↗','Explore PDF retrieval ↗','Explore ShipLens ↗'][mode];
 consolePanel.classList.remove('scene-switch');
 if(motion()) requestAnimationFrame(()=>requestAnimationFrame(()=>consolePanel.classList.add('scene-switch')));
 $$('[data-scene]').forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
 draw();
}));
scene.addEventListener('pointermove',e=>{
 if(!motion()||!fine.matches)return;
 const r=scene.getBoundingClientRect();pointerX=(e.clientX-r.left)/r.width-.5;pointerY=(e.clientY-r.top)/r.height-.5;
});
scene.addEventListener('pointerleave',()=>{pointerX=pointerY=0});
const palette=[
 ['#a1c7ce','#405771','#142532','#8fe5ae','#395671','#244156','#192f42'],
 ['#adadd5','#3d426b','#171d3c','#b9a0ff','#454475','#353c63','#252343'],
 ['#deb194','#796177','#281c29','#ffd689','#775273','#513952','#2e283e']
];
function fract(n){return n-Math.floor(n)}
function noise(i){return fract(Math.sin(i*127.1+3.1)*43758.5453)}
const buildings=Array.from({length:110},(_,i)=>{
 const row=Math.floor(i/11),col=i%11;
 return {x:(col-5)*44+(noise(i+57)-.5)*14,z:row*55+36+noise(i+9)*15,h:18+noise(i+77)*90,w:11+noise(i+24)*26,d:15+noise(i+66)*20,i};
}).filter(o=>Math.abs(o.x)>35);
function draw(){
 if(!ctx)return;
 const r=scene.getBoundingClientRect();
 if(!r.width)return;
 const dpr=Math.min(devicePixelRatio||1,1.5), w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);
 if(scene.width!==w||scene.height!==h){scene.width=w;scene.height=h}
 const c=palette[mode],horizon=h*.43,far=h*.035;
 const sky=ctx.createLinearGradient(0,0,0,h);
 sky.addColorStop(0,c[0]);sky.addColorStop(.48,c[1]);sky.addColorStop(1,c[2]);ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
 const sunX=w*(.68+camX*.075),sunY=h*.31;
 const glow=ctx.createRadialGradient(sunX,sunY,0,sunX,sunY,w*.31);
 glow.addColorStop(0,c[3]+'9c');glow.addColorStop(1,c[3]+'00');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
 ctx.fillStyle=c[3]+'b8';ctx.beginPath();ctx.arc(sunX,sunY,h*.09,0,Math.PI*2);ctx.fill();
 const f=w*.62, tilt=camY*h*.13;
 const project=(x,y,z)=>{const p=f/(z+165);return [w/2+(x+camX*95)*p,horizon+tilt+(48-y)*p]};
 function poly(points,fill){ctx.fillStyle=fill;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
 function line(a,b,color,width){ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
 for(let i=-9;i<=9;i++)line(project(i*32,0,2),project(i*32,0,600),c[3]+'2a',1);
 for(let i=0;i<22;i++){const z=(i*27+600-(time*.067)%27)%600;line(project(-320,0,z),project(320,0,z),c[3]+'36',1)}
 const drift=(time*.046)%55;
 for(const o of buildings.slice().sort((a,b)=>b.z-a.z)){
   const z=(o.z+550-drift)%550;
   const x=o.x+Math.sin(time*.00035+o.i)*2;
   const W=o.w,Y=o.h,D=o.d;
   const a=project(x,0,z),b=project(x+W,0,z),u=project(x,Y,z),v=project(x+W,Y,z);
   const sideX=x>0?x:x+W,s=x>0?a:b,t=x>0?u:v;
   poly([u,v,project(x+W,Y,z+D),project(x,Y,z+D)],c[4]);
   poly([s,t,project(sideX,Y,z+D),project(sideX,0,z+D)],c[5]);
   poly([a,b,v,u],c[6]);
   if(o.z<380) for(let wy=8;wy<Y-3;wy+=9)for(let wx=4;wx<W-3;wx+=7){
     if(noise(wy*8+wx+o.i)<.56)continue;
     const pos=project(x+wx,wy,z-.1),s=Math.max(1,f/(z+165));
     ctx.fillStyle=c[3]+(noise(wx+wy)<.32?'ab':'43');
     ctx.fillRect(pos[0],pos[1],2.4*s,1.9*s);
   }
 }
 for(let i=0;i<30;i++){
  const zz=(noise(i+21)*550+550-time*(.03+.025*noise(i)))%550;
  const xx=(noise(i+47)-.5)*76;
  const a=project(xx,2,zz),b=project(xx,2,zz+12+noise(i)*20);
  line(a,b,c[3]+(i%5===0?'b9':'6a'),i%5===0?2:1);
 }
 const q=ctx.createLinearGradient(0,h-far,0,h);q.addColorStop(0,'#0b102000');q.addColorStop(1,'#0b102060');ctx.fillStyle=q;ctx.fillRect(0,h-far,w,far);
}
function tick(now){
 frame=0;
 if(!visible||document.hidden)return;
 if(motion()&&!pausedScene){
  if(last)time+=Math.min(now-last,42);
  camX+=(pointerX-camX)*.07;camY+=(pointerY-camY)*.07;
  draw();last=now;frame=requestAnimationFrame(tick);
 } else { last=0;draw(); }
}
function kick(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(tick)}
if('ResizeObserver' in window)new ResizeObserver(()=>{if(visible)kick()}).observe(scene);
document.addEventListener('visibilitychange',()=>{last=0;if(!document.hidden)kick()});
if(!ctx)play.hidden=true;
const terminal=$('#terminal'), cmd=$('#command'), output=$('#terminal-output');
function openTerminal(){if(!terminal.open){terminal.showModal();cmd.focus()}}
$('#terminal-open').addEventListener('click',openTerminal);
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.altKey&&e.key.toLowerCase()==='k'){e.preventDefault();if(terminal.open)terminal.close();else openTerminal()}});
function say(t){const p=document.createElement('p');p.textContent=t;output.append(p);output.scrollTop=output.scrollHeight}
$('#terminal-form').addEventListener('submit',e=>{
 e.preventDefault();const v=cmd.value.trim().toLowerCase();if(!v)return;cmd.value='';say('guest@km:~$ '+v);
 const commands={home:'#home',about:'#about',skills:'#skills',projects:'#projects',experience:'#experience',contact:'#contact'};
 if(v==='help')say('help, whoami, home, about, skills, projects, demos, experience, contact, clear, exit');
 else if(v==='whoami')say('Korada Manikanta · AI & ML Engineer · Hyderabad, India');
 else if(v==='demos'){say('Five verified live demos are linked in Projects. Crop disease detection is source-only until the trained model and inference files are available.');}
 else if(v==='clear')output.replaceChildren();
 else if(v==='exit')terminal.close();
 else if(Object.hasOwn(commands,v)){
  terminal.close();location.hash=commands[v];
  const s=$(commands[v]);s.setAttribute('tabindex','-1');s.focus({preventScroll:true});
 }else say('Unknown command. Try help.');
});
const copy=$('#copy-email'),mail=$('#email');
if(navigator.clipboard){copy.hidden=false;copy.addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText(mail.textContent);$('#copy-status').textContent='Email copied.';}
 catch{$('#copy-status').textContent='Could not copy. You can select the email address instead.';}
})}
$('#contact-form').addEventListener('submit',e=>{
 e.preventDefault();const f=new FormData(e.currentTarget);
 const lines=[String(f.get('message')),'','From: '+f.get('name'),'Reply to: '+f.get('email')];
 location.href=mail.href+'?subject='+encodeURIComponent('Portfolio inquiry')+'&body='+encodeURIComponent(lines.join('\r\n'));
});
let orbit=32;
$('.orbit-controls').hidden=false;
$$('[data-orbit]').forEach(b=>b.addEventListener('click',()=>{
 orbit+=Number(b.dataset.orbit);
 $('.orbit-world').style.setProperty('--orbit',orbit+'deg');
}));
updateEffects();
})();
