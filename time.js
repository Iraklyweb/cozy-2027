const belgradeISO=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Belgrade'})
const dateKey=d=>belgradeISO.format(new Date(d))
const dayKey=n=>new Date(Date.UTC(2027,0,n)).toISOString().slice(0,10)
const dayText=k=>new Date(k+'T12:00Z').toLocaleDateString('ru-RU',{timeZone:'Europe/Belgrade',day:'numeric',month:'long',year:'numeric'})
const slider=$('#timeline')
let traveling=false,filmTimer,records=[],pastFrame,requestNo=0
function stopFilm(){
 clearTimeout(filmTimer);filmTimer=null
 $('#playYear').textContent='▶ Воспроизвести'
}
function historyFrame(){
 const n=+slider.value,key=dayKey(n)
 const date=new Date(key+'T12:00Z')
 const month=n<=11?12:date.getUTCMonth()+1
 const frame=records.filter(f=>f.day<=key).at(-1)
 const marks=frame?.marks||save
 const ids=n?Object.keys(marks).map(Number).filter(i=>dateKey(marks[i])<=key):[]
 const limit=frame?.total??total()
 const coins=frame?.coins??(key===dateKey(Date.now())?chestStage():0)
 pastFrame={month,marks,limit,coins}
 previewSet=new Set(ids)
 previewCount=ids.length
 $('#historyDate').textContent=n?dayText(key):'Начало пути'
 slider.setAttribute('aria-valuetext',$('#historyDate').textContent)
 $('#historyScore').textContent=ids.length+' из '+limit+' квестов'
 const titles=awards.filter((a,i)=>ids.length>0&&ids.length>=(i===7?limit:a[2])).map(a=>a[0]+' '+a[1])
 $('#badges').textContent=titles.join(' · ')||'Пока без наград'
 $('#events').textContent=ids.filter(i=>dateKey(marks[i])===key).map(i=>frame?.titles?.[i]||goals[i]?.[0]||prizes[i]).join(' · ')
 return ids
}
function timeMode(on){
 stopFilm();traveling=on;previewFocus=-1
 $('#historyPanel').hidden=!on
 $('#stage').hidden=$('#season').hidden=on
 $('#historyTab').setAttribute('aria-pressed',on)
 $('#previewTab').setAttribute('aria-pressed',!on)
 slider.max=Math.max(1,Math.min(365,(Date.parse(dateKey(Date.now()))-Date.UTC(2027,0,0))/86400000))
 slider.value=slider.max
 previewRefresh()
 if(on)fetchHistory()
}
async function fetchHistory(){
 const seq=++requestNo
 try{
  const r=await fetch(endpoint+'/rest/v1/rpc/cozy_history',{method:'POST',headers:{apikey:publishable,'Content-Type':'application/json'},body:'{}',signal:AbortSignal.timeout(8000)})
  if(!r.ok)throw Error()
  const data=await r.json()
  if(seq!==requestNo)return
  records=data
  $('#historyNote').textContent='Итоги дня по Белграду · Погода по сезону'
  if(traveling)previewRefresh()
 }catch{if(seq!==requestNo)return;records=[];if(traveling)previewRefresh();$('#historyNote').textContent='Архив недоступен. Показаны даты из текущего списка.'}
}
slider.oninput=()=>{stopFilm();previewFocus=-1;previewRefresh()}
$('#playYear').onclick=()=>{
 if(filmTimer)return stopFilm()
 if(+slider.value===+slider.max)slider.value=0
 previewFocus=-1
 $('#playYear').textContent='Ⅱ Пауза'
 function play(){
  previewRefresh()
  if(+slider.value>=+slider.max)return stopFilm()
  filmTimer=setTimeout(()=>{slider.stepUp();play()},!+slider.value||$('#events').textContent?950:65)
 }
 play()
}
$('#atlas').addEventListener('close',()=>{stopFilm();traveling=false})
