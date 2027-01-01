const endpoint='',publishable=''
let names,goals,past,secret
const storage='cozy-2027/entry'
function logout(){localStorage.removeItem(storage);location.reload()}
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
form.onsubmit=async e=>{
e.preventDefault()
button.disabled=true
msg.textContent='Проверяем доступ…'
secret=$('input').value.trim()
try{
const game=await rpc({},true)
localStorage.setItem(storage,secret)
;({names,goals,past}=game.content)
save=game.progress
$('header b').textContent='🌱 '+names.join(' & ')
$('input').value=''
form.hidden=true
$('#game').hidden=false
start()
}catch(err){
msg.textContent=err.message==='denied'?'Ключ не подходит.':'Нет соединения с игрой. Попробуйте снова.'
button.disabled=false
}
}
if(localStorage.getItem(storage)){$('input').value=localStorage.getItem(storage);form.requestSubmit()}
}
