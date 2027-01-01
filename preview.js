// The preview has its own canvases, navigation and selection. It never writes to save.
const previewStrip=$('#previewStrip'),sample=$('#sample'),sampleHome=$('#sampleHome')
let previewHome=false,previewFocus=-1,previewSet=new Set(),previewCount=0
function previewPage(home){
 previewHome=home
 $('#previewYard').setAttribute('aria-pressed',String(!home))
 $('#previewHouse').setAttribute('aria-pressed',String(home))
}
function choosePreview(home,instant=false){
 previewPage(home)
 previewStrip.scrollTo({left:home?previewStrip.clientWidth:0,behavior:instant||quiet.matches?'instant':'smooth'})
}
function paintPreview(both=false){
 const [month,kind]=$('#season').value.split('/')
 const sky={month:traveling?pastFrame.month:+month,kind:traveling?'offline':kind,night:$('#night').checked}
 if(both||!previewHome){draw(sample,previewCount,sky);markObject(sample,previewFocus)}
 if(both||previewHome){drawHome(sky,sampleHome,id=>previewSet.has(id));markObject(sampleHome,previewFocus)}
}
function previewHint(){
 if(traveling){
  $('#previewText').textContent=previewFocus<0?'Выберите предмет, чтобы узнать дату получения.':prizes[previewFocus]+' · '+closeDate(pastFrame.marks[previewFocus])
  return
 }
 $('#previewText').textContent=previewFocus<0?'Нажмите на предмет или выберите награду из списка.':people()[who(previewFocus)]+' · '+goals[previewFocus][0]+(save[previewFocus]?' · Выполнено '+closeDate(save[previewFocus]):' · Ещё не выполнено')
}
function previewPick(id,move=true){
 previewFocus=id
 $('#previewReward').value=String(id)
 if(id>=0&&move)choosePreview(homeItems.has(id))
 previewHint()
 paintPreview(true)
}
function previewRefresh(){
 const stage=$('#stage').value
 const current=stage==='current'
 let ids=goals.map((g,i)=>i).filter(i=>active(goals[i]))
 $('#badges').hidden=!traveling
 if(traveling)ids=historyFrame()
 else{
 previewCount=current?count():stage==='all'?ids.length:Math.min(+stage,ids.length)
 const ordered=ids.filter(i=>save[i]).concat(ids.filter(i=>!save[i]))
 previewSet=new Set(ordered.slice(0,previewCount))
 }
 if(!previewSet.has(previewFocus))previewFocus=-1
 const items=ids.filter(i=>previewSet.has(i)&&prizes[i])
 const picker=$('#previewReward')
 picker.replaceChildren(new Option('Найти награду · '+items.length,-1),...items.map(i=>new Option((homeItems.has(i)?'Дом · ':'Двор · ')+prizes[i],i)))
 picker.hidden=!items.length
 picker.value=String(previewFocus)
 previewHint()
 sampleHome.width=inside.width
 paintPreview(true)
}
function openAtlas(){
 const list=milestones()
 $('#stage').replaceChildren(new Option('Все награды · '+total(),'all'),new Option('Как сейчас · '+count(),'current'),...list.filter(([n])=>n<total()).map(([n,t])=>new Option(t+' · '+n,n)))
 const {month,night}=conditions()
 $('#season').selectedIndex=month===12?4:month<3?0:month<6?1:month<9?2:3
 $('#night').checked=night
 previewFocus=-1
 $('#atlas').showModal()
 $('#atlas').scrollTop=0
 timeMode(false)
 choosePreview(inHouse,true)
}
previewStrip.addEventListener('scroll',()=>{
 const home=previewStrip.scrollLeft>previewStrip.clientWidth/2
 if(home!==previewHome){previewPage(home);paintPreview()}
},{passive:true})
$('#stage').onchange=()=>{previewFocus=-1;previewRefresh()}
$('#season').onchange=$('#night').onchange=()=>paintPreview(true)
$('#previewReward').onchange=e=>previewPick(+e.target.value)
sample.onclick=e=>{
 const id=locateReward(e)
 if(id!==null)previewPick(id,false)
 else if(doorway(e))choosePreview(true)
}
sampleHome.onclick=e=>{
 const pick=homeHit(e)
 if(pick)previewPick(pick[0],false)
}
window.addEventListener('resize',()=>{if($('#atlas').open){previewRefresh();choosePreview(previewHome,true)}})


loadGame()

