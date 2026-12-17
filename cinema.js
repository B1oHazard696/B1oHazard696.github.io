const en=document.documentElement.lang==='en',tr=(ru,eng)=>en?eng:ru
const stage=document.createElement('div')
stage.className='stage'
player.before(stage)
stage.append(player)
player.controls=false
const order=[5,0,1,3,2,4]
let current=5,idleTimer
const trackLabel=tr('Перемотка','Seek')
stage.insertAdjacentHTML('beforeend','<div class="controls"><div class="track"><input type="range" min="0" max="1" step="0.01" value="0" aria-label="'+trackLabel+'"><output></output></div><div class="tools"></div></div>')
const seek=stage.querySelector('input'),preview=stage.querySelector('output'),tools=stage.querySelector('.tools')
const count=document.createElement('small')
modal.querySelector('b').before(count)
modal.querySelector('b').parentElement.style.justifyContent='flex-start'
modal.querySelector('.row button').style.marginLeft='auto'
modal.setAttribute('aria-labelledby','filmTitle')
modal.querySelector('b').id='filmTitle'
function icon(btn,label,path){
 btn.title=label
 btn.setAttribute('aria-label',label)
 btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>'
}
function control(label,path,action){
 const btn=document.createElement('button')
 icon(btn,label,path)
 btn.onclick=action
 tools.append(btn)
 return btn
}
const start=()=>player.play().catch(()=>{if(player.error)player.controls=true})
const toggle=()=>player.paused?start():player.pause()
const pp=control('','',toggle)
const sound=control('','',()=>player.muted=!player.muted)
const clock=document.createElement('time')
tools.append(clock)
const skip=d=>play(order[(order.indexOf(current)+d+order.length)%order.length])
control(tr('Предыдущая работа','Previous film'),'M5 5V19M19 5L8 12L19 19Z',()=>skip(-1))
control(tr('Следующая работа','Next film'),'M19 5V19M5 5L16 12L5 19Z',()=>skip(1))
const share=control(tr('Скопировать ссылку на момент','Copy link at current time'),'M10 14L14 10M8 11L5 14A4 4 0 0 0 11 20L14 17M10 7L13 4A4 4 0 0 1 19 10L16 13',async()=>{
 const url=new URL(location.href)
 url.hash='watch/'+files[current]+'/'+player.currentTime.toFixed(1)
 try{await navigator.clipboard.writeText(url.href);share.style.color='var(--a)';setTimeout(()=>share.style.color='',1600)}
 catch{prompt(share.title,url.href)}
})
const full=()=>document.fullscreenElement?document.exitFullscreen():stage.requestFullscreen?stage.requestFullscreen():player.webkitEnterFullscreen?.()
const fs=control(tr('На весь экран','Fullscreen'),'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15',full)
if(!stage.requestFullscreen&&!player.webkitEnterFullscreen)fs.remove()
const stamp=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0')
function sync(){
 const d=player.duration||1
 seek.max=d
 seek.value=player.currentTime
 seek.style.setProperty('--progress',player.currentTime/d*100+'%')
 clock.textContent=stamp(player.currentTime)+' / '+(player.duration?stamp(Math.round(d)):times[current])
 seek.setAttribute('aria-valuetext',clock.textContent)
}
function wake(){
 clearTimeout(idleTimer)
 stage.classList.remove('idle')
 if(!player.paused)idleTimer=setTimeout(()=>{if(!player.paused&&!stage.querySelector(':focus-visible'))stage.classList.add('idle')},2600)
}
stage.onpointermove=stage.onpointerdown=stage.onfocusin=wake
player.onclick=toggle
player.ontimeupdate=sync
player.onplay=player.onpause=()=>{
 icon(pp,player.paused?tr('Смотреть','Play'):tr('Пауза','Pause'),player.paused?'M6 4L20 12L6 20Z':'M8 5V19M16 5V19')
 wake()
}
player.onvolumechange=()=>icon(sound,player.muted?tr('Включить звук','Unmute'):tr('Выключить звук','Mute'),'M3 9H7L12 5V19L7 15H3Z '+(player.muted?'M16 9L22 15M22 9L16 15':'M16 8Q20 12 16 16M19 5Q26 12 19 19'))
player.onvolumechange()
seek.oninput=()=>{if(player.duration)player.currentTime=+seek.value;sync()}
seek.onpointermove=e=>{
 const x=Math.max(0,Math.min(e.offsetX,seek.clientWidth)),t=x/seek.clientWidth*(player.duration||0)
 const n=Math.min(Math.floor(t),Math.max(0,Math.round(player.duration||0)-1))
 preview.style.left=Math.max(80,Math.min(x,seek.clientWidth-80))+'px'
 preview.style.backgroundPosition=-(n%10)*160+'px '+(-Math.floor(n/10)*90)+'px'
 preview.textContent=stamp(t)
}
modal.onkeydown=e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key===' '&&e.target.tagName!=='BUTTON')toggle()
 else if(e.key==='ArrowRight'||e.key==='ArrowLeft')player.currentTime=Math.max(0,Math.min(player.duration||0,player.currentTime+(e.key==='ArrowRight'?5:-5)))
 else if(e.key==='m')sound.click()
 else if(e.key==='f')full()
 else return
 e.preventDefault();wake()
}
function play(i,t=0){
 current=i
 document.querySelector('.back').pause()
 count.textContent='0'+(order.indexOf(i)+1)+' / 06'
 modal.querySelector('b').textContent=names[i]
 modal.querySelector('p').textContent=notes[i]
 stage.classList.toggle('vertical',i===2)
 preview.style.backgroundImage='url(media/'+files[i]+'-preview.jpg)'
 player.poster='media/'+files[i]+'.jpg'
 player.src='media/'+files[i]+'.mp4'
 player.onloadedmetadata=()=>{player.currentTime=Math.min(t,player.duration);sync()}
 if(!modal.open)modal.showModal()
 player.onpause();sync();start()
}
modal.onclose=()=>{
 player.pause();player.removeAttribute('src');player.load()
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.querySelector('.back').play().catch(()=>{})
}
modal.onclick=e=>{if(e.target===modal)modal.close()}
function deepLink(){
 const [prefix,file,seconds]=location.hash.split('/')
 if(prefix==='#watch'&&files.includes(file))play(files.indexOf(file),Math.max(0,Number(seconds)||0))
}
window.addEventListener('hashchange',deepLink)
deepLink()
