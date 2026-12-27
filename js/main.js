(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const en=document.documentElement.lang==='en',L=(f,e)=>en?e:f;
const fa=n=>Number(n).toLocaleString(en?'en-US':'fa-IR');
$('#year').textContent=new Date().toLocaleDateString(document.documentElement.lang==='en'?'en-US':'fa-IR',{year:'numeric'});

/* header, progress, active link */
const header=$('#header'),prog=$('#progress'),links=$$('.nav a[href^="#"]');
const secs=links.map(a=>$(a.getAttribute('href'))).filter(Boolean);
const onScroll=()=>{const y=scrollY,h=document.documentElement.scrollHeight-innerHeight;
header.classList.toggle('scrolled',y>30);prog.style.width=(h>0?y/h*100:0)+'%';
let cur=null;secs.forEach(s=>{if(s.offsetTop-140<=y)cur=s.id});
links.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+cur))};
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* mobile menu */
const burger=$('#burger'),nav=$('#nav');
const closeMenu=()=>{nav.classList.remove('open');burger.setAttribute('aria-expanded','false')};
burger.addEventListener('click',()=>{const o=nav.classList.toggle('open');burger.setAttribute('aria-expanded',o)});
nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();burger.focus()}});
document.addEventListener('click',e=>{if(!e.target.closest('#nav,#burger'))closeMenu()});

/* typing effect */
const words=en?['web designer','front-end developer','Python programmer','builder of smooth experiences']:['طراح وب','توسعه‌دهنده فرانت‌اند','برنامه‌نویس Python','سازنده تجربه‌های روان'],el=$('#typed');
if(reduce){el.textContent=words[0]}else{let w=0,c=0,del=false;(function t(){const s=words[w];
el.textContent=s.slice(0,c);
if(!del&&c<s.length){c++;setTimeout(t,95)}else if(!del){del=true;setTimeout(t,1600)}
else if(c>0){c--;setTimeout(t,45)}else{del=false;w=(w+1)%words.length;setTimeout(t,300)}})()}

/* reveal + counters */
const revealNodes=$$('.reveal');
if('IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting)return;
    const n=e.target;n.classList.add('in');io.unobserve(n);
    setTimeout(()=>{n.classList.remove('reveal');n.style.transitionDelay=''},1200);
  }),{threshold:.12});
  revealNodes.forEach((n,i)=>{n.style.transitionDelay=(i%4)*90+'ms';io.observe(n)});
}else{
  revealNodes.forEach(n=>n.classList.add('in'));
}
const counters=$$('[data-count]');
const countUp=b=>{
  const to=Number(b.dataset.count),suf=b.dataset.suffix||'';
  if(!Number.isFinite(to)){b.textContent='0'+suf;return}
  if(reduce||!('requestAnimationFrame' in window)){b.textContent=fa(to)+suf;return}
  const t0=performance.now();
  (function f(t){const p=Math.min((t-t0)/1500,1);b.textContent=fa(Math.round(to*(1-Math.pow(1-p,3))))+suf;if(p<1)requestAnimationFrame(f)})(t0);
};
if('IntersectionObserver' in window){
  const cio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;cio.unobserve(e.target);countUp(e.target)}),{threshold:.6});
  counters.forEach(n=>cio.observe(n));
}else counters.forEach(countUp);

/* 3D tilt (pointer devices only) */
if(!reduce&&matchMedia('(hover:hover)').matches){
$$('.tilt').forEach(c=>{c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
c.style.transform=`perspective(900px) rotateY(${x*10}deg) rotateX(${-y*10}deg) translateY(-4px)`});
c.addEventListener('pointerleave',()=>{c.style.transform=''})})}

/* particle network background — adaptive, throttled and paused in hidden tabs */
(()=>{
  if(reduce)return;
  const cv=$('#bg'),ctx=cv?.getContext('2d');
  if(!cv||!ctx)return;
  let W=0,H=0,particles=[],mouse={x:-999,y:-999},raf=0,lastFrame=0;
  const lowPower=matchMedia('(max-width: 700px)').matches || (navigator.deviceMemory||4)<=4;
  const frameInterval=1000/30;
  let lastW=0;
  const resize=()=>{
    const d=Math.min(devicePixelRatio||1,1.5);
    const same=innerWidth===lastW;lastW=W=innerWidth;H=innerHeight;cv.width=Math.round(W*d);cv.height=Math.round(H*d);
    ctx.setTransform(d,0,0,d,0,0);
    if(same)return;
    const count=Math.min(lowPower?24:46,Math.max(14,Math.floor(W/(lowPower?28:22))));
    particles=Array.from({length:count},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.32,vy:(Math.random()-.5)*.32}));
  };
  const draw=now=>{
    if(document.hidden){raf=0;return;}
    if(now-lastFrame<frameInterval){raf=requestAnimationFrame(draw);return;}
    lastFrame=now;ctx.clearRect(0,0,W,H);
    particles.forEach((p,i)=>{
      p.x+=p.vx;p.y+=p.vy;
      if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;
      ctx.fillStyle='rgba(245,199,107,.8)';ctx.beginPath();ctx.arc(p.x,p.y,1.5,0,Math.PI*2);ctx.fill();
      for(let j=i+1;j<particles.length;j++){
        const q=particles[j],dx=p.x-q.x,dy=p.y-q.y,dist=dx*dx+dy*dy;
        if(dist<10000){ctx.strokeStyle=`rgba(139,116,255,${.14*(1-dist/10000)})`;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();}
      }
      const dx=p.x-mouse.x,dy=p.y-mouse.y;
      if(dx*dx+dy*dy<16000){ctx.strokeStyle='rgba(251,191,36,.28)';ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(mouse.x,mouse.y);ctx.stroke();}
    });
    raf=requestAnimationFrame(draw);
  };
  const start=()=>{if(!document.hidden&&!raf){lastFrame=0;raf=requestAnimationFrame(draw);}};
  const stop=()=>{if(raf){cancelAnimationFrame(raf);raf=0;}};
  addEventListener('resize',resize,{passive:true});
  addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY},{passive:true});
  document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
  resize();start();
})();

/* contact form -> WhatsApp or SMS */
const contactForm=$('#form');
if(contactForm)contactForm.addEventListener('submit',e=>{
  e.preventDefault();
  const f=e.currentTarget,s=$('#status'),d=new FormData(f);
  const get=k=>String(d.get(k)||'').trim();
  const name=get('name'),contact=get('contact'),msg=get('msg');
  if(!name||!contact||!msg){['name','contact','msg'].forEach(k=>f.elements[k].setAttribute('aria-invalid',!get(k)));f.elements[!name?'name':!contact?'contact':'msg'].focus();if(s)s.textContent=L('لطفاً همه فیلدها را کامل کنید.','Please fill in all fields.');return}
  ['name','contact','msg'].forEach(k=>f.elements[k].removeAttribute('aria-invalid'));
  const text=encodeURIComponent(msg+'\n\n'+name+'\n'+L('راه تماس: ','Contact: ')+contact);
  if(e.submitter?.value==='sms'){
    if(s)s.textContent=L('برنامه پیامک باز می‌شود؛ دکمه ارسال را بزنید. اگر باز نشد (مثلاً در کامپیوتر)، از واتساپ استفاده کنید.','Your SMS app will open; press send there. If nothing happens (e.g. on a computer), use WhatsApp.');
    const ios=/iPad|iPhone|iPod/.test(navigator.userAgent);
    location.href='sms:+989106729739'+(ios?'&':'?')+'body='+text;
  }else{
    if(s)s.textContent=L('واتساپ باز می‌شود؛ دکمه ارسال را بزنید. اگر باز نشد، از لینک واتساپ بخش تماس استفاده کنید.','WhatsApp will open; press send there. If it does not, use the WhatsApp link in the contact section.');
    const link=Object.assign(document.createElement('a'),{href:'https://wa.me/989106729739?text='+text,target:'_blank',rel:'noopener noreferrer'});
    document.body.append(link);link.click();link.remove();
  }
});

/* live CSS lab */
const demo=$('#demo'),lab=()=>{const r=$('#rad').value,g=$('#glow').value,u=$('#hue').value,
css={'border-radius':r+'px','box-shadow':`0 0 ${g}px hsl(${u} 90% 60%)`,'border':`2px solid hsl(${u} 90% 70%)`};
for(const k in css)demo.style.setProperty(k,css[k]);
$('#code').textContent='.card {\n'+Object.entries(css).map(([k,v])=>`  ${k}: ${v};`).join('\n')+'\n}'};
if(demo&&$('#rad')&&$('#glow')&&$('#hue')&&$('#code')){
  ['#rad','#glow','#hue'].forEach(i=>$(i).addEventListener('input',lab));lab();
}

/* sorting visualizer */
const box=$('#sort'),run=$('#run'),mix=$('#mix'),st=$('#sortStatus'),wait=ms=>new Promise(r=>setTimeout(r,ms));
const shuffle=()=>{box.innerHTML=Array.from({length:14},()=>`<i style="height:${10+Math.random()*90|0}%"></i>`).join('');st.textContent=L('آماده مرتب‌سازی','Ready to sort')};
if(box&&run&&mix&&st){
  mix.addEventListener('click',shuffle);shuffle();
  run.addEventListener('click',async()=>{
    run.disabled=mix.disabled=true;
    try{
      const b=[...box.children],v=x=>parseInt(x.style.height,10)||0;let n=0;
      for(let i=b.length-1;i>0;i--){
        for(let k=0;k<i;k++){
          const x=b[k],y=b[k+1];x.className=y.className='on';
          if(v(x)>v(y)){[x.style.height,y.style.height]=[y.style.height,x.style.height];st.textContent=L('تعداد جابه‌جایی: ','Swaps: ')+fa(++n)}
          if(!reduce)await wait(60);
          x.className=y.className='';
        }
        b[i].className='done';
      }
      if(b[0])b[0].className='done';
      st.textContent=L('مرتب شد با ','Sorted with ')+fa(n)+L(' جابه‌جایی',' swaps');
    }finally{run.disabled=mix.disabled=false}
  });
}

/* cursor spotlight */
$$('.card,.project').forEach(c=>c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--x',e.clientX-r.left+'px');c.style.setProperty('--y',e.clientY-r.top+'px')}));
})();

/* light / dark theme */
(()=>{const d=document.documentElement,btn=document.getElementById('theme');
const apply=t=>{d.dataset.theme=t;document.querySelector('meta[name=theme-color]')?.setAttribute('content',t==='light'?'#fbf7ee':'#07071a');btn?.setAttribute('aria-pressed',t==='light')};
apply(d.dataset.theme||'dark');
btn?.addEventListener('click',()=>{const t=d.dataset.theme==='light'?'dark':'light';apply(t);try{localStorage.setItem('theme',t)}catch(e){}})})();

/* clock, date, greeting, share */
(()=>{const en=document.documentElement.lang==='en',hero=document.querySelector('.hero h1');if(!hero)return;
const bar=document.createElement('div');bar.className='widgets';
bar.innerHTML='<span></span><time dir="ltr"></time><span></span><button type="button"></button><button type="button"></button>';
hero.before(bar);
const [hello,clock,date,share,copy]=bar.children,loc=en?'en-US':'fa-IR',tz='Asia/Tehran';
const T={s:en?'Share':'اشتراک‌گذاری',c:en?'Copy phone':'کپی شماره',ok:en?'Copied ✓':'کپی شد ✓',no:en?'Copy failed':'کپی نشد'};
share.textContent=T.s;copy.textContent=T.c;
const tick=()=>{const n=new Date(),h=+new Intl.DateTimeFormat('en-GB',{timeZone:tz,hour:'2-digit',hourCycle:'h23'}).format(n);
const g=h>=5&&h<12?['صبح بخیر','Good morning']:h>=12&&h<17?['روز بخیر','Good afternoon']:h>=17&&h<21?['عصر بخیر','Good evening']:['شب بخیر','Good night'];
hello.textContent=g[en?1:0];
clock.textContent=(en?'Tehran ':'تهران ')+new Intl.DateTimeFormat(loc,{timeZone:tz,hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(n);clock.dir=en?'ltr':'rtl';
const f=new Intl.DateTimeFormat(loc,{timeZone:tz,weekday:'long',day:'numeric',month:'long',year:'numeric'}),P=Object.fromEntries(f.formatToParts(n).map(x=>[x.type,x.value]));
date.textContent=en?f.format(n):`${P.weekday} ${P.day} ${P.month} ${P.year}`;date.dir=en?'ltr':'rtl'};
tick();setInterval(tick,1000);
const legacy=text=>{const a=Object.assign(document.createElement('textarea'),{value:text,readOnly:true});a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();a.setSelectionRange(0,text.length);let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();return ok};
const put=async(btn,text,label)=>{let ok=false;try{await navigator.clipboard.writeText(text);ok=true}catch(e){ok=legacy(text)}
btn.textContent=ok?T.ok:text;setTimeout(()=>btn.textContent=label,ok?1800:8000)};
copy.addEventListener('click',()=>put(copy,'09106729739',T.c));
share.addEventListener('click',()=>{if(navigator.share)navigator.share({title:document.title,url:location.href}).catch(()=>{});else put(share,location.href,T.s)})})();

/* availability, accent colour, quick search (Ctrl+K) */
(()=>{const d=document.documentElement,en=d.lang==='en',L=(f,e)=>en?e:f,bar=document.querySelector('.widgets');
const make=(tag,cls,text)=>Object.assign(document.createElement(tag),{className:cls||'',textContent:text||''});
const store=c=>{d.dataset.accent=c;try{localStorage.setItem('accent',c)}catch(e){}};
try{d.dataset.accent=localStorage.getItem('accent')||'gold'}catch(e){d.dataset.accent='gold'}
if(!bar)return;
const status=make('span','avail');bar.append(status);
const check=()=>{const h=+new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tehran',hour:'2-digit',hourCycle:'h23'}).format(new Date()),on=h>=10&&h<22;
status.classList.toggle('on',on);status.textContent=on?L('الان در دسترسم','Available now'):L('پاسخ‌گویی از ۱۰ تا ۲۲','Replies 10:00–22:00 (Tehran)')};
check();setInterval(check,30000);
const colors=[['gold',L('طلایی','Gold')],['blue',L('آبی','Blue')],['violet',L('بنفش','Violet')]];
colors.forEach(([c,name])=>{const b=make('button','swatch '+c);b.type='button';b.title=name;b.setAttribute('aria-label',L('رنگ ','Color: ')+name);b.onclick=()=>store(c);bar.append(b)});

const dlg=make('dialog','palette'),input=make('input'),list=make('div');
input.type='search';input.placeholder=L('جست‌وجوی سریع...','Quick search...');input.setAttribute('aria-label',input.placeholder);
dlg.append(input,list);document.body.append(dlg);
const items=[...document.querySelectorAll('.nav a[href^="#"]')].map(a=>[a.textContent.trim(),()=>{location.hash=a.hash}])
.concat([[L('تغییر تم روشن و تاریک','Toggle theme'),()=>document.getElementById('theme').click()],[L('English version','نسخه فارسی'),()=>document.querySelector('.lang').click()]],
colors.map(([c,n])=>[L('رنگ ','Color: ')+n,()=>store(c)]));
const render=()=>{list.replaceChildren(...items.filter(i=>i[0].toLowerCase().includes(input.value.trim().toLowerCase())).map(([t,run])=>{const b=make('button','',t);b.type='button';b.onclick=()=>{dlg.close();run()};return b}))};
const open=()=>{if(dlg.open)return dlg.close();input.value='';render();dlg.showModal();input.focus()};
input.oninput=render;
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
dlg.addEventListener('keydown',e=>{const b=[...list.children],i=b.indexOf(document.activeElement);
if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();b[(i+(e.key==='ArrowDown'?1:i<0?0:-1)+b.length)%b.length]?.focus()}
else if(e.key==='Enter'&&document.activeElement===input){e.preventDefault();b[0]?.click()}});
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.code==='KeyK'){e.preventDefault();open()}});
const k=make('button','',L('جست‌وجو','Search'));k.type='button';k.className='find';k.title='Ctrl+K';k.onclick=open;bar.append(k)})();

/* arrange hero widgets into a panel */
(()=>{const w=document.querySelector('.widgets'),cta=w&&w.parentElement.querySelector('.cta');if(!cta)return;
const [hello,clock,date,share,copy]=w.children,status=w.querySelector('.avail'),find=w.querySelector('.find'),dots=[...w.querySelectorAll('.swatch')];
const box=(c,...kids)=>{const e=document.createElement('div');e.className=c;e.append(...kids);return e};
const label=document.createElement('small');label.textContent=document.documentElement.lang==='en'?'Site colour':'رنگ سایت';
hello.className='hello';clock.className='clock';date.className='date';share.className='share';copy.className='copy';
w.classList.add('panel');w.replaceChildren(box('p-top',hello,status),clock,date,box('p-actions',share,copy,find),box('p-colors',label,...dots));
cta.after(w)})();
