(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();// 5 seconds at 60 fps. Every sample is a keyframe so reverse seeks cost the same as forward seeks.
{
  const clip = document.getElementById('heroFilm');
  const hero = document.getElementById('hero');
  const copy = document.getElementById('heroCopy');
  const hint = document.getElementById('scrollHint');
  const progress = document.getElementById('progressBar');
  const revealCopy = document.getElementById('revealCopy');
  const top = document.getElementById('backToTop');
  const nav = document.getElementById('nav');
  const loader = document.getElementById('loader');
  const bar = document.getElementById('loaderBar');
  const label = document.getElementById('loaderPercent');
  const clamp = value => Math.max(0, Math.min(1, value));
  const fps = 60;
  let target = 0;
  let pending = 0;
  let released = false;

  function loaded() {
    if (released) return;
    released = true;
    bar.style.width = '100%';
    label.textContent = '100%';
    document.body.classList.add('loaded');
    setTimeout(() => loader.classList.add('hidden'), 160);
  }

  // Coalesce wheel/touch events while a seek is running. Always finish on the newest target.
  function seek() {
    if (clip.error || clip.seeking || clip.readyState < 1 || !Number.isFinite(clip.duration)) return;
    const last = Math.max(0, Math.round(clip.duration * fps) - 1);
    const seconds = Math.round(target * last) / fps;
    if (Math.abs(seconds - clip.currentTime) > 0.4 / fps) clip.currentTime = seconds;
  }

  function update() {
    pending = 0;
    const travel = Math.max(1, hero.offsetHeight - window.innerHeight);
    const p = clamp(-hero.getBoundingClientRect().top / travel);
    target = clamp(p / 0.8);
    seek();
    progress.style.width = (p * 100) + '%';
    const fade = clamp((target - 0.065) / 0.245);
    copy.style.opacity = String(1 - fade);
    copy.style.transform = 'translateY(' + (-72 * fade) + 'px)';
    hint.style.opacity = String(Math.max(0, 1 - target * 14));
    nav.classList.toggle('solid', window.scrollY > 80);
    top?.classList.toggle('visible', window.scrollY > window.innerHeight * 0.72);
    // reveal-feather.js owns the central mask.
    const phase = clamp((p - .568) / .213);
    const reveal = phase * phase * (3 - 2 * phase);
    revealCopy.style.opacity = String(reveal);
    revealCopy.style.transform = 'translateY(' + (15 * (1 - reveal)) + 'px) scale(' + (.96 + .04*reveal) + ')';
  }
  function schedule() {
    if (!pending) pending = requestAnimationFrame(update);
  }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule, {passive:true});
  window.addEventListener('pageshow', schedule);
  document.addEventListener('visibilitychange', schedule);
  top?.addEventListener('click', () => window.scrollTo({
    top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  }));
  clip.addEventListener('seeked', seek);
  clip.addEventListener('loadedmetadata', seek);
  clip.addEventListener('loadeddata', () => { loaded(); seek(); });
  clip.addEventListener('error', () => {
    clip.style.visibility = 'hidden';
    loaded();
  });
  // A single local media buffer keeps every frame seekable even on hosts without byte ranges.
  const url = clip.dataset.src;
  const abort = new AbortController();
  const timeout = setTimeout(() => abort.abort(), 15000);
  fetch(url, {signal: abort.signal}).then(async response => {
    if (!response.ok) throw new Error('Film unavailable');
    const size = Number(response.headers.get('content-length'));
    if (!response.body || !size) return response.blob();
    const reader = response.body.getReader();
    const chunks = [];
    let received = 0;
    while (true) {
      const {value, done} = await reader.read();
      if (done) break;
      chunks.push(value);
      received += value.byteLength;
      if (!released) {
        const pct = Math.min(99, Math.floor(100 * received / size));
        bar.style.width = label.textContent = pct + '%';
      }
    }
    return new Blob(chunks, { type: 'video/mp4' });
  }).then(blob => {
    clip.src = URL.createObjectURL(blob);
    clip.load();
  }).catch(() => {
    clip.src = url;
    clip.load();
  }).finally(() => clearTimeout(timeout));
  // Keep the poster usable on slow or data-saving connections.
  setTimeout(loaded, 3500);
  update();
}
var g = [...document.querySelectorAll('.accordion-item')];

function D(e){g.forEach(t=>t.classList.toggle(`active`,t===e))}g.forEach(e=>{e.addEventListener(`pointerenter`,()=>{window.matchMedia(`(hover: hover)`).matches&&D(e)}),e.addEventListener(`focus`,()=>D(e)),e.addEventListener(`click`,t=>{window.matchMedia(`(hover: none)`).matches&&!e.classList.contains(`active`)&&(t.preventDefault(),D(e))})});var oe=document.querySelector(`#aigc-showcase`),O=[...document.querySelectorAll(`[data-aigc-video]`)],k=document.querySelector(`#aigcProgress`),A=document.querySelector(`#aigcMotionShell`),j=document.querySelector(`#aigcCycleBar`),M=[],N=!1;function se(){M.forEach(e=>clearTimeout(e)),M=[]}function ce(){N=!1,se(),O.forEach(e=>e.pause())}function le(){if(window.matchMedia(`(prefers-reduced-motion: reduce)`).matches){O[0].play().catch(()=>{});return}N=!0,se(),A.classList.add(`is-resetting`),A.classList.remove(`phase-two`,`phase-outro`,`phase-gallery-two`),k.textContent=`CHAPTER 01 / 04`,j.style.transition=`none`,j.style.width=`0`,O.forEach((e,t)=>{e.pause(),e.currentTime=t===0?3:0,t===0&&e.play().catch(()=>{})}),requestAnimationFrame(()=>requestAnimationFrame(()=>{N&&(A.classList.remove(`is-resetting`),j.style.transition=`width 8.9s linear`,j.style.width=`100%`)})),M.push(setTimeout(()=>{N&&(A.classList.add(`phase-two`),k.textContent=`CHAPTER 02 / 04`,O[1].currentTime=3,O[1].play().catch(()=>{}))},1500)),M.push(setTimeout(()=>O[0].pause(),2700)),M.push(setTimeout(()=>{N&&(A.classList.add(`phase-outro`),k.textContent=`CHAPTER 03 / 04`)},3650)),M.push(setTimeout(()=>{N&&(A.classList.add(`phase-gallery-two`),k.textContent=`CHAPTER 04 / 04`,O[2].currentTime=0,O[2].play().catch(()=>{}))},4650)),M.push(setTimeout(()=>{N&&le()},9e3))}new IntersectionObserver(([e])=>{e.isIntersecting&&!N&&le(),!e.isIntersecting&&N&&ce()},{threshold:.16}).observe(oe);var ue=document.querySelector(`#aigc-photo-wall`),de=[...document.querySelectorAll(`.ai-photo-track`)],P=[],F=1,I=1,L=1,R=0,z=0,B=null,V=0;function fe(){return P.length||(P=de.flatMap(e=>e.getAnimations())),P}function pe(e){fe().forEach(t=>{if(B?.animation===t)return;let n=Number(t.effect?.getTiming().duration)||6e4;e<0&&(t.currentTime||0)<n*2&&(t.currentTime=(t.currentTime||0)+n*20),t.updatePlaybackRate(e),t.play()})}function H(){F+=(I-F)*.32,Math.abs(I-F)<.015&&(F=I),pe(F),R=F===I?0:requestAnimationFrame(H)}function U(){R||=requestAnimationFrame(H)}window.addEventListener(`wheel`,e=>{if(!ue||window.matchMedia(`(prefers-reduced-motion: reduce)`).matches)return;let t=ue.getBoundingClientRect();if(t.bottom<=0||t.top>=window.innerHeight)return;let n=Math.abs(e.deltaY)>=Math.abs(e.deltaX)?e.deltaY:e.deltaX;n&&(L=n>0?1:-1,I=L*Math.min(12,4+Math.abs(n)/25),U(),clearTimeout(z),z=window.setTimeout(()=>{I=L,U()},200))},{passive:!0});function me(e,t){return(e%t+t)%t}document.querySelectorAll(`.ai-photo-marquee`).forEach(e=>{let t=e.querySelector(`.ai-photo-track`);if(!t)return;e.addEventListener(`pointerdown`,n=>{if(n.button!==0||window.matchMedia(`(prefers-reduced-motion: reduce)`).matches)return;let r=t.getAnimations()[0];if(!r)return;let i=Number(r.effect?.getTiming().duration)||6e4;B={marquee:e,animation:r,pointerId:n.pointerId,startX:n.clientX,lastX:n.clientX,duration:i,loopWidth:Math.max(1,t.scrollWidth/2),reverseTrack:e.classList.contains(`ai-photo-marquee-bottom`),moved:!1},r.currentTime=me(r.currentTime||0,i),r.pause()}),e.addEventListener(`pointermove`,t=>{if(!B||B.marquee!==e||B.pointerId!==t.pointerId)return;let n=t.clientX-B.lastX,r=t.clientX-B.startX;Math.abs(r)>5&&!B.moved&&(B.moved=!0,e.classList.add(`dragging`),e.setPointerCapture(t.pointerId)),B.lastX=t.clientX;let i=B.reverseTrack?1:-1,a=(B.animation.currentTime||0)+n*i*B.duration/B.loopWidth;B.animation.currentTime=me(a,B.duration),B.moved&&t.preventDefault()});let n=t=>{if(!B||B.marquee!==e||B.pointerId!==t.pointerId)return;let{animation:n,moved:r}=B;e.classList.remove(`dragging`),e.hasPointerCapture(t.pointerId)&&e.releasePointerCapture(t.pointerId),B=null,n.updatePlaybackRate(F),n.play(),r&&(V=performance.now()+220)};e.addEventListener(`pointerup`,n),e.addEventListener(`pointercancel`,n),e.addEventListener(`dragstart`,e=>e.preventDefault())});var W=document.querySelector(`#aiPhotoLightbox`),G=document.querySelector(`#aiPhotoLightboxImage`),he=document.querySelector(`#aiPhotoLightboxClose`);function K(){let e=G.naturalWidth,t=G.naturalHeight;if(!e||!t)return;let n=window.innerWidth<=720,r=Math.max(220,window.innerWidth-(n?36:68)),i=Math.max(220,window.innerHeight-(n?52:112)),a=Math.min(r/e,i/t);W.style.setProperty(`--photo-width`,`${Math.round(e*a)}px`),W.style.setProperty(`--photo-height`,`${Math.round(t*a)}px`)}G.addEventListener(`load`,K),window.addEventListener(`resize`,()=>{W.open&&K()},{passive:!0}),document.querySelectorAll(`.ai-photo-card`).forEach(e=>{e.addEventListener(`click`,()=>{performance.now()<V||(G.src=e.currentSrc||e.src,G.alt=e.alt||`AI 摄影作品`,W.showModal(),G.complete&&K())})}),he.addEventListener(`click`,()=>W.close()),W.addEventListener(`click`,e=>{e.target===W&&W.close()}),W.addEventListener(`close`,()=>{G.removeAttribute(`src`)});var ge=document.querySelector(`#brand-archive`),_e=[...document.querySelectorAll(`[data-brand-tab]`)],ve=[...document.querySelectorAll(`[data-brand-panel]`)],ye=[...document.querySelectorAll(`[data-brand-note]`)];function be(e,t){ge?.style.setProperty(`--brand-color`,t),_e.forEach(t=>{let n=t.dataset.brandTab===e;t.classList.toggle(`active`,n),t.setAttribute(`aria-selected`,String(n))}),ve.forEach(t=>{let n=t.dataset.brandPanel===e;t.classList.toggle(`active`,n),t.setAttribute(`aria-hidden`,String(!n)),t.inert=!n}),ye.forEach(t=>t.classList.toggle(`active`,t.dataset.brandNote===e))}_e.forEach(e=>{e.addEventListener(`click`,()=>be(e.dataset.brandTab,e.dataset.brandColor))}),ve.forEach(e=>{e.inert=!e.classList.contains(`active`)});var q=document.querySelector(`#packagingShelf`);if(q){let e=!1,t=!1,n=0,r=0;q.addEventListener(`pointerdown`,i=>{i.button===0&&(e=!0,t=!1,n=i.clientX,r=q.scrollLeft,q.classList.add(`dragging`),q.setPointerCapture(i.pointerId))}),q.addEventListener(`pointermove`,i=>{if(!e)return;let a=i.clientX-n;Math.abs(a)>5&&(t=!0),q.scrollLeft=r-a});let i=t=>{e&&(e=!1,q.classList.remove(`dragging`),q.hasPointerCapture(t.pointerId)&&q.releasePointerCapture(t.pointerId))};q.addEventListener(`pointerup`,i),q.addEventListener(`pointercancel`,i),q.addEventListener(`click`,e=>{t&&=(e.preventDefault(),e.stopImmediatePropagation(),!1)},!0)}var J=document.querySelector(`#packagingFeatureImage`),xe=[...document.querySelectorAll(`[data-packaging-src]`)],Se=document.querySelector(`#packagingFeatureBrand`),Ce=document.querySelector(`#packagingFeatureMeta`),we=document.querySelector(`#packagingFeatureKicker`),Te=document.querySelector(`#packagingFeatureTitle`),Ee=document.querySelector(`#packagingFeatureCopy`),De=document.querySelector(`#packagingFeatureProject`);function Oe(e,t){let[n,r]=t.split(`|`);e.replaceChildren(document.createTextNode(n),document.createElement(`br`),document.createTextNode(r||``))}xe.forEach(e=>{e.addEventListener(`click`,()=>{if(e.classList.contains(`active`)||!J)return;let t=new Image;t.onload=()=>{J.src=e.dataset.packagingSrc,J.alt=e.dataset.packagingAlt,J.animate([{opacity:.18,transform:`scale(1.025)`},{opacity:1,transform:`scale(1)`}],{duration:520,easing:`cubic-bezier(.2,.75,.2,1)`}),Se.textContent=e.dataset.packagingBrand,Ce.textContent=e.dataset.packagingMeta,we.textContent=e.dataset.packagingKicker,Oe(Te,e.dataset.packagingTitle),Oe(Ee,e.dataset.packagingCopy),De.dataset.project=e.dataset.packagingProject},t.src=e.dataset.packagingSrc,xe.forEach(t=>{let n=t===e;t.classList.toggle(`active`,n),t.setAttribute(`aria-selected`,String(n))})})});var Y=document.querySelector(`#brandOrbitStage`),X=document.querySelector(`#brandOrbitRing`),ke=document.querySelector(`#brandOrbitStars`);if(Y&&X){let e=[1,2,3,8,9,10,11,12,23,25,26,28,30,33,35,36,37,38,39],t=[...e,...e].map((e,t)=>{let n=document.createElement(`figure`);n.className=`brand-orbit-card`;let r=document.createElement(`img`);return r.src=`/works/brand-all/${String(e).padStart(2,`0`)}.webp`,r.alt=``,r.loading=t<9?`eager`:`lazy`,n.append(r),X.append(n),n}),n=47,r=()=>(n=n*16807%2147483647,(n-1)/2147483646);ke.style.boxShadow=Array.from({length:120},()=>{let e=(.06+r()*.27).toFixed(2);return`${(r()*100).toFixed(1)}vw ${(r()*100).toFixed(1)}vh 0 rgba(255,255,255,${e})`}).join(`,`);let i=window.matchMedia(`(prefers-reduced-motion: reduce)`),a=window.matchMedia(`(max-width: 900px)`),o=window.matchMedia(`(max-width: 900px)`),s=-2,c=0,l=!1,u=0,d=0;function f(){Y.classList.toggle(`is-flat-carousel`,a.matches),t.forEach(e=>{e.style.visibility=`visible`,e.style.transform=``,e.style.filter=``}),a.matches||(X.scrollLeft=0)}function p(n=0){let r=Math.min((n-c)/1e3||0,.1);if(c=n,a.matches){if(o.matches&&l&&!i.matches&&performance.now()>=d){let n=t[e.length].offsetLeft-t[0].offsetLeft;X.scrollLeft+=r*34,n>0&&X.scrollLeft>=n&&(X.scrollLeft-=n)}requestAnimationFrame(p);return}l&&!i.matches&&(s-=r*2.05);let u=Math.max(850,Math.min(1200,Y.clientWidth*.84)),f=360/t.length;t.forEach((e,t)=>{let n=((t*f+s)%360+540)%360-180;if(Math.abs(n)>48){e.style.visibility=`hidden`;return}e.style.visibility=`visible`;let r=n*Math.PI/180,i=Math.cos(r);e.style.transform=`translate3d(${u*Math.sin(r)}px,0,${u*(1-i)}px) rotateY(${-n}deg)`,e.style.filter=`brightness(${.72+.28*i})`}),requestAnimationFrame(p)}new IntersectionObserver(([e])=>{l=e.isIntersecting,Y.classList.toggle(`is-visible`,e.isIntersecting),c=performance.now()},{threshold:.18}).observe(Y),document.addEventListener(`visibilitychange`,()=>{c=performance.now()}),a.addEventListener(`change`,f),X.addEventListener(`pointerdown`,()=>{d=performance.now()+8e3}),X.addEventListener(`wheel`,()=>{d=performance.now()+8e3},{passive:!0}),setInterval(()=>{if(!a.matches||o.matches||!l||document.hidden||performance.now()<d)return;u=(u+1)%e.length;let n=t[u];X.scrollTo({left:n.offsetLeft-(X.clientWidth-n.clientWidth)/2,behavior:i.matches?`auto`:`smooth`})},3200),f(),requestAnimationFrame(p)}var Ae={"brand-all":{title:`品牌视觉设计合集`,meta:`品牌设计 · 2022—2026`,summary:`品牌识别、活动传播、节庆节点、空间应用与终端视觉的完整品牌设计档案。`,count:40,path:`brand-all`,extension:`webp`},"xiangliao-brand":{title:`向料品牌活动视觉`,meta:`品牌设计 · 2025—2026`,summary:`线下活动、邀请函、节庆节点与品牌传播视觉的阶段性整理。`,count:6},"jiuyuan-brand":{title:`九园品牌视觉与空间应用`,meta:`品牌设计 · 2022—2023`,summary:`从门店空间、活动主视觉到品牌物料的系统化品牌表达。`,count:6},"zhu-duan":{title:`竹缎高端本色纸品系列`,meta:`包装设计 · 2021—2022`,summary:`围绕竹、缎和柔软触感建立的纸品包装、广告与电商视觉系统。`,count:5},"soft-paper":{title:`绵柔 / 悦享柔系列`,meta:`包装设计 · 2020—2022`,summary:`以轻盈、亲肤和家庭使用场景为核心的浅色纸品包装矩阵。`,count:5},"auspicious-gift":{title:`祥瑞福兆 / 金银满箱`,meta:`礼盒包装 · 2022`,summary:`传统瑞兽、金银礼赠与节庆陈列语言构成的系列礼盒设计。`,count:5},"panda-young":{title:`萌物 YOUNG 版系列`,meta:`IP 包装 · 2022`,summary:`熊猫 IP 年轻化表达及其在包装、陈列和电商画面中的延展。`,count:5},"chunlu-food":{title:`纯卤道食品包装系统`,meta:`食品包装 · 2023—2024`,summary:`覆盖多种川味食品 SKU 的高识别度包装与场景视觉。`,count:6},"xiangliao-packaging":{title:`向料重庆小面调料包装`,meta:`食品包装 · 2024—2025`,summary:`围绕重庆小面与火锅底料地域风味构建的包装和电商视觉。`,count:5},"bamboo-satin":{title:`竹缎高端纸品包装设计案例`,meta:`纸品包装 · 2021—2022`,summary:`以竹纤维、本色纸和丝缎触感为核心线索，完整呈现抽纸、卷纸与随身包的包装系统及产品视觉。`,count:13,path:`bamboo-satin`,extension:`webp`},"packaging-all":{title:`其他包装设计合集`,meta:`包装设计 · Selected works`,summary:`集合绵柔纸品、祥瑞礼盒、熊猫 IP 包装与纯卤道食品包装，呈现不同品类的包装视觉探索。`,count:21,path:`packaging-all`,extension:`webp`},"details-ecommerce":{title:`食品电商详情页合集`,meta:`电商设计 · 2023—2025`,summary:`围绕转化路径组织卖点、场景、口味与规格信息的详情页设计。`,count:25,path:`details-all`,extension:`webp`,order:[6,7,1,2,3,4,5,8,14,16,9,10,11,12,15,17,18,19,20,22,23,24,25,13,21]},"c4d-posters":{title:`C4D 海报与场景建模`,meta:`3D 渲染 · 2022—2024`,summary:`产品卖点、IP 形象与三维场景结合的电商活动视觉。`,count:6}},Z=document.querySelector(`#caseDialog`),je=document.querySelector(`#caseDialogTitle`),Me=document.querySelector(`#caseDialogMeta`),Ne=document.querySelector(`#caseDialogSummary`),Pe=document.querySelector(`#caseDialogGallery`),Fe=document.querySelector(`#caseDialogClose`),Q=document.querySelector(`#caseImageLightbox`),$=document.querySelector(`#caseImageLightboxImage`),Ie=document.querySelector(`#caseImageLightboxCaption`),Le=document.querySelector(`#caseImageLightboxClose`);document.querySelectorAll(`[data-project]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.project,n=Ae[t];if(!n)return;je.textContent=n.title,Me.textContent=n.meta,Ne.textContent=n.summary;let r=n.order||Array.from({length:n.count},(e,t)=>t+1);Pe.replaceChildren(...r.map((e,r)=>{let i=document.createElement(`button`);i.type=`button`,i.className=`case-gallery-tile`,i.setAttribute(`aria-label`,`查看${n.title}第 ${r+1} 张大图`);let a=document.createElement(`img`);a.alt=`${n.title} — 图片 ${r+1}`,a.loading=`lazy`;let o=()=>{let e=a.naturalWidth/a.naturalHeight;i.style.setProperty(`--preview-ratio`,`${a.naturalWidth} / ${a.naturalHeight}`),i.classList.toggle(`is-long`,e<.46),i.classList.toggle(`is-wide`,e>=1.45),i.classList.toggle(`is-landscape`,e>=1&&e<1.45),i.classList.toggle(`is-standard`,e>=.46&&e<1)};a.addEventListener(`load`,o,{once:!0}),a.src=`/works/${n.path||t}/${String(e).padStart(2,`0`)}.${n.extension||`webp`}`,a.complete&&a.naturalWidth&&o();let s=document.createElement(`span`);return s.innerHTML=`<b>${String(r+1).padStart(2,`0`)}</b> 点击查看大图 ↗`,i.append(a,s),i.addEventListener(`click`,()=>{$.src=a.src,$.alt=a.alt,Ie.textContent=`${n.title} · ${String(r+1).padStart(2,`0`)}`,Q.classList.toggle(`is-phone-preview`,t===`details-ecommerce`);let e=Q.querySelector(`figure`);e&&(e.scrollTop=0),Q.scrollTop=0,Q.showModal()}),i})),Z.showModal()})}),Fe.addEventListener(`click`,()=>Z.close()),Z.addEventListener(`click`,e=>{e.target===Z&&Z.close()}),Le.addEventListener(`click`,()=>Q.close()),Q.addEventListener(`click`,e=>{e.target===Q&&Q.close()}),[...document.querySelectorAll(`.glass, .nav, .accordion-item`)].forEach(e=>{if(e.classList.add(`border-glow`),!e.querySelector(`:scope > .border-glow-layer`)){let t=document.createElement(`span`);t.className=`border-glow-layer`,t.setAttribute(`aria-hidden`,`true`),e.append(t)}let t=0,n=0,r=0,i=()=>{t=0;let i=e.getBoundingClientRect(),a=Math.max(0,Math.min(i.width,n-i.left)),o=Math.max(0,Math.min(i.height,r-i.top)),s=Math.min(a,i.width-a,o,i.height-o),c=Math.max(0,Math.min(1,(34-s)/34));e.style.setProperty(`--glow-x`,`${a}px`),e.style.setProperty(`--glow-y`,`${o}px`),e.style.setProperty(`--glow-opacity`,String(.18+c*.82))};e.addEventListener(`pointermove`,e=>{n=e.clientX,r=e.clientY,t||=requestAnimationFrame(i)}),e.addEventListener(`pointerenter`,()=>e.classList.add(`glow-active`)),e.addEventListener(`pointerleave`,()=>{e.classList.remove(`glow-active`),e.style.setProperty(`--glow-opacity`,`0`)}),e.addEventListener(`focusin`,()=>{e.style.setProperty(`--glow-x`,`50%`),e.style.setProperty(`--glow-y`,`50%`),e.style.setProperty(`--glow-opacity`,`.9`),e.classList.add(`glow-active`)}),e.addEventListener(`focusout`,()=>{e.classList.remove(`glow-active`),e.style.setProperty(`--glow-opacity`,`0`)})});