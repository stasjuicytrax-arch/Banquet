const tracks=[
 ['Первый танец','../../media/hero-wide.webp','Купольный шатёр с праздничным освещением на закате'],
 ['На закате','../ribbon/together.jpg','Первый танец в шатре'],
 ['Все свои','../vinyl/party.webp','Друзья за банкетными столами']
]
let track=0,clock
const play=$('.play'),symbol=$('.play path'),startPath=symbol.getAttribute('d')
const bars=Array.from({length:78},(_,i)=>{
 const bar=document.createElement('i')
 bar.style.height=(12+78*Math.abs(Math.sin(i*.22)*Math.cos(i*.83)))+'%'
 $('.wave').append(bar)
 return bar
})
function tick(t){
 $('.meter span').textContent='0:'+String(Math.floor(t)).padStart(2,'0')
 bars.forEach((bar,i)=>bar.classList.toggle('heard',i<bars.length*t/recordPlayer.duration))
}
function stopTrack(){
 clearInterval(clock)
 clock=null
 recordPlayer.stop()
 symbol.setAttribute('d',startPath)
 play.setAttribute('aria-label','Слушать музыку')
 $('.album').classList.remove('playing')
 tick(0)
}
function startTrack(){
 try{recordPlayer.play(track,stopTrack)}catch{
  $('.track span').textContent='Звук недоступен'
  return
 }
 play.setAttribute('aria-label','Остановить музыку')
 symbol.setAttribute('d','M4 4H20V20H4Z')
 $('.album').classList.add('playing')
 const time=performance.now()
 clock=setInterval(()=>tick(Math.min(recordPlayer.duration,(performance.now()-time)/1000)),150)
}
play.onclick=()=>clock?stopTrack():startTrack()
function change(step){
 const resume=!!clock
 stopTrack()
 track=(track+step+tracks.length)%tracks.length
 const [title,img,alt]=tracks[track]
 $('.track strong').textContent=title
 $('.track span').textContent='0'+(track+1)+' / 03'
 $('.sleeve span').textContent='СТЕРЕО  ◉◉  0'+(track+1)
 $('.album').dataset.track=track
 swap($('.portrait'),img,alt)
 if(!reduce.matches) $('.sleeve').animate([{transform:'rotateY(-14deg) translateX(-6%)'},{transform:'none'}],{duration:450,easing:'ease-out'})
 if(resume)startTrack()
}
$('.prev').onclick=()=>change(-1)
$('.next').onclick=$('.sleeve').onclick=()=>change(1)
swipe($('.album'),change)
$$('[data-film],[data-call]').forEach(el=>el.addEventListener('click',stopTrack))
new IntersectionObserver(es=>{if(!es[0].isIntersecting)stopTrack()}).observe($('.hero'))
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopTrack()})
window.addEventListener('pagehide',stopTrack)

const mobileNav = $('.mobile-nav')
mobileNav.querySelector('nav').addEventListener('click', (event) => {
 if (event.target.closest('a')) mobileNav.open = false
})
mobileNav.addEventListener('keydown', (event) => {
 if (event.key === 'Escape' && mobileNav.open) {
  mobileNav.open = false
  mobileNav.querySelector('summary').focus()
 }
})

const eventButtons = $$('.event-options button')
const eventPhoto = $('.event-layout img')
const eventDescription = $('.event-detail p')
eventButtons.forEach((button) => {
 button.addEventListener('click', () => {
  if (button.getAttribute('aria-pressed') === 'true') return
  eventButtons.forEach((option) => option.setAttribute('aria-pressed', String(option === button)))
  eventDescription.textContent = button.dataset.copy
  eventPhoto.src = button.dataset.image
  if (!reduce.matches) eventPhoto.animate([{ opacity: 0.62 }, { opacity: 1 }], { duration: 450 })
 })
})
