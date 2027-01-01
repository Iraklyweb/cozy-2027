const endpoint='https://sikbuitgiupvrtilqkfz.supabase.co',publishable='sb_publishable_8-dczSRmPbCkbjVA-bTY_g_3iTTxnkP'
let names,goals,past,secret
const storage='cozy-2027/device'
function logout(){location.reload()}
async function rpc(action,init=false){
const res=await fetch(endpoint+'/rest/v1/rpc/cozy_game',{method:'POST',cache:'no-store',headers:{apikey:publishable,'Content-Type':'application/json'},body:JSON.stringify({entry:secret,change:action||{},initial:init}),signal:AbortSignal.timeout(10000)})
if(!res.ok)throw Error()
const result=await res.json()
if(!result){if(!init)logout();throw Error('denied')}
return result
}
async function login(){
draw($('#preview'),0)
const form=$('form'),msg=$('form small'),button=$('form button')
if(!endpoint){msg.textContent='Облачная игра ещё настраивается.';button.disabled=true;$('input').disabled=true;return}
const pin=$('form input')
pin.id='pin'
pin.addEventListener('input',()=>{pin.value=pin.value.replace(/[^0-9]/g,'').slice(0,4)})
const valid=value=>/^[a-f0-9]{64}$/.test(value)
let device=''
try{device=localStorage.getItem(storage)||''}catch{}
const box=document.createElement('div')
box.innerHTML='<p>Первый вход в этом браузере? Откройте личную ссылку из файла с QR-кодом или выберите сам HTML-файл ниже.</p><label>Файл с QR-кодом<input type=file accept=".html" id=invite></label>'
button.before(box)
function accept(value){
 if(!valid(value))return false
 device=value
 box.hidden=true
 msg.textContent=''
 pin.focus()
 return true
}
function readLink(){
 const value=location.hash.slice(1)
 if(value)history.replaceState(null,'',location.pathname+location.search)
 if(!accept(value)&&!accept(device))box.hidden=false
}
readLink()
window.addEventListener('hashchange',readLink)
$('#invite').onchange=async e=>{
 const file=e.target.files[0]
 if(!file)return
 const match=file.size<100000&&(await file.text()).match(/href="https:\/\/iraklyweb\.github\.io\/cozy-2027\/#([a-f0-9]{64})"/)
 if(!match||!accept(match[1]))msg.textContent='Выберите личный HTML-файл с QR-кодом игры.'
 e.target.value=''
}
form.onsubmit=async e=>{
e.preventDefault()
if(!valid(device)){msg.textContent='Для первого входа нужен файл с QR-кодом или личная ссылка.';return}
button.disabled=true
msg.textContent='Проверяем доступ…'
secret=device+':'+pin.value
try{
const game=await rpc({},true)
try{localStorage.setItem(storage,device)}catch{}
;({names,goals,past}=game.content)
save=game.progress
$('header b').textContent='🌱 '+names.join(' & ')
pin.value=''
form.hidden=true
$('#invite').disabled=true
$('#game').hidden=false
start()
}catch(err){
msg.textContent=err.message==='denied'?'Проверьте PIN-код и личную ссылку.':'Нет соединения с игрой. Попробуйте снова.'
button.disabled=false
}
}
}
