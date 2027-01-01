const endpoint='https://sikbuitgiupvrtilqkfz.supabase.co',publishable='sb_publishable_8-dczSRmPbCkbjVA-bTY_g_3iTTxnkP'
let names,goals,past,starts={}
async function rpc(action,initial=false){
const res=await fetch(endpoint+'/rest/v1/rpc/cozy_game',{method:'POST',cache:'no-store',headers:{apikey:publishable,'Content-Type':'application/json'},body:JSON.stringify({entry:'',change:action||{},initial}),signal:AbortSignal.timeout(12000)})
if(!res.ok)throw Error()
const data=await res.json()
if(data.starts)starts=data.starts
return data
}
async function loadGame(){
if(location.hash)history.replaceState(null,'',location.pathname+location.search)
try{localStorage.removeItem('cozy-2027/device')}catch{}
try{
const game=await rpc({},true)
;({names,goals,past}=game.content)
trackers=game.trackers||{};save=game.progress
$('#party').textContent=names.join(', ')+' и Марси'
$('#loading').hidden=true
$('#game').hidden=false
start();checkMail()
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})
}catch{
$('#loading').hidden=false
$('#loading').innerHTML='Не удалось загрузить игру. <button onclick="location.reload()">Повторить</button>'
}
}
