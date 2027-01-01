const meteo='https://api.open-meteo.com/v1/forecast?latitude=44.813&longitude=20.46&current=temperature_2m,weather_code,is_day&timezone=Europe%2FBelgrade'
const inBelgrade=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Belgrade',year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',hourCycle:'h23'})
let weather=null,lastAttempt=0
function conditions(){
 const clock=Object.fromEntries(inBelgrade.formatToParts(new Date()).map(p=>[p.type,+p.value]))
 const live=weather&&Date.now()-weather.received<3600000?weather:null
 const code=live?.weather_code
 const kind=code==null?'offline':code>=95?'storm':(code>=71&&code<=77)||code===85||code===86?'snow':code>=51?'rain':code>=45?'fog':code>=3?'cloud':code>0?'part':'clear'
 // Extend the December scene through January 11, 2027 in Belgrade.
 const festive=clock.month===12||(clock.year===2027&&clock.month===1&&clock.day<=11)
 return {month:festive?12:clock.month,night:live?!live.is_day:clock.hour<7||clock.hour>=19,kind,live}
}
function showWeather(){
 const {live,kind,night}=conditions()
 const labels={storm:'⛈ Гроза',snow:'❄ Снег',rain:'🌧 Дождь',fog:'🌫 Туман',cloud:'☁ Пасмурно',part:night?'☁ Облачно':'⛅ Облачно',clear:night?'🌙 Ясно':'☀ Ясно'}
 const el=document.querySelector('#weather')
 el.textContent=live?'Белград · '+Math.round(live.temperature_2m)+' °C · '+labels[kind]:'Белград · Погода недоступна'
 el.title=live?'Данные на '+live.time.slice(11,16)+' по Белграду':'Сезонный фон без прогноза'
}
async function updateWeather(){
 if(document.hidden)return
 if(Date.now()-lastAttempt< (weather?900000:180000)){showWeather();return}
 lastAttempt=Date.now()
 try{
 const response=await fetch(meteo,{signal:AbortSignal.timeout(8500),referrerPolicy:'no-referrer'})
 if(!response.ok)throw Error()
 const {current}=await response.json()
 if(!Number.isFinite(current.temperature_2m)||!Number.isInteger(current.weather_code)||!current.time)throw Error()
 weather={...current,received:Date.now()}
 }catch{if(weather&&Date.now()-weather.received>=3600000)weather=null}
 showWeather()
 paintWorld()
}
const stages=[
 [0,'Лагерь у реки'],[1,'Костёр путешественников'],[3,'Дом с мансардой'],[5,'Парусник на реке'],[6,'Цветочная оранжерея'],[10,'Ветряная мельница'],[12,'Виадук и поезд'],[18,'Замок на холме']
]
function milestones(){
 const end=total()
 return [...stages.filter(([n])=>n<end||!n),...(end?[[end,'Фестиваль воздушных шаров']]:[])]
}
function paintWorld(){
 if(!goals)return
 const preview=$('#atlas').open
 if(preview){
 const [month,kind]=$('#season').value.split('/')
 const n=+$('#stage').value
 draw($('#sample'),n,{month:+month,kind,night:$('#night').checked})
 }else{
 const sky=conditions()
 if(sky.month===12)sky.kind='snow'
 if(inHouse){drawHome(sky);markObject(inside)}
 else{draw($('#world'),count(),sky);markObject(world)}
 }
}
function worldInfo(){
 roomLinks();if(!inHouse)drawHome(conditions());else draw(world,count())
 const next=milestones().find(([n])=>n>count())
 $('#nextPrize').previousElementSibling.textContent=next?'Следующая награда':'Наш мир'
 $('#nextPrize').textContent=next?next[1]+' · '+count()+' / '+next[0]:total()?'Все локации открыты':'Создайте первый квест'
}
function openAtlas(){
 const list=milestones()
 $('#stage').replaceChildren(...list.map(([n,t])=>new Option((n>count()?'🔒 ':'')+t+' · '+n,n)))
 $('#stage').value=list.filter(([n])=>n<=count()).at(-1)[0]
 const {month,night}=conditions()
 $('#season').selectedIndex=month===12?4:month<3?0:month<6?1:month<9?2:3
 $('#night').checked=night
 $('#atlas').showModal()
 paintWorld()
}
function startWorld(){
 worldInfo()
 $('#atlas').onchange=paintWorld
 $('#atlas').onclose=paintWorld
 updateWeather()
 setInterval(updateWeather,60000)
 // Refresh the static scene at the cutoff even with reduced motion.
 const untilWinter=Date.parse('2027-01-12T00:00:00+01:00')-Date.now()
 if(untilWinter>0&&untilWinter<2147483647)setTimeout(paintWorld,untilWinter+50)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){updateWeather();paintWorld()}})
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting})
 let visible=true
 observer.observe(rooms)
 let last=0
 function frame(now){
  if(!motion.matches&&!document.hidden&&($('#atlas').open||visible)&&now-last>=40){
   last=now
   paintWorld()
  }
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}

