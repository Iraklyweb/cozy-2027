// Quest slots are stable across renames and deletions.
const prizes=[
 'Рабочий стол с ноутбуком','Книжный шкаф','Флаг Сербии','Карта Европы','Сундук с золотом','Мансарда с балконом','Турник во дворе','Сияющая улыбка','Глобус путешественника','Пляж с шезлонгом',
 'Мастер-класс со шнауцерами','Учебная доска','Площадка для хендлинга','Розетка участника выставки','Золотая копилка','Беседка в саду','Терраса с цветами','Полка английских книг','Коврик для йоги','Гардероб','Скамейка для двоих','Наручные часы','Грумерский стол с инструментами'
]
const closeDate=stamp=>new Date(stamp).toLocaleDateString('ru-RU',{timeZone:'Europe/Belgrade',day:'numeric',month:'long',year:'numeric'})
let inspected=null
function details(i){
 if(!goals[i]||!active(goals[i]))return
 inspected=i
 const d=$('#memory')
 $('#memoryTitle').textContent=goals[i][0]
 $('#memoryOwner').textContent=people()[who(i)]+' · '+goals[i][1]+' · '+goals[i][2]+' XP'
 $('#memoryDate').textContent=save[i]?'Выполнено · '+closeDate(save[i]):'В процессе'
 $('#memoryReward').textContent=prizes[i]?(save[i]?'В вашем мире · ':'Награда · ')+prizes[i]:''
 $('#visit').hidden=!save[i]||!prizes[i]
 $('#visit').textContent=homeItems.has(i)?'Показать в доме':'Показать во дворе'
 if(!d.open)d.showModal()
}
function updateMemory(){
 if(!$('#memory').open)return
 if(!goals[inspected]||!active(goals[inspected]))$('#memory').close()
 else details(inspected)
}
function locateReward(e){
 const el=e.currentTarget,b=el.getBoundingClientRect()
 const x=(e.clientX-b.left)*480/b.width,y=(e.clientY-b.top)*el.height/2/b.height
 const hits=(el.rewards||[]).map(([id,cx,cy,w,h])=>({id,d:Math.hypot((cx-x)/w,(cy-y)/h)})).sort((a,b)=>a.d-b.d)
 return hits[0]?.d<=1.14?hits[0].id:null
}
const world=$('#world')
function doorway(e){
 const b=world.getBoundingClientRect(),x=480*(e.clientX-b.left)/b.width,y=world.height/2*(e.clientY-b.top)/b.height
 return x>=184&&x<=327&&y>=76&&y<=161
}
world.addEventListener('click',e=>{const id=locateReward(e);if(id!==null)details(id);else if(doorway(e))goRoom(true)})
world.addEventListener('pointermove',e=>{const id=locateReward(e);world.style.cursor=id===null&&!doorway(e)?'default':'pointer';world.title=id===null?(doorway(e)?'Войти в дом':''):prizes[id]})
function sizeWorld(){
 const height=matchMedia('(max-width:700px)').matches?756:608
 const pixels=height===756?960:1194
 if(inside.width!==pixels)inside.width=pixels
 for(const el of [world,$('#sample')])if(el.height!==height)el.height=height
 if(typeof goals!=='undefined'&&goals){rooms.scrollLeft=inHouse?rooms.clientWidth:0;paintWorld();if(!inHouse)drawHome(conditions());else draw(world,count())}
}
window.addEventListener('resize',sizeWorld)
sizeWorld()
function drawVillage({r,oval,line,glow,star,c,el,n,H,night,winter,t,dark,wood,cream,gold,roof,windowAt}){
 const preview=el.id==='sample'
 const simulated=preview?new Set(goals.map((g,i)=>i).filter(i=>active(goals[i])).slice(0,n)):null
 const got=i=>!!(goals[i]&&active(goals[i])&&(preview?simulated.has(i):save[i]))
 el.rewards=[]
 const q=(H-160)/144
 const row=y=>Math.round(160+(y-160)*q)
 const ink='#372f48',pine='#265753',teal='#48aa9e',red='#c94950',white='#fff5d6',blue='#4679ae',pink='#fb98aa'
 function item(id,x,y,w,h,fn){
 if(!got(id))return
 c.save();c.translate(x,y);fn();c.restore()
 el.rewards.push([id,x,y,w,h])
 }
 function post(x,y,h){r(x,y,4,h,dark);r(x,y,2,h,'#cb8461')}
 function table(w){post(-w,3,13);post(w-4,3,13);r(-w,0,w*2,5,dark);r(-w,0,w*2,2,'#e09152')}
 function flower(x,y,k){r(x,y,2,10,pine);r(x-3,y+5,4,2,teal);oval(x,y,4,3,k);r(x-1,y-1,3,3,gold)}
 function board(x,y,w,h){r(x,y,w,h,dark);r(x+2,y+2,w-4,h-4,cream)}
 function heart(x,y){
 for(let j=0;j<6;j++)r(x-5+j,y+j,11-j*2,1,red)
 oval(x-3,y-1,2,2,red);oval(x+3,y-1,2,2,red)
 }
 function pup(x,y,k){
 const bounce=Math.round(Math.sin(t*3+x)*2)
 r(x-6,y-7,14,6,k);r(x-6,y-2,3,5,ink);r(x+4,y-2,3,5,ink)
 line(x+7,y-5,x+11,y-10+bounce,k,2)
 r(x-11,y-16+bounce,12,12,k);r(x-13,y-17+bounce,4,7,ink);r(x-2,y-17+bounce,4,7,ink)
 for(let a of [-9,-4]){r(x+a,y-13+bounce,4,2,white);r(x+a,y-11+bounce,2,2,ink)}
 r(x-8,y-8+bounce,7,6,white);r(x-6,y-9+bounce,3,3,ink)
 }
 // Low fences frame the bank. Keep clearings for new objects.
 for(const [x0,x1] of [[0,166],[340,480]]){
  for(let j=0;j<2;j++)r(x0,142+j*7,x1-x0,3,wood)
  for(let x=x0;x<x1;x+=22){post(x,137,20);r(x-1,136,6,3,winter?white:cream)}
 }
 function shrub(x,y,s){
  oval(x,y+1,s+3,4,'#27394a42')
  for(let j=-1;j<=1;j++){
   const a=x+j*s*.6,b=y-s*.42+Math.abs(j)*4
   oval(a,b,s*.52|0,s*.58|0,pine)
   oval(a,b-3,s*.52|0,s*.43|0,winter?'#e2f6ff':'#68a75f')
   for(let k=0;k<3;k++)r(a-6+k*5,b+Math.sin(k*4+j)*3,3,3,winter?'#b53546':pink)
  }
 }
 for(const x of [7,25,87,399,475])shrub(x,160,12)
 for(const x of [4,475])for(let j=0;j<4;j++)shrub(x,row(187+j*34),14+j%2*3)
 for(const x of [157,333]){
  post(x,row(176)-24,27)
  r(x-4,row(176)-30,12,13,dark);r(x-2,row(176)-28,8,8,gold);r(x-6,row(176)-32,16,3,wood)
  if(night)glow(x+2,row(176)-24,23,'#ffc249e0')
 }
 for(const [i,x,y] of [[6,117,188],[4,44,202],[11,374,194],[14,439,196],[10,408,253],[18,46,237],[20,98,283],[12,339,284],[22,441,286]]){
  if(!homeItems.has(i)&&got(i))continue
  shrub(x,row(y),9)
  if(!winter)for(let j=0;j<4;j++)flower(x-24+j*5,row(y)-7+Math.sin(j)*4,j%2?white:pink)
 }
 // The front door leads to the full-size interior.
 const loft=got(5)
 const house=n>=3||[...homeItems.keys(),5,16].some(got)
 if(house){
 oval(254,158,90,8,'#36284945')
 const top=loft?66:88
 r(184,top,144,70+88-top,dark);r(188,top,136,154-top,'#e9ac77')
 for(let j=top;j<153;j+=7)r(188,j,136,2,'#d28d5b')
 r(187,120,139,5,wood);r(187,151,139,5,wood)
 for(let x of [188,222,256,290,321])post(x,top,153-top)
 r(299,top-29,11,25,wood);r(297,top-30,15,4,dark)
 for(let j=0;j<5;j++){const k=(t+j)%5;oval(305-k*3,top-34-k*4,2+Math.round(k),3,'#fffefa7f')}
 for(let j=0;j<24;j++){
 const w=83-j*1.45
 r(256-w,top-j,w*2,2,j<3?dark:j%5===0?'#8e3842':'#c5523d')
 if(j>3)for(let x=192+j;x<319-j;x+=12)r(x,top-j,6,1,'#e9774b')
 if(winter&&j>18)r(256-w,top-j,w*2,1,'#fff6db')
 }
 for(let x of [203,282]){
  board(x,101,26,33);r(x+3,104,20,27,night?'#ffbd60':'#8cced6')
  r(x+11,103,3,30,wood);r(x+2,115,22,3,wood);r(x-3,133,32,4,dark)
  if(night)glow(x+12,117,22,'#ffcb653d')
 }
 board(239,105,34,51);r(242,108,28,47,teal);r(246,112,20,19,pine)
 r(247,114,18,14,night?gold:'#ace2d9');r(255,112,2,18,wood);r(246,120,20,2,wood)
 r(263,137,4,4,gold);r(236,153,40,5,wood)
 r(233,101,46,6,dark);r(230,97,52,5,wood)
 r(182,157,148,4,dark)
 if(loft)item(5,255,77,54,12,()=>{for(let x=-44;x<=44;x+=22)windowAt(x-4,-10)
 r(-56,5,112,4,dark);for(let x=-55;x<=55;x+=10)post(x,-3,10);r(-56,-5,112,3,wood)})
 }else{
 for(let j=0;j<58;j++){r(251-j,97+j,j*2+1,1,'#ba5433');r(251-j,97+j,j,1,'#ffbe5a');r(251-j*.45,97+j,j*.87,1,dark)}
 line(251,97,191,155,cream,2);line(251,97,310,155,cream,2)
 r(250,82,2,17,dark);r(252,82,14,7,red)
 }


 item(2,173,89,15,23,()=>{post(-9,-10,62);for(let i=0;i<3;i++)r(-5,-10+6*i,22,6,[red,blue,white][i]);r(-2,-4,4,7,white)})




 item(16,354,151,24,18,()=>{r(-27,3,55,7,dark);for(let x=-21;x<25;x+=11){post(x,-8,13);flower(x,-15,pink)}r(-26,-5,54,4,wood)})
 item(15,423,143,28,23,()=>{roof(0,-7,32,19);post(-24,-6,23);post(20,-6,23);r(-28,15,56,4,dark);r(-19,4,38,5,wood);heart(0,-3)})
 item(9,49,138,40,20,()=>{oval(0,5,38,14,'#ffe0a2');post(-14,-13,24);for(let j=0;j<12;j++)r(-14-j*1.4,-22+j,3+j*3,2,j%4?red:white)
 line(-3,-2,7,9,blue,4);r(7,9,21,4,white)})

 item(6,123,row(186),24,22,()=>{post(-20,-17,36);post(16,-17,36);r(-22,-19,44,5,blue);for(let x of [-10,9]){r(x,-15,2,10,dark);oval(x,-3,4,4,gold);oval(x,-3,2,2,ink)}})
 item(18,57,row(230),34,17,()=>{r(-28,-7,56,17,pink);r(-27,-5,55,2,red);oval(-27,1,5,9,red);r(16,-13,6,18,teal);r(17,-15,4,3,white)})
 item(20,82,row(275),39,22,()=>{for(let x of [-26,22])post(x,-10,26);for(let y of [-10,-4,4])r(-31,y,62,5,wood);heart(0,-19+Math.sin(t))})
 item(11,364,row(190),23,21,()=>{post(-16,0,20);post(12,0,20);board(-21,-17,42,29);r(-18,-14,36,23,pine);for(let i=0;i<3;i++)r(-13,-10+i*6,25-i*5,2,white)})

 item(10,395,row(239),42,24,()=>{
  for(let x of [-22,14]){r(x-6,-10,13,17,x<0?blue:red);oval(x,-17,7,8,'#f0b48d');r(x-7,-24,15,6,dark);r(x-4,-17,2,2,ink);r(x+3,-17,2,2,ink);r(x-1,-13,3,1,red);r(x-5,6,4,8,ink);r(x+2,6,4,8,ink)}
  pup(-29,17,dark);pup(2,18,'#9ca9b1');pup(35,16,cream)
 })
 item(12,356,row(282),25,19,()=>{for(let x of [-17,12]){r(x,-13,5,26,red);r(x-4,11,13,3,dark)}r(-16,-4,30,4,cream);pup(0,9+Math.sin(t*3)*4,dark)})
 item(22,433,row(280),23,20,()=>{table(20);r(-16,-19,3,19,dark);r(-16,-19,17,3,dark);r(-1,-19,2,8,dark);r(6,-9,7,9,teal);line(9,-11,17,-3,white,2);line(17,-11,9,-3,white,2)})
 return {got,item,heart,row}
}

loadGame()
