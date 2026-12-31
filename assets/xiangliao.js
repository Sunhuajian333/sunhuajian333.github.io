(()=>{
  const root = document.getElementById('xiangliao')
  const player = root.querySelector('#mainPlayer')
  const video = player.querySelector('video')
  const play = player.querySelector('.xl-play')
  const full = player.querySelector('.xl-full')
  const link = player.querySelector('a')
  const tabs = player.querySelector('.xl-tabs')
  const pages = [
    ['xmtl','重庆小面',0],
    ['cpymcs','全部产品',244/30],
    ['ltsc','老坛酸菜',449/30],
    ['gc','透明工厂',662/30],
    ['gyxl','关于向料',884/30]
  ]
  let visible=false, stopped=false, current=-1, frame=0
  video.muted=true
  function sync(){
    if((visible || document.fullscreenElement===player || video.webkitDisplayingFullscreen) && !document.hidden && !stopped){
      video.play().catch(()=>{})
    }else video.pause()
  }
  const buttons=pages.map(([slug,name,time],index)=>{
    const btn=document.createElement('button')
    btn.type='button'
    btn.innerHTML='<img src="media/'+slug+'.webp" alt=""><span><b>0'+(index+1)+'</b>'+name+'</span>'
    btn.onclick=()=>{
      video.currentTime=time+.012
      stopped=false
      update()
      sync()
    }
    tabs.append(btn)
    return btn
  })
  function update(){
    const t=video.currentTime
    const i=pages.reduce((n,p,j)=>t>=p[2]?j:n,0)
    if(i!==current){
      current=i
      buttons.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)))
      link.href='https://cqxiangliao.com/'+pages[i][0]
      link.setAttribute('aria-label','访问官网 · '+pages[i][1])
    }
    const end=pages[i+1]?.[2] || video.duration || 38.47
    buttons[i].style.setProperty('--elapsed',String(Math.min(1,(t-pages[i][2])/(end-pages[i][2]))))
  }
  function tick(){
    update()
    if(!video.paused)frame=requestAnimationFrame(tick)
  }
  function state(){
    cancelAnimationFrame(frame)
    play.classList.toggle('playing',!video.paused)
    play.setAttribute('aria-label',video.paused?'播放视频':'暂停视频')
    tick()
  }
  play.onclick=video.onclick=()=>{stopped=!video.paused;sync()}
  video.onplay=video.onpause=state
  video.onseeked=update
  full.onclick=()=>{
    if(document.fullscreenElement===player)document.exitFullscreen()
    else if(player.requestFullscreen)player.requestFullscreen().catch(()=>video.webkitEnterFullscreen?.())
    else video.webkitEnterFullscreen?.()
  }
  document.addEventListener('fullscreenchange',()=>{
    full.setAttribute('aria-label',document.fullscreenElement===player?'退出全屏':'全屏播放')
    sync()
  })
  document.addEventListener('visibilitychange',sync)
  root.classList.add('xl-ready')
  new IntersectionObserver(([e],observer)=>{
    if(!e.isIntersecting)return
    root.classList.add('xl-in')
    observer.disconnect()
  }).observe(root)
  new IntersectionObserver(([e])=>{
    visible=e.isIntersecting && e.intersectionRatio>=.15
    sync()
  },{threshold:[0,.15]}).observe(video)
  update()
})()
