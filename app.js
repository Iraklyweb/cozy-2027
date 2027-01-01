// Archive entries are stored in a fixed order by person and section.
const archiveIcons=[
 [
  ['🔑','🐞','🏙️','⛵','🎂','💼','👨‍🏫','👨‍🦱','💎','🧳','🗺️','🤝','🌍','🧑‍💻'],
  ['🐞','💼','🔑','👨‍🦱','✈️','🦷'],
  ['🌍','💰','🏦','🏋️']
 ],
 [
  ['✂️','🥉','📦','🎤','🍓','🐶','🐬','💆‍♀️','🐕‍🦺','✏️','🎓','🎉','🧳','💼','🗺️','🫶'],
  ['🏠','🏆','🐶','💼'],[]
 ]
]
const goalIcons=['💻','📚','🪪','🛂','💰','🏠','🏋️','🦷','🌍','🏖️','🐕','👩‍🏫','🐕‍🦺','🏅','💶','🪪','🏠','📚','🏋️','👗','🧠','⌚','✂️']
function completedIcon(i){
 const byCategory={Карьера:'💼',Развитие:'📚',Документы:'📄',Финансы:'💰',Дом:'🏠',Здоровье:'❤️',Поездки:'✈️',Стиль:'👗',Спорт:'🏋️',Путешествия:'🌍'}
 return goalIcons[i]||(Object.hasOwn(byCategory,goals[i][1])?byCategory[goals[i][1]]:'🎯')
}
const $=s=>document.querySelector(s),key='duo2027-v1',online=location.protocol!=='file:',api='./save'
let save={},page=0,owner=-1,status=0,timer,busy=false
const active=g=>!g[4],total=()=>goals.filter(active).length
const count=()=>Object.keys(save).length,xp=()=>goals.reduce((a,g,i)=>a+(save[i]?g[2]:0),0)
const awards=[['🌱','Первые шаги',1],['🏡','С новосельем',3],['⛵','Парусник',5],['🌷','Оранжерея',6],['🐟','Мельница',10],['🌉','Поезд через реку',12],['🏘️','Замок на холме',18],['🎆','Мы это сделали!',23]]
function stats(){
let now=new Date(),p=Math.min(100,Math.max(0,(now-new Date(2027,0,1))/315360000)),n=count(),x=xp(),lv=1+Math.floor(x/250)
$('#level').textContent='★ Ур. '+lv+' · '+x+' XP'
$('.stats').innerHTML=[['Прошло 2027 года',p.toFixed(1).replace('.',',')+'%',p,'#83d6ff'],['Квесты',n+' / '+total()+' · '+Math.round(n/(total()||1)*100)+'%',100*n/(total()||1),'#a5ea8a'],['До ур. '+(lv),250-x%250+' XP',x%250/2.5,'#ffd475']].map(([a,b,v,k])=>`<div><div class=row>${a}<b>${b}</b></div><div class=track><div class=fill style="background:${k};width:${v}%"></div></div></div>`).join('')
$('footer').innerHTML='До конца 2027 года осталось дней — '+Math.ceil((100-p)*3.65)+' · '+(online?'Общая игра в облаке':'Сохранение только в этом браузере')+'<br><br><button onclick="backup()">Скачать прогресс</button>'
}
function today(){
 const d=new Date()
 return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())
}
const dayForms=new Intl.PluralRules('ru')
function dueLabel(iso,done,start){
 if(!iso)return ''
 const end=Date.parse(iso+'T00:00:00Z')
 const days=(end-today())/86400000
 const date=new Date(end).toLocaleDateString('ru-RU',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
 const n=Math.abs(days),form=dayForms.select(n)
 const unit=({one:'день',few:'дня',many:'дней'})[form]
 const text=done?'Срок':days<0?'Просрочено на '+n+' '+unit:days===0?'Сегодня':days===1?'Завтра':(form==='one'?'Остался ':'Осталось ')+n+' '+unit
 const style=done?'':days<0?'late':days<=3?'soon':''
 const from=start?new Date(start):new Date(2027,0,1)
 const begin=Date.UTC(from.getFullYear(),from.getMonth(),from.getDate())
 const pct=done||days<=0?100:Math.min(99,Math.max(0,Math.round(100*(today()-begin)/Math.max(86400000,end-begin))))
 const bar='<progress max="100" value="'+pct+'" aria-label="Прошло времени"></progress>'
 const caption=done?'':('<span class="elapsed">Прошло времени · '+pct+'%</span>')
 return '<span class="deadline '+style+'">'+text+' · '+date+bar+caption+'</span>'
}
let renderedDay
function refreshDay(){if(renderedDay!==today())render();else stats()}
function render(){
renderedDay=today();updateMemory()
awards[7][2]=total()||1;if(page===2&&owner===2)owner=-1;$('#newQuest').hidden=page!==0;stats();worldInfo();paintWorld()
$('nav').innerHTML=['Квесты 2027','Награды','Итоги 2026'].map((v,i)=>`<button class="${page===i?'active':''}" onclick="page=${i};render()">${v}</button>`).join('')
let list=goals.map((g,i)=>i).filter(i=>active(goals[i])&&(owner<0||owner===who(i)))
$('#filters').innerHTML=page===1?'<strong>Коллекция наград · '+awards.filter(a=>count()>=a[2]).length+' / 8</strong>': ['Все',...(page===0?people():names)].map((v,i)=>`<button class="${owner===i-1?'on':''}" onclick="owner=${i-1};render()">${v}</button>`).join('')+(page?'':`<strong>${list.filter(i=>save[i]).length} из ${list.length}</strong><select aria-label="Статус" onchange="status=+this.value;render()">${['Все квесты','В процессе','Готово'].map((v,i)=>'<option value="'+i+'" '+(i===status?'selected':'')+'>'+v+'</option>').join('')}</select>`)
let html=''
if(page===0){
for(let i of list){
let [title,cat,pts]=goals[i],date=save[i];title=safe(title);cat=safe(cat)
if(status&&status!==1+Number(!!date))continue
html+=`<article id="q${i}" class="${date?'done':''}" onclick="if(!event.target.closest('button'))details(${i})"><button class=check aria-label="${trackers[i]?'Прогресс':date?'Отменить':'Завершить'} · ${title}" aria-pressed="${!!date}" onclick="toggle(${i},this)">${date?'✓':trackers[i]?'＋':''}</button><div class=questInfo role=button tabindex=0 onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();details(${i})}"><small>${date?'<span aria-hidden="true">'+completedIcon(i)+'</span> ':''}${people()[who(i)]} · ${cat}</small><b>${title}</b>${meter(trackers[i])}${dueLabel(goals[i][5],date,starts[i])}${date?'<small>Готово · '+closeDate(date)+'</small>':''}</div><div class=tools><em title="${({25:'Необычный',50:'Редкий',100:'Эпический',250:'Легендарный'})[pts]}">+${pts} XP</em><button class=edit aria-label="Изменить · ${title}" onclick="editQuest(${i})">✎ Править</button></div></article>`
}
}else if(page===1){
const ordered=Object.keys(save).sort((a,b)=>Date.parse(save[a])-Date.parse(save[b]))
for(let [icon,title,min] of awards){
 const id=ordered[min-1]
 const more=id===undefined?'':'<button onclick="details('+Number(id)+')">Квест · '+closeDate(save[id])+'</button>'
 html+='<article><span style="font-size:32px">'+(count()>=min?icon:'🔒')+'</span><div><b>'+title+'</b><small>'+Math.min(count(),min)+' / '+min+' квестов</small>'+more+'</div></article>'
}
}else for(let j=0;j<3;j++){
html+='<h3>'+['Запомнилось','Получилось по плану','Осталось в 2026 году'][j]+'</h3>'
past.forEach((a,i)=>{if(owner>=0&&i!==owner)return
html+='<article style="align-items:start"><div><b>'+names[i]+' · '+a[j].length+'</b>'+(a[j].length?a[j].map((v,k)=>'<p class="archiveLine"><span aria-hidden="true">'+(archiveIcons[i][j][k]||'📌')+'</span><span>'+safe(v)+'</span></p>').join(''):'<p>Нет записей</p>')+'</div></article>'})
}
$('main').innerHTML=html||'<p>Здесь пока нет квестов</p>'
}
function flash(msg){let t=$('#toast');t.hidden=false;t.textContent=msg;clearTimeout(timer);timer=setTimeout(()=>t.hidden=true,3200)}
async function sync(action){
if(busy||writing&&!action){if(action)flash("Идёт обновление, повторите нажатие");return false}
busy=true
try{
let next
const data=await rpc(action)
if(data.conflict){flash('Квест изменён. Обновите страницу.');return false}
next=data.progress
if(JSON.stringify(trackers)!==JSON.stringify(data.trackers)||JSON.stringify(save)!==JSON.stringify(next)||JSON.stringify(goals)!==JSON.stringify(data.goals)){trackers=data.trackers||{};goals=data.goals;save=next;render()}
return true
}catch{flash('Не удалось прочитать или сохранить игру. Проверьте доступ.');return false}finally{busy=false}
}
async function toggle(id,btn){
if(trackers[id])return details(id)
let date=save[id]?null:new Date().toISOString(),lv=Math.floor(xp()/250),box=btn.getBoundingClientRect()
if(!await sync({id,date}))return
if(date&&!save[id])return
if(!date)return flash('Квест снова открыт')
let a=awards.find(a=>a[2]===count())
flash('✨ +'+goals[id][2]+' XP'+(lv<Math.floor(xp()/250)?' · Новый уровень!':'')+(prizes[id]?' · '+prizes[id]+(homeItems.has(id)?' в доме':''):a?' · '+a[1]:' · Квест выполнен!')+' · '+closeDate(save[id]))
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)for(let j=0;j<16;j++){
let f=document.createElement('i');f.textContent='✦';f.style.left=box.left+'px';f.style.top=box.top+'px';document.body.append(f)
f.animate([{},{transform:'translate('+(Math.random()*180-60)+'px,'+(-Math.random()*150)+'px)',opacity:0}],800).onfinish=()=>f.remove()
}}
function backup(){let a=document.createElement('a');a.href='data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify({duo2027:save,goals,trackers}));a.download='duo2027.json';a.click()}
function start(){render();setInterval(refreshDay,60000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)refreshDay()});if(online)setInterval(()=>{if(!document.hidden)sync()},12000);else addEventListener('storage',()=>sync())

startWorld()
}
const who=i=>goals[i][3]??Number(i>=10)
const people=()=>[...names,'Вместе']
const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const dlg=$('#questDialog')
let completed,editing,original,writing=false
const due=$('#due')
due.oninput=()=>{$('#clearDue').hidden=!due.value}
$('#clearDue').onclick=()=>{due.value='';due.oninput()}
function editQuest(i){
 editing=i
 setupTrack(i)
 original=goals[i]
 due.value=original?.[5]||""
 due.oninput()
 completed=save[i]??null
 $('#removeQuest').hidden=!original
 const [title,cat,pts]=original||['','',50]
 $('#heading').textContent=original?'Изменить квест':'Новый квест'
 $('#questTitle').value=title
 $('#person').replaceChildren(...people().map((p,k)=>new Option(p,k)))
 $('#person').value=original?who(i):owner<0?2:owner
 $('#categories').replaceChildren(...[...new Set(goals.filter(active).map(g=>g[1]))].map(c=>new Option(c,c)))
 $('#category').value=cat
 $('#points').value=pts
 $('#notice').textContent=''
 $('#submitQuest').textContent=original?'Сохранить':'Добавить'
 dlg.showModal()
 $('#questTitle').focus()
}
$('#cancel').onclick=()=>dlg.close()
$('#removeQuest').onclick=async()=>{
 if(!original||writing)return
 const note=$('#notice')
 if(busy){note.textContent='Идёт обновление. Повторите через секунду.';return}
 if(!confirm('Удалить квест «'+original[0]+'»?\n\nОн исчезнет у всех.'+(completed?' Начисленные за него '+original[2]+' XP будут сняты.':'')))return
 writing=true
 const controls=dlg.querySelectorAll('button')
 controls.forEach(b=>b.disabled=true)
 note.textContent='Удаляем…'
 try{
 const result=await rpc({id:editing,remove:true,confirmed:true,before:original,completed})
 if(result.conflict){
 dlg.close()
 writing=false
 await sync()
 flash('Квест уже изменён или удалён. Проверьте список.')
 return
 }
 if(result.slot!==editing||!result.goals[editing][4])throw Error()
 trackers=result.trackers||{};save=result.progress
 goals=result.goals
 dlg.close()
 render()
 flash('Квест удалён')
 }catch{note.textContent='Удаление не подтверждено. Проверьте соединение и список.'}
 finally{writing=false;controls.forEach(b=>b.disabled=false)}
}
dlg.oncancel=e=>{if(writing)e.preventDefault()}
$('#editor').onsubmit=async e=>{
 e.preventDefault()
 if(writing)return
 if(busy){await new Promise(resolve=>{const t=setInterval(()=>{if(!busy){clearInterval(t);resolve()}},50)});if(!dlg.open||writing)return}
 const note=$('#notice'),title=$('#questTitle').value.trim(),cat=$('#category').value.trim()
 if(!title||!cat||/[<>]/.test(title+cat)){note.textContent='Заполните название и категорию без знаков < и >.';return}
 const goal=[title,cat,+$('#points').value,+$('#person').value]
 if(due.value)goal.push(false,due.value)
 const change=original?{goal,id:editing,before:original,clearDeadline:!due.value} :{goal}
 if(!configureTrack(change,note))return
 writing=true
 $('#submitQuest').disabled=$('#cancel').disabled=true
 note.textContent='Сохраняем…'
 try{
 const result=await rpc(change)
 if(result.conflict){note.textContent='Этот квест уже изменили. Закройте форму и откройте обновлённую карточку.';writing=false;await sync();return}
 if(!Number.isInteger(result.slot))throw Error()
 goals=result.goals;trackers=result.trackers||{};save=result.progress
 if(owner!==goal[3])owner=-1
 if(!original)status=0
 dlg.close()
 render()
 document.getElementById('q'+result.slot)?.scrollIntoView({block:'center'})
 flash(original?'Квест обновлён':'✨ Квест добавлен')
 }catch{note.textContent='Сохранение не подтверждено. Проверьте соединение и список квестов.'}
 finally{writing=false;$('#submitQuest').disabled=$('#cancel').disabled=false}
}

