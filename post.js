const post=$('#post'),postKey='cozy-2027-post',mailNote=$('#mailNote')
let ticket='',unread=0,outgoing=false,mailBusy=false,draftId='',draftText=''
try{ticket=localStorage.getItem(postKey)||''}catch{}
function setFlag(n){
 unread=n
 const badge=$('#mailCount')
 badge.hidden=!n
 badge.textContent=n>99?'99+':n?String(n):''
 $('#mailButton').setAttribute('aria-label','Личная почта · новых '+n)
 if(goals)paintWorld()
}
function signOut(){
 ticket='';draftId=draftText=''
 try{localStorage.removeItem(postKey)}catch{}
 $('#letters').replaceChildren()
 $('#compose').reset()
 $('#postLogin').reset()
 $('#postLogin').hidden=false
 $('#postBody').hidden=true
 $('#postTitle').textContent='Личная почта'
 mailNote.textContent=''
 setFlag(0)
}
function letterList(letters,today){
 const list=$('#letters')
 list.replaceChildren()
 for(const item of letters.filter(l=>l.mine===outgoing)){
  const d=document.createElement('details'),h=document.createElement('summary'),p=document.createElement('p')
  h.textContent=(item.day>today?'⏳ Откроется ':item.seen?'💌 ':item.mine?'✉️ ':'📩 Новое · ')+dayText(item.day)
  p.textContent=item.body
  d.append(h,p);list.append(d)
  d.ontoggle=async()=>{
   if(d.open&&!item.mine&&!item.seen&&await mailRequest({op:'read',id:item.id})){
    item.seen=true;h.textContent='💌 '+dayText(item.day)
   }
  }
 }
 if(!list.children.length)list.textContent=outgoing?'Отправленных писем пока нет':'Пока нет писем'
}
async function mailRequest(act,secret=ticket){
 if(!secret||mailBusy)return false
 mailBusy=true
 const quiet=act.op==='flag'
 if(!quiet)mailNote.textContent='Проверяем почту…'
 try{
  const r=await fetch(endpoint+'/rest/v1/rpc/cozy_post',{method:'POST',headers:{apikey:publishable,'Content-Type':'application/json'},body:JSON.stringify({ticket:secret,act}),cache:'no-store',signal:AbortSignal.timeout(12000)})
  if(!r.ok)throw Error()
  const data=await r.json()
  if(data.denied){signOut();mailNote.textContent='Ключ не подошёл. Проверьте его и попробуйте снова.';return false}
  if(!ticket){
   ticket=secret
   if($('#keepKey').checked)try{localStorage.setItem(postKey,ticket)}catch{}
   $('#secret').value=''
  }
  setFlag(data.unread)
  if(quiet)return true
  mailNote.textContent=''
  $('#postLogin').hidden=true
  $('#postBody').hidden=false
  $('#postTitle').textContent='Почта · '+names[data.me]
  $('#recipient').textContent='Кому — '+names[1-data.me]
  $('#deliver').min=data.today
  if(act.op!=='read')letterList(data.letters,data.today)
  return true
 }catch{
  if(!quiet)mailNote.textContent='Нет подтверждения. Проверьте соединение и повторите.'
  return false
 }finally{mailBusy=false}
}
function switchBox(sent){
 outgoing=sent
 $('#inbox').setAttribute('aria-pressed',!sent)
 $('#sent').setAttribute('aria-pressed',sent)
}
async function openMail(){
 if(mailBusy)await new Promise(resolve=>{const timer=setInterval(()=>{if(!mailBusy){clearInterval(timer);resolve()}},80)})
 switchBox(false)
 mailNote.textContent=''
 $('#postBody').hidden=true
 $('#postLogin').hidden=!!ticket
 post.showModal()
 if(ticket)await mailRequest({op:'list'})
}
$('#postLogin').onsubmit=e=>{e.preventDefault();mailRequest({op:'list'},$('#secret').value.trim())}
$('#logout').onclick=()=>{if(!mailBusy)signOut()}
for(const id of ['inbox','sent'])$('#'+id).onclick=()=>{
 if(mailBusy)return
 switchBox(id==='sent');mailRequest({op:'list'})
}
$('#compose').onsubmit=async e=>{
 e.preventDefault()
 if(mailBusy)return
 const body=$('#message').value.trim(),day=$('#deliver').value||null
 if(!body){mailNote.textContent='Напишите пару слов.';return}
 const fingerprint=JSON.stringify([day,body])
 if(fingerprint!==draftText){draftText=fingerprint;draftId=crypto.randomUUID()}
 const form=e.target
 form.inert=true
 if(await mailRequest({op:'send',body,day,id:draftId})){
  form.reset();draftText=draftId=''
  $('#writeLetter').open=false
  mailNote.textContent=day?'Доставка · '+dayText(day):'Письмо отправлено!'
 }
 form.inert=false
}
post.onclose=()=>{$('#secret').value='';$('#letters').replaceChildren()}
function checkMail(){
 if(ticket&&goals&&!document.hidden&&!post.open)mailRequest({op:'flag'})
}
setInterval(checkMail,45000)
document.addEventListener('visibilitychange',checkMail)
function postHit(e){
 const b=world.getBoundingClientRect()
 return Math.abs(480*(e.clientX-b.left)/b.width-200)<23&&Math.abs(world.height/2*(e.clientY-b.top)/b.height-world.mailY)<25
}
world.addEventListener('click',e=>{if(postHit(e)){e.stopImmediatePropagation();openMail()}},true)
world.addEventListener('pointermove',e=>{if(postHit(e)){e.stopImmediatePropagation();world.style.cursor='pointer';world.title='Личная почта'}},true)
function mailbox(r,oval,row){
 const y=world.mailY=row(185)
 oval(200,y+24,15,4,'#35213955')
 r(196,y,8,25,'#422d35');r(198,y,3,24,'#c2834f')
 r(184,y-10,32,22,'#372e42');r(187,y-13,26,6,'#372e42')
 r(186,y-8,28,17,'#b74c48');r(189,y-11,22,7,'#f58962')
 r(189,y-6,16,15,'#732f45');r(191,y-4,12,10,'#fff5ce')
 for(let j=0;j<6;j++){r(191+j,y-4+j,2,1,'#da9160');r(201-j,y-4+j,2,1,'#da9160')}
 r(209,y-(unread?26:0),3,unread?27:15,'#372e42')
 r(211,y+(unread?-26:10),11,7,unread?'#ffdc55':'#944336')
 if(unread){r(195,y-27,4,9,'#ffea7b');r(195,y-16,4,3,'#ffea7b')}
}
