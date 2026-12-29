(()=>{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const pages=[
 ['xmtl','重庆小面',0,'拨动桶盖切换八种口味。继续下滑，从一碗面走进辣椒和花椒的产地。'],
 ['cpymcs','全部产品',204/30,'先选想吃的那一碗，再按品类找调料。红、紫两组主色把招牌系列分开。'],
 ['ltsc','老坛酸菜',409/30,'包装留在中央，背景、配料和口味名称一起换色。往下翻，看到坛泡与制作工艺。'],
 ['gc','透明工厂',623/30,'越过厂房外景，看车间里的灌装与包装，再沿着麻、辣、香三条线索追溯原料。']
]
function stamp(t){return '00:'+String(Math.round(t)).padStart(2,'0')}
function site(i){return 'https://cqxiangliao.com/'+pages[i][0]}
function player(container){
 container.innerHTML='<div class="player"><video aria-label="向料官网交互录屏" preload="none" muted playsinline poster="media/cpymcs.webp" src="media/xiangliao.mp4"></video><button class="launch" aria-label="播放向料官网动效合集"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3L21 12 6 21z" fill="currentColor"/></svg></span><small>播放官网动效　 00:28</small></button></div><div class="chapters" aria-label="选择官网视频章节">'+pages.map(([slug,title,t],i)=>'<button data-ch="'+i+'"><span class="timer">'+stamp(t)+'</span><b>'+title+'</b></button>').join('')+'</div><div class="playerInfo"><p></p><a target="_blank" rel="noopener">访问官网 ↗</a></div>'
 const v=$('video',container),btn=$('.launch',container),links=$$('.chapters button',container)
 let active=-1
 function mark(i){
  if(i===active)return;active=i
  links.forEach((el,j)=>{el.classList.toggle('on',i===j);el.setAttribute('aria-pressed',i===j)})
  $('.playerInfo p',container).textContent=pages[i][3]
  $('.playerInfo a',container).href=site(i)
 }
 function play(i){
  mark(i);btn.hidden=true;v.controls=true
  v.currentTime=pages[i][2]+.012
  v.play().catch(()=>{if(v.paused)btn.hidden=false})
 }
 btn.onclick=()=>play(0)
 links.forEach((el,i)=>el.onclick=()=>play(i))
 v.ontimeupdate=()=>mark(pages.reduce((a,pg,i)=>pg[2]<=v.currentTime+.002?i:a,0))
 v.onended=()=>{btn.hidden=false;v.controls=false;mark(0);v.load()}
 v.onplay=()=>{btn.hidden=true;v.controls=true}
 mark(0)
}
player($('#mainPlayer'))
new IntersectionObserver(entries=>entries.forEach(e=>{if(!e.isIntersecting)$('video',e.target).pause()}),{threshold:0}).observe($('#mainPlayer'))

})();