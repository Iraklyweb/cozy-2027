// Both pages share the same progress snapshot. Coordinates use a 320 x 252 grid.
const rooms=document.querySelector('section .panorama'),inside=document.querySelector('#inside')
const homeItems=new Map([[0,'Рабочее место'],[1,'Книжный шкаф'],[3,'Карта Европы'],[4,'Сундук'],[8,'Глобус'],[14,'Копилка'],[17,'Полка с книгами'],[19,'Гардероб']])
let inHouse=false,focusReward=-1,clearFocus
const quiet=matchMedia('(prefers-reduced-motion: reduce)')
function owned(id){return !!(save[id]&&goals[id]&&active(goals[id]))}
function selectRoom(home){
 inHouse=home
 $('#yardTab').setAttribute('aria-pressed',String(!home))
 $('#homeTab').setAttribute('aria-pressed',String(home))
 $('#roomLinks').hidden=!home
 $('#sceneTip').textContent=home?'Нажмите на предмет, чтобы увидеть дату. Свайп вправо — во двор.':'Нажмите на дом или смахните влево, чтобы войти.'
}
function goRoom(home,id=-1){
 selectRoom(home)
 clearTimeout(clearFocus)
 focusReward=id
 if(id>=0)clearFocus=setTimeout(()=>{focusReward=-1;paintWorld()},3600)
 paintWorld()
 rooms.scrollTo({left:home?rooms.clientWidth:0,behavior:quiet.matches?'instant':'smooth'})
}
rooms.addEventListener('scroll',()=>{
 const home=rooms.scrollLeft>rooms.clientWidth/2
 if(home!==inHouse){selectRoom(home);paintWorld()}
},{passive:true})
function roomLinks(){
 const links=$('#roomLinks')
 links.replaceChildren()
 for(const [id,name] of homeItems)if(owned(id)||(id===4&&chestStage())){
  const b=document.createElement('button')
  b.textContent=name+' ↗'
  b.onclick=()=>details(id)
  links.append(b)
 }
 if(!links.children.length)links.textContent='Здесь появятся награды за ваши квесты.'
}
function visitReward(){
 const id=inspected
 $('#memory').close()
 goRoom(homeItems.has(id),id)
 rooms.scrollIntoView({block:'center',behavior:quiet.matches?'instant':'smooth'})
}
function markObject(el,focusRewardId=focusReward){
 if(focusRewardId<0)return
 const hit=el.rewards?.find(a=>a[0]===focusRewardId)
 if(!hit)return
 const [,x,y,w,h]=hit,c=el.getContext('2d')
 c.save()
 c.setTransform((el===inside||el.id==='sampleHome')?3:2,0,0,(el===inside||el.id==='sampleHome')?3:2,(el===inside||el.id==='sampleHome')?(el.width-960)/2:0,0)
 c.lineWidth=2;c.strokeStyle='#fff49b';c.shadowColor='#ff9926';c.shadowBlur=10
 c.beginPath();c.roundRect(x-w-2,y-h-2,2*w+4,2*h+4,5);c.stroke();c.restore()
}
function homeHit(e){
 const inside=e.currentTarget
 const b=inside.getBoundingClientRect(),x=160+((e.clientX-b.left)/b.width-.5)*inside.width/3,y=252*(e.clientY-b.top)/b.height
 const pick=inside.rewards.filter(([,a,b,w,h])=>Math.abs(x-a)<=w+3&&Math.abs(y-b)<=h+3)
 return pick[0]
}
inside.addEventListener('click',e=>{
 const pick=homeHit(e);if(pick)details(pick[0])
})
function drawHome(sky,inside=document.querySelector("#inside"),owned=id=>!!(save[id]&&goals[id]&&active(goals[id]))){
 const c=inside.getContext('2d')
 c.setTransform(3,0,0,3,(inside.width-960)/2,0)
 c.fillStyle='#673937';c.fillRect(-40,0,400,252)
 for(let j=-40;j<360;j+=10){c.fillStyle='#462c32';c.fillRect(j,0,2,252);c.fillStyle='#945547';c.fillRect(j+2,0,1,252)}
 c.save();c.beginPath();c.rect(0,0,320,252);c.clip()
 const t=quiet.matches?0:performance.now()/1000
 const {night,kind,month}=sky
 const cream='#ffe6bd',ink='#342232',wood='#884835',edge='#562c32',oak='#d4844b',honey='#ffbd67',sun='#ffedb1',jade='#296865',mint='#77d2b2',rose='#cb5550'
 const {round,sin,cos}=Math
 function r(x,y,w,h,k){c.fillStyle=k;c.fillRect(round(x),round(y),round(w),round(h))}
 function block(x,y,w,h,k,b=2){r(x,y,w,h,ink);r(x+b,y+b,w-2*b,h-2*b,k)}
 function oval(x,y,w,h,k){for(let dy=-h;dy<=h;dy++){let a=round(w*Math.sqrt(1-dy*dy/h/h));r(x-a,y+dy,2*a+1,1,k)}}
 function line(x,y,a,b,k,d=1){const l=Math.max(Math.abs(a-x),Math.abs(b-y),1);for(let i=0;i<=l;i++)r(x+(a-x)*i/l,y+(b-y)*i/l,d,d,k)}
 function light(x,y,radius,k){
 const g=c.createRadialGradient(x,y,0,x,y,radius)
 g.addColorStop(0,k);g.addColorStop(1,k.slice(0,7)+'00');r(x-radius,y-radius,radius*2,radius*2,g)
 }
 function plank(x,y,w){block(x,y,w,7,wood,1);r(x+1,y+1,w-2,2,honey)}
 function plant(x,y,s){
 c.save();c.translate(x,y);c.scale(s,s)
 for(let i=-2;i<=2;i++){line(0,-7,i*6,-32+Math.abs(i)*6,jade,2);oval(i*6,-32+Math.abs(i)*6,5,8,i%2?'#448862':'#80af59');r(i*6,-34+Math.abs(i)*6,2,7,'#b6cd67')}
 block(-8,-13,16,13,'#b65a40');block(-10,-15,20,5,'#fc955f',1);c.restore()
 }
 function books(x,y,num){
 for(let i=0;i<num;i++){const h=[17,14,19,15][i%4];block(x+6*i,y-h,7,h,[jade,rose,honey,'#4b73a0','#d49975'][i%5],1);r(x+6*i+1,y-h+4,5,1,sun)}
 }
 inside.rewards=[]
 function hit(id,x,y,w,h){inside.rewards.push([id,x,y,w,h])}
 // Timber, wallpaper and wide floorboards.
 r(0,0,320,252,'#477571')
 for(let x=2;x<320;x+=12){r(x,0,2,140,'#3d6665');for(let y=12;y<140;y+=15){r(x+6,y,1,5,'#638980');r(x+5,y+2,3,1,'#638980')}}
 for(let x=0;x<320;x+=12){r(x,128,12,39,edge);r(x+1,128,10,37,wood);r(x+2,128,2,37,'#ab6143')}
 plank(0,124,320);plank(0,161,320)
 for(let j=0;j<8;j++){
 const y=168+j*11
 r(0,y,320,11,edge)
 for(let x=-((j*31)%75);x<320;x+=75){
 r(x+1,y,74,10,j%2?'#bd7448':'#ce8150');r(x+1,y,74,1,'#edaa6c');r(x+9,y+4,26,1,'#a55b3a');r(x+45,y+7,17,1,'#a55b3a')
 }}
 for(let x of [0,146,310]){block(x,0,10,165,wood);r(x+2,0,2,160,oak)}
 block(-2,-4,324,15,wood);r(0,4,320,2,oak)
 // The river seen through the window.
 block(161,21,78,96,oak);block(165,25,70,87,night?'#34446c':'#86ccee')
 oval(207,46,10,10,night?'#fff0c7':'#fff199')
 for(let i=0;i<66;i++){
  let h=69+round(8*sin(i*.14))
  r(167+i,h,1,110-h,night?'#514871':'#79a4b5')
  r(167+i,88,1,22,night?'#335177':'#59abc2')
 }
 for(let i=0;i<23;i++){let x=168+i*19%62
 if(night)r(x,30+i*19%33,1,1,sun)
 r(x,89+i*13%19,3,1,'#ffe7bd88')
 if(kind==='snow'||kind==='rain'||month===12)r(x,28+(i*9+t*16)%78,1,kind==='rain'?4:2,'#f0fcff')
 }
 for(let x of [184,198,214])r(x,25,3,86,edge)
 r(165,63,70,4,edge);plank(157,111,85)
 for(let i=0;i<83;i++){let w=round(14-8*sin(i/82*Math.PI))
 for(let x of [158,241-w]){r(x,24+i,w,1,rose);r(x+2,24+i,2,1,'#fa8c62')}}
 block(155,19,90,5,honey,1)
 for(let x of [158,231])r(x,69,10,4,honey)
 if(!night)light(195,84,85,'#ffdd8844')
 // Upper shelves, map, and souvenirs.
 plank(14,63,68);plank(248,61,59)
 if(owned(1)){block(15,15,66,49,wood);books(19,39,9);plank(16,38,64);books(21,63,8);hit(1,48,40,34,26)}
 else{plant(31,63,.95);block(49,38,22,25,cream);heart(60,50)}
 
 function heart(x,y){oval(x-3,y-2,3,3,rose);oval(x+3,y-2,3,3,rose);for(let i=0;i<7;i++)r(x-6+i,y+i,13-2*i,1,rose)}
 if(owned(3)){
 block(90,19,50,43,oak);block(94,23,42,35,'#93c8c7',1)
 for(let [x,y,w,h] of [[107,40,10,7],[118,36,9,8],[114,46,4,6],[125,45,6,4]])oval(x,y,w,h,'#78954f')
 oval(123,44,3,3,rose);r(123,42,1,1,sun);hit(3,115,40,25,22)
 }else{
 oval(113,40,17,17,ink);oval(113,40,14,14,cream);line(112,39,112,30,edge,2);line(112,39,120,43,edge,2)
 }
 if(owned(17)){books(252,61,8);hit(17,275,48,30,15)}
 else plant(281,61,1.1)
 if(owned(19)){
 block(248,77,59,98,wood);plank(245,73,65)
 for(let x of [252,278]){block(x,83,25,73,oak);block(x+4,87,17,56,'#b56341',1)}
 r(271,120,3,6,sun);r(281,120,3,6,sun);plank(248,156,59)
 hit(19,277,122,31,48)
 }else plant(279,175,2.15)
 // Woven rug, sofa and cushions.
 oval(168,211,116,30,edge);oval(168,209,114,28,'#a74742');oval(168,209,106,24,'#efb366');oval(168,209,102,22,'#b74843')
 for(let j=-4;j<=4;j++)for(let k=-5;k<=5;k++)r(167+j*19+k,208+Math.abs(k),2,2,'#e99263')
 oval(199,178,49,7,'#57263866')
 block(153,128,91,49,edge);block(156,125,85,38,'#d6594b')
 r(160,129,77,3,'#fa9670');r(198,129,2,24,'#9d403e')
 for(let x of [160,217]){block(x,136,19,18,jade);r(x+3,139,12,2,mint);r(x+8,144,3,3,honey)}
 block(157,153,83,13,'#ee7853')
 for(let x of [150,233])block(x,146,14,28,rose)
 for(let x of [156,231])r(x,176,5,5,ink)
 // A workstation only appears when the job is complete.
 if(owned(0)){
 light(79,111,72,'#76e2ff58')
 oval(75,186,68,8,'#58263766')
 for(let x of [19,117])block(x,142,18,44,wood)
 block(112,145,24,35,oak)
 for(let y of [148,158,168]){block(114,y,20,9,wood,1);r(121,y+3,6,2,honey)}
 block(12,132,130,15,wood);r(14,134,126,4,honey);r(14,141,126,2,'#be6b43')
 r(18,147,96,2,'#79ffdc')
 block(80,111,10,20,'#566076');block(67,129,36,5,'#8794b0',1)
 block(47,74,79,48,'#565673');block(50,77,73,41,'#1c284a')
 r(52,79,69,6,'#344877');for(let i=0;i<3;i++)r(54+i*4,81,2,2,[rose,honey,mint][i])
 for(let i=0;i<7;i++){
  const a=57+(i%3)*4
  r(a,88+i*4,7,2,[mint,'#ff9db8',honey][i%3]);r(a+9,88+i*4,13+i%4*7,2,'#91bdeb')
 }
 
 if(Math.floor(t*2)%2)r(91,112,2,3,sun)
 r(112,119,3,1,mint)
 block(20,103,42,30,'#798aa4');block(23,106,36,24,'#4a74aa',1)
 r(24,121,34,8,'#268285');oval(49,112,4,4,sun)
 for(let i=-9;i<=9;i++)r(35+i,112+Math.abs(i),1,12-Math.abs(i),'#87d6b2')
 block(16,132,51,6,'#bac4d2',1);r(35,133,13,2,'#5c6483')
 block(71,131,38,7,'#30324c',1)
 for(let j=0;j<2;j++)for(let i=0;i<9;i++)r(73+i*4,132+j*3,3,2,j?mint:'#d5dcff')
 oval(114,134,4,3,ink);r(114,132,1,2,mint)
 block(125,122,11,12,cream);block(134,124,5,7,wood,1)
 for(let j=0;j<3;j++)r(129+sin(t*3+j)*2,119-(t*5+4*j)%11,2,3,'#fff7ccaa')
 // Desk chair, armrests and wheels.
 oval(78,206,28,5,'#48253866');block(75,181,6,20,'#597086')
 for(let x of [58,77,96]){line(77,197,x,202,ink,3);oval(x+1,205,3,3,ink)}
 block(57,173,43,12,'#22636a');block(60,145,37,34,'#20454f')
 block(64,141,29,9,'#398786');r(63,151,4,22,mint);r(91,151,3,22,'#3d9392');r(68,168,21,4,'#33858a')
 for(let x of [53,98]){r(x,164,4,13,ink);r(x-2,163,9,3,ink)}
 hit(0,77,139,66,69)
 }else{
 block(28,121,89,48,wood);plank(25,117,95)
 for(let x of [31,73]){block(x,125,40,37,oak);r(x+15,130,11,3,wood)}
 plant(50,117,1.15)
 block(76,93,21,24,cream);heart(86,104)
 }
 // Coffee table and collectibles.
 oval(195,213,46,8,'#51243866')
 for(let x of [163,222])block(x,195,6,18,wood,1)
 plank(157,190,78)
 if(owned(8)){
 block(164,185,23,5,wood,1);r(174,179,4,6,wood)
 oval(175,168,15,15,ink);oval(175,168,13,13,'#51abd2')
 oval(170,165,6,7,'#97c55c');oval(182,172,4,6,'#a8df73');r(175,156,1,25,'#fff4c069')
 hit(8,175,171,17,20)
 }else plant(175,190,.65)
 if(owned(14)){
 oval(213,179,15,10,'#fa8d90');r(197,176,6,7,'#c85466');r(206,175,2,3,ink);r(206,167,6,6,'#f27d81')
 r(210,170,9,2,ink);oval(215,161+Math.round(2*sin(t*2)),5,5,honey);r(214,158+sin(t*2)*2,2,6,sun)
 hit(14,214,174,18,18)
 }
 const stage=owned(4)?5:inside.id==='inside'?chestStage():traveling?pastFrame.coins:$('#stage').value==='current'?chestStage():0
 if(stage){
 block(248,191,52,32,wood);block(249,185,50,14,oak);r(250,197,48,4,honey)
 for(let x of [254,289])r(x,187,5,34,honey)
 block(268,196,11,12,honey,1);r(272,200,3,5,ink)
 for(let j=0;j<stage;j++){
  const x=253+j*10
  for(let y=0;y<=j;y++){oval(x,189-y*3,5,2,'#b47125');oval(x,188-y*3,4,1,sun)}
 }
 if(stage===5)for(let j=0;j<4;j++){const a=255+j*12,b=180+sin(t*2+j)*3;r(a-3,b,7,1,sun);r(a,b-3,1,7,sun)}
 hit(4,274,204,28,20)
 }
 for(const x of [89,244]){
  r(x,8,2,14,ink);oval(x,25,4,5,sun);r(x-6,20,13,3,ink);light(x,27,23,'#ffbd5466')
 }
 for(let i=0;i<12;i++)r(12+i*24,44+(i*29+t*3)%163,1,1,'#fff8c88a')
 c.restore()
}
