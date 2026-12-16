const $ = s=>document.querySelector(s), $$ = s=>[...document.querySelectorAll(s)]
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const venues=[
 {name:'Купольный шатёр',pic:'grounds-overview.jpg',n:150,price:'50 000 ₽ за 7 часов',text:'Под девятиметровым куполом можно собрать 150 гостей за столами или до 180 с театральной рассадкой.'},
 {name:'Летник',pic:'veranda.webp',n:60,price:'20 000 ₽ за 7 часов',text:'Из летника можно выйти прямо в сад. В дождь и ветер площадку можно закрыть. Есть кондиционер.'},
 {name:'Ресторан',pic:'restaurant-reference.webp',n:50,price:'Без аренды',text:'Зал на втором этаже для камерных ужинов. Расстановку столов подберём под ваше событие.'}
]
document.body.insertAdjacentHTML('beforeend',`
<dialog id="contact" aria-labelledby="call-title">
<button class="close" aria-label="Закрыть">×</button>
<h2 id="call-title">Свободные даты</h2>
<p>Напишите нам в Telegram или позвоните. Укажите дату, формат события и примерное число гостей.</p>
<a target="_blank" rel="noopener" href="https://t.me/st_help_event_bot">Написать в Telegram</a>
<a href="tel:+73422782210">+7 (342) 278-22-10</a>
<a target="_blank" rel="noopener" href="https://vk.ru/sluchaynosty">ВКонтакте</a>
<p>Пермь, ул. Космонавта Леонова, 61/1<br>Планируем открытие в апреле 2027 года.</p>
</dialog><dialog class="film" aria-label="Видеотур по площадке"><button class="close" aria-label="Закрыть видео">×</button><video controls playsinline preload="none"></video></dialog>`)
$$('[data-call]').forEach(t=>t.onclick=()=>$('#contact').showModal())
const movie=$('.film video')
$$('[data-film]').forEach(t=>t.onclick=()=>{
 movie.src='/duet/assets/a/'+t.dataset.film+'-tour.mp4'
 $('.film').showModal()
 movie.play().catch(()=>{})
})
$('.film').onclose=()=>movie.pause()
$$('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close()
 d.onclick=e=>{const box=d.getBoundingClientRect();if(e.target===d&&(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom))d.close()}
})
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting){e.target.classList.add('enter');observer.unobserve(e.target)}
}),{threshold:.08})
$$('[data-enter]').forEach(el=>observer.observe(el))
function swap(img,pic,alt){
 img.src='/duet/assets/a/'+pic
 img.alt=alt
 if(!reduce.matches)img.animate([{opacity:.44,transform:'scale(1.055)'},{opacity:1,transform:'scale(1)'}],{duration:700,easing:'ease-out'})
}
function swipe(el,move){
 let x,y
 el.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true})
 el.addEventListener('touchend',e=>{const dx=x-e.changedTouches[0].clientX,dy=y-e.changedTouches[0].clientY
 if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)move(Math.sign(dx))},{passive:true})
}
