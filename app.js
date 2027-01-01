const $=s=>document.querySelector(s),key='duo2027-v1',online=location.protocol!=='file:',api='./save'
let save={},page=0,owner=-1,status=0,timer,busy=false
const count=()=>Object.keys(save).length,xp=()=>goals.reduce((a,g,i)=>a+(save[i]?g[2]:0),0)
const awards=[['🌱','Первые шаги',1],['🏡','С новосельем',3],['🔥','Вошли во вкус',5],['🌷','Наш сад',6],['🐟','Пруд у дома',10],['🌉','Экватор',12],['🏘️','Целая деревня',18],['🎆','Мы это сделали!',23]]
function stats(){
let now=new Date(),p=Math.min(100,Math.max(0,(now-new Date(2027,0,1))/315360000)),n=count(),x=xp(),lv=1+Math.floor(x/250)
$('#level').textContent='★ Ур. '+lv+' · '+x+' XP'
$('.stats').innerHTML=[['Прошло 2027 года',p.toFixed(1).replace('.',',')+'%',p,'#83d6ff'],['Квесты',n+' / 23 · '+Math.round(n/23*100)+'%',100*n/23,'#a5ea8a'],['До ур. '+(lv),250-x%250+' XP',x%250/2.5,'#ffd475']].map(([a,b,v,k])=>`<div><div class=row>${a}<b>${b}</b></div><div class=track><div class=fill style="background:${k};width:${v}%"></div></div></div>`).join('')
$('footer').innerHTML='До конца 2027 года осталось дней — '+Math.ceil((100-p)*3.65)+' · '+(online?'Общая игра в облаке':'Сохранение только в этом браузере')+'<br><br><button onclick="backup()">Скачать прогресс</button> <button onclick="restore()">Загрузить прогресс</button>'
}
function render(){
stats();draw($('#world'),count())
$('nav').innerHTML=['Квесты 2027','Награды','Итоги 2026'].map((v,i)=>`<button class="${page===i?'active':''}" onclick="page=${i};render()">${v}</button>`).join('')
let list=goals.map((g,i)=>i).filter(i=>owner<0||owner===+(i>=10))
$('#filters').innerHTML=page===1?'<strong>Коллекция наград · '+awards.filter(a=>count()>=a[2]).length+' / 8</strong>': ['Все',...names].map((v,i)=>`<button class="${owner===i-1?'on':''}" onclick="owner=${i-1};render()">${v}</button>`).join('')+(page?'':`<strong>${list.filter(i=>save[i]).length} из ${list.length}</strong><select aria-label="Статус" onchange="status=+this.value;render()">${['Все квесты','В процессе','Готово'].map((v,i)=>'<option value="'+i+'" '+(i===status?'selected':'')+'>'+v+'</option>').join('')}</select>`)
let html=''
if(page===0){
for(let i of list){
let [title,cat,pts]=goals[i],date=save[i]
if(status&&status!==1+Number(!!date))continue
html+=`<article class="${date?'done':''}"><button class=check aria-label="${date?'Отменить':'Завершить'} · ${title}" aria-pressed="${!!date}" onclick="toggle(${i},this)">${date?'✓':''}</button><div><small>${names[+(i>=10)]} · ${cat}</small><b>${title}</b>${date?'<small>Готово · '+new Date(date).toLocaleDateString('ru')+'</small>':''}</div><em title="${({25:'Необычный',50:'Редкий',100:'Эпический',250:'Легендарный'})[pts]}">+${pts} XP</em></article>`
}
}else if(page===1){
for(let [icon,title,min] of awards)html+='<article><span style="font-size:32px">'+(count()>=min?icon:'🔒')+'</span><div><b>'+title+'</b><small>'+Math.min(count(),min)+' / '+min+' квестов</small></div></article>'
}else for(let j=0;j<3;j++){
html+='<h3>'+['Запомнилось','Получилось по плану','Осталось в 2026 году'][j]+'</h3>'
past.forEach((a,i)=>{if(owner>=0&&i!==owner)return
html+='<article style="align-items:start"><div><b>'+names[i]+' · '+a[j].length+'</b>'+(a[j].length?a[j].map((v,k)=>'<p>'+[["🏅","🌟","🏆","💫"][k%4],"✅","☁️"][j]+' '+v+'</p>').join(''):'<p>Нет записей</p>')+'</div></article>'})
}
$('main').innerHTML=html||'<p>Здесь пока нет квестов</p>'
}
function flash(msg){let t=$('#toast');t.hidden=false;t.textContent=msg;clearTimeout(timer);timer=setTimeout(()=>t.hidden=true,3200)}
async function sync(action){
if(busy){if(action)flash("Идёт обновление, повторите нажатие");return false}
busy=true
try{
let next
next=(await rpc(action)).progress
if(JSON.stringify(save)!==JSON.stringify(next)){save=next;render()}
return true
}catch{flash('Не удалось прочитать или сохранить игру. Проверьте доступ.');return false}finally{busy=false}
}
async function toggle(id,btn){
let date=save[id]?null:new Date().toISOString(),lv=Math.floor(xp()/250),box=btn.getBoundingClientRect()
if(!await sync({id,date}))return
if(!date)return flash('Квест снова открыт')
let a=awards.find(a=>a[2]===count())
flash('✨ +'+goals[id][2]+' XP'+(lv<Math.floor(xp()/250)?' · Новый уровень!':'')+(a?' · '+a[1]:' · Квест выполнен!'))
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)for(let j=0;j<16;j++){
let f=document.createElement('i');f.textContent='✦';f.style.left=box.left+'px';f.style.top=box.top+'px';document.body.append(f)
f.animate([{},{transform:'translate('+(Math.random()*180-60)+'px,'+(-Math.random()*150)+'px)',opacity:0}],800).onfinish=()=>f.remove()
}}
function backup(){let a=document.createElement('a');a.href='data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify({duo2027:save}));a.download='duo2027.json';a.click()}
function restore(){let f=document.createElement('input');f.type='file';f.accept='.json';f.onchange=async()=>{try{let all=JSON.parse(await f.files[0].text()).duo2027;if(!all||all.constructor!==Object||!Object.entries(all).every(([i,v])=>goals[+i]&&String(+i)===i&&new Date(v).toISOString()===v))throw Error();if(confirm('Заменить текущий прогресс сохранением из файла?')&&await sync({all}))flash('Игра загружена')}catch{flash('Не удалось прочитать файл игры')}};f.click()}
function start(){render();setInterval(stats,60000);if(online)setInterval(()=>{if(!document.hidden)sync()},12000);else addEventListener('storage',()=>sync())

if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(()=>{if(!document.hidden)draw($('#world'),count())},220)
}
login()