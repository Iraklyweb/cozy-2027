const duoArt=new Image()
duoArt.onload=()=>{if(typeof goals!=='undefined'&&goals)paintWorld()}
duoArt.src='./duo.png'
// Pixel landscape. The calendar and the preview share one renderer.
function draw(el,n,env=conditions()){
const c=el.getContext('2d'),{month,night,kind}=env
const H=el.height/2
const scale=el.width/480
c.setTransform(scale,0,0,scale,0,0)
const winter=month===12||month<3,spring=month>=3&&month<6,summer=month>=6&&month<9,fall=month>=9&&month<12
const rain=['rain','storm'].includes(kind),snow=kind==='snow'||(winter&&kind==='offline')
const grey=rain||snow||kind==='cloud'||kind==='fog'
const t=matchMedia('(prefers-reduced-motion: reduce)').matches?2:Date.now()/1000%86400
const {sin,cos,round,floor,abs,sqrt,PI}=Math
let seed=748
const rand=()=> (seed=seed*16807%2147483647)/2147483647
function r(x,y,w,h,k){c.fillStyle=k;c.fillRect(round(x),round(y),Math.max(1,round(w)),Math.max(1,round(h)))}
function oval(x,y,w,h,k){for(let j=-h;j<=h;j++){let a=round(w*sqrt(1-j*j/(h*h)));r(x-a,y+j,2*a+1,1,k)}}
function line(x,y,u,v,k,b=1){
 const steps=Math.ceil(Math.max(abs(u-x),abs(v-y),1))
 for(let i=0;i<=steps;i++)r(x+(u-x)*i/steps,y+(v-y)*i/steps,b,b,k)
}
function glow(x,y,size,k){
 let g=c.createRadialGradient(x,y,0,x,y,size)
 g.addColorStop(0,k);g.addColorStop(1,k.slice(0,7)+'00')
 c.fillStyle=g;c.fillRect(x-size,y-size,size*2,size*2)
}
function star(x,y,k){r(x-2,y,5,1,k);r(x,y-2,1,5,k)}
const sky=night?['#152345','#434482','#df8893']:grey?['#6684ac','#a7c2d8','#fce4cb']:['#3a9dde','#86d9f4','#fff0bd']
const g=c.createLinearGradient(0,0,0,98)
sky.forEach((col,i)=>g.addColorStop(i/2,col));r(0,0,480,176,g)
if(night)for(let i=0;i<85;i++){
 const x=rand()*480,y=rand()*69
 if(i%12===0)star(x,y,'#fffadb');else r(x,y,1,1,sin(t+i)>0?'#fff6dc':'#a3a9dd')
}
glow(319,31,37,night?'#ffe6b878':'#ffdc87ef')
oval(319,31,13,13,night?'#fff4cd':'#fff5be')
if(night){oval(324,27,11,11,'#383d73');star(327,24,'#fff9cf')}
const cloud=night?'#666496':grey?'#c2d0df':'#fff8e7'
for(let i=0;i<(grey?20:8);i++){
 let x=(i*139+t*(grey?2:0.6))%590-85,y=9+(i*29)%44
 for(let j=0;j<6;j++){let h=3+(j*7+i*3)%10;oval(x+j*10,y-h/2,12,h,cloud)}
 r(x-15,y+2,90,3,cloud)
}
for(let l=0;l<3;l++)for(let x=0;x<480;x++){
 const y=64+l*13+sin(x*.028+l)*10+cos(x*.065+l)*5+rand()*2
 r(x,y,1,60,(night?['#615984','#494d79','#293f64']:['#92aacb','#658ea9','#417d8a'])[l])
 if(l===0&&y<54+sin(x*.27)*2)r(x,y,1,55-y+sin(x*.27)*2,night?'#988fb6':'#f0f5ff')
}
r(0,94,480,44,night?'#38537c':'#55afca')
for(let i=0;i<280;i++){
 let x=rand()*480+sin(t+i)*3,y=95+rand()*35
 r(x,y,rand()*10,1,abs(x-319)<rand()*35?'#ffdfa9':night?'#6181a7':'#9bdfdc')
}
const dark='#493445',wood='#874845',gold='#ffb04b',cream='#ffe2aa',windowLight=night?'#ffce55':'#81d6db'
function roof(x,y,w,h){
 for(let j=0;j<=h;j++){
 const b=round(w*(1-j/h))
 r(x-b,y-j,b*2+1,1,dark)
 if(b>1&&j>1){r(x-b+2,y-j,b*2-3,1,j%4?'#bc4944':'#933441');r(x-b+2,y-j,b,1,j%4?'#fa7650':'#d75437')}
 if(winter){r(x-b,y-j,4,2,'#fffcf2');r(x+b-3,y-j,4,2,'#d8efff')}
 }}
function windowAt(x,y){
 r(x-1,y-1,10,12,wood);r(x,y,8,9,windowLight)
 r(x+3,y,1,9,wood);r(x,y+4,8,1,wood);r(x-2,y+10,12,2,dark)
}
if(n>=18){
 for(let j=0;j<3;j++){
 let x=370+j*20,y=j===1?29:46
 r(x-9,y,18,62,'#958098');r(x-8,y,11,59,'#f4c9aa')
 roof(x,y,13,20);windowAt(x-4,y+4)
 r(x,y-27,1,8,dark);r(x+1,y-27,10,4,'#fb5265')
 }
 oval(390,100,53,16,winter?'#acd0e7':'#467464');oval(390,94,49,11,winter?'#dceaff':'#70ad69');r(348,73,80,15,'#be8c82');for(let x=348;x<428;x+=9)r(x,69,6,5,cream)
}
if(n>=12){
 c.save();c.beginPath();c.rect(0,0,201,118);c.clip()
 for(let x=0;x<192;x+=34){
 for(let i=-17;i<=17;i++)r(x+i,79,1,30-sqrt(Math.max(0,225-i*i)),i>11?'#795163':'#b87b6b')
 }
 r(0,78,199,4,dark);r(0,81,199,2,'#efbf89')
 const x=t*13%259
 for(let j=0;j<4;j++){
 let a=x-25*j
 r(a,67,23,10,j?'#227375':'#ac3241');r(a,65,23,2,dark)
 for(let w=0;w<3;w++)r(a+3+w*6,68,4,4,'#ffd785')
 for(let w of [4,17])oval(a+w,76,2,2,dark)
 }
 r(x+17,60,4,9,dark)
 for(let j=0;j<5;j++)oval(x+18-j*4,58-j*3+sin(t+j),j+2,3,'#ffffff90')
 c.restore()
}
if(n>=5){
 let x=165+sin(t*.19)*12,y=106+sin(t*2)
 r(x,y-31,2,33,dark);r(x+2,y-31,10,4,'#ff5859')
 for(let i=0;i<24;i++){r(x-i*.72,y-25+i,i*.72,1,'#fff8d8');r(x+3,y-25+i,i*.58,1,i%8<4?'#ec6850':'#ffbb60')}
 for(let i=0;i<6;i++)r(x-21+i,y+i,43-i*2,1,i<2?gold:wood)
}
const grass=winter?'#d9edfa':fall?'#eaaa53':spring?'#9edc79':'#98ce56'
for(let x=0;x<480;x++){
 let h=119+4*sin(x*.035)-Math.max(0,abs(x-230)-130)*.22
 r(x,h,1,H,winter?'#a6c7e4':fall?'#b87c4f':'#55935c')
 r(x,h+5,1,H,grass)
}
for(let j=0;j<H-123;j++)r(266+sin(j*.044)*34-j*.16,123+j,18+j*.6,1,winter?'#b9cfe5':'#edc487')
for(let i=0;i<1300;i++)r(rand()*480,125+rand()*(H-125),rand()*4,1,i%3?'#ffffff64':'#394e6f38')
function tree(x,y,h){
 const bark='#754452',leaf=fall?['#9e4043','#ed7640','#ffc451']:spring?['#ca6386','#ffabc4','#ffe2db']:['#1d6363','#399860','#96d453']
 r(x-3,y-h,7,h,bark);r(x-2,y-h,2,h,'#af6962')
 for(let j=0;j<8;j++){
 let d=j%2?1:-1,a=y-h*.4-j*h*.075,b=x+d*(13+rand()*11),e=a-11-rand()*10
 line(x,a,b,e,bark,3);line(b,e,b+d*8,e-4,bark,2);line(b,e,b-d*3,e-10,bark,2)
 if(winter){
 line(x,a-1,b,e-1,'#fffdf3',2);line(b,e-1,b+d*9,e-5,'#fffdf3',2)
 oval(b,e-8,5,2,'#e4f3ff')
 }else{
 oval(b,e,18,14,leaf[0]);oval(b,e-5,17,12,leaf[1]);oval(b-4,e-11,12,7,leaf[2])
 for(let k=0;k<15;k++)r(b-13+rand()*26,e+rand()*11-10,3,2,leaf[k%3])
 }
 }
 if(!winter){oval(x,y-h-10,22,20,leaf[1]);oval(x-5,y-h-19,18,12,leaf[2])}
}
for(let x of [8,46,110,361,435,471]){
 if((x===110&&n>=5)||(x===46&&n>=10)||(x===361&&(n>=18||month===12))||(x===435&&n>=18))continue
 tree(x,x===110||x===361?120:115,x===110||x===361?48:65)
}
if(n>=10){
 for(let i=0;i<55;i++)r(62-i*.16,65+i,20+i*.32,1,i%9?'#f6d698':'#daa27a')
 roof(72,69,17,16);windowAt(68,95)
 for(let j=0;j<4;j++){
 let a=t*.4+j*PI/2
 for(let k=2;k<36;k++)line(72+k*cos(a),73+k*sin(a),72+k*cos(a)-(k>11?6:1)*sin(a),73+k*sin(a)+(k>11?6:1)*cos(a),k%7?'#fff0c8':wood,2)
 }
 oval(72,73,4,4,wood)
}
if(n>=6){
 r(96,121,67,26,'#7bc6c0');r(96,144,68,5,wood)
 for(let i=0;i<18;i++)r(95+i*2,121-i,70-i*4,1,'#b8eee0')
 for(let i=0;i<15;i++){let x=99+i*4;r(x,135,2,10,'#38835e');oval(x,134+sin(i)*3,3,3,i%2?'#ff8397':'#ffdb71')}
 for(let x=96;x<=163;x+=11){r(x,121,2,25,'#45595a');line(x,121,129,103,'#fff8cb',2)}
 r(95,120,69,3,wood)
}

if(month===12){
 for(let j=0;j<3;j++)for(let i=0;i<33;i++){
 const w=round(i*(.58+j*.12)),y=50+i+j*19
 r(379-w,y,2*w+1,1,i<9?'#eaffff':'#195549');r(379-w,y,w+1,1,i<8?'#fff':'#29865f')
 }
 for(let j=0;j<24;j++)oval(379+sin(j*2.3)*(4+j*.7),64+j*2,2,2,['#ff5955','#fff290','#91dcff'][j%3])
 glow(379,49,15,'#ffd012');star(379,49,'#fffda4')
 for(let x=86;x<389;x++){
 const y=20+12*abs(sin((x-86)*PI/76))
 r(x,y,1,1,dark)
 if(x%9===0){const k=['#fff89b','#ff6d64','#7affda','#ffb53b'][(x/9+floor(t))%4];glow(x,y+3,6,k);r(x-1,y+1,3,4,k)}
 }
}
if(n>0&&n===(el===sample&&traveling?pastFrame.limit:total())){
 for(let j=0;j<5;j++){
 let x=42+j*78+sin(t*.4+j)*6,y=25+sin(j*4+t*.6)*7
 oval(x,y,12,14,['#ff6854','#6a52bd','#ffb132','#d84666','#50a6b1'][j]);oval(x,y,6,14,'#fff1bb');r(x-3,y+16,7,5,wood)
 }
}
const {got,item,heart,row}=drawVillage({r,oval,line,glow,star,c,el,n,H,night,winter,t,dark,wood,cream,gold,roof,windowAt})
if(el===world)mailbox(r,oval,row)
if(grey)r(0,0,480,H,'#36569226')
if(night)r(0,0,480,H,'#11194066')
if(kind==='fog')for(let j=0;j<4;j++)r(0,54+j*11,480,26,'#e5eef43c')
if(n>=1){
 c.save();c.translate(-28,row(238)-158)
 oval(155,158,20,4,dark);line(144,151,165,158,wood,4);line(144,157,165,151,wood,4)
 glow(155,149,33,'#ff9924cc')
 for(let i=0;i<7;i++){let h=round(6+abs(sin(i+t*3))*6)
 oval(146+i*3,150,2,h,'#ff722b');oval(146+i*3,152,2,h-4,'#ffe269')}
 for(let i=0;i<8;i++)r(153+sin(t+i)*9,142-(i*6+t*12)%23,1,2,gold)
 c.restore()
}
function sprite(x,y,rows,p,s=2){rows.split('/').forEach((row,j)=>[...row].forEach((a,i)=>{if(p[a])r(x+i*s,y+j*s,s,s,p[a])}))}
// A shared clock keeps the two views in phase. No movement in reduced-motion mode.
const still=matchMedia('(prefers-reduced-motion: reduce)').matches
const time=still?0:performance.now()/1000
const clamp=v=>Math.max(0,Math.min(1,v))
function ease(v){v=clamp(v);return v*v*(3-2*v)}
function pulse(s,duration,ramp){return ease(s/ramp)*ease((duration-s)/ramp)}
const meeting=time%16
const loop=time%13
const path=clamp((loop-2.8)/7.6)
const angle=PI*2*(path-sin(2*PI*path)*.085)
const depth=cos(angle),side=sin(angle)
const running=pulse(loop-2.8,7.6,.3)
const zoom=H>320?1.32:1
const foot=H-27
c.save()
c.translate(236,foot)
c.scale(zoom,zoom)
c.translate(-236,-155)
const dogX=236+side*66,dogY=146+depth*18-8*side*side
const dogScale=.605+.075*depth
const stride=angle*14
const dog={k:'#262536',d:'#454457',m:'#727586',s:'#aeb4bd',w:'#f6f1e6',g:'#ffcb50',r:'#c74435'}
function marcy(){
 c.save()
 c.translate(round(dogX*2)/2,round(dogY*2)/2)
 const front=abs(depth)<.22&&side<0,back=abs(depth)<.22&&side>0
 c.scale(depth>0&&running>.5?-dogScale:dogScale,dogScale)
 oval(0,0,28,4,'#38496766')
 const hop=round(running*(1+sin(stride))*1.6)
 const wag=sin(time*12)*6
 function tail(x,y,dir){
  const u=x+dir*(7+wag*.8),v=y-6
  line(x,y,u,v,dog.k,4);line(u,v,u+dir*(2+wag),v-7+abs(wag)*.7,dog.k,4)
  line(u,v,u+dir*(2+wag),v-7+abs(wag)*.7,dog.m,2)
 }
 function leg(x,phase,far){
  const swing=running*sin(phase)*7
  const lift=running*Math.max(0,cos(phase))*6
  const knee=x+swing*.4+(x>0?-2:1),foot=x+swing
  const color=far?dog.d:dog.s
  line(x-2,-15-hop,knee-2,-9-lift,dog.k,6)
  line(knee-2,-9-lift,foot-2,-5-lift,dog.k,6)
  line(x-1,-14-hop,knee-1,-8-lift,color,4)
  line(knee-1,-8-lift,foot-1,-4-lift,color,4)
  r(foot-4,-4-lift,8,5,dog.k);r(foot-3,-3-lift,6,3,far?dog.s:dog.w)
 }
 const facing=front||back
 const spread=facing?8:14
 leg(-spread+6,stride+PI,true);leg(spread-6,stride,true)
 c.save()
 c.translate(0,-hop)
 if(!facing)tail(16,-19,1)
 oval(0,-17,facing?12:21,10,dog.k)
 oval(0,-17,facing?10:19,8,dog.d)
 oval(0,-21,facing?9:17,4,dog.m)
 r(-8,-24,15,2,dog.s)
 c.restore()
 leg(-spread,stride,false);leg(spread,stride+PI,false)
 c.translate(0,-hop)
 if(back){
  sprite(-18,-44,'..kkk..kkkk..kkk../.kdddkkmmmmkkdddk./kdddkmmmmmmmmkdddk/kddkmmssssssmmkddk/.kkkmmmmmmmmmmkkk./...kdmmmmmmmmdk.../...kddddddddddk.../....kddddddddk..../.....kkkkkkkk.....',dog)
  r(-10,-26,21,3,dog.r);tail(-2,-12,1)
 }else if(front||running<.45){
  c.translate(front?0:-9,round(sin(time*2)))
  sprite(-21,-44,'..kkk...kkkkkk...kkk../.kdddkksmmmmmmkkdddk./kdddmmsmmmmmmmmsmdddk/kddkmmmmmmmmmmmmmkddk/kddkmwwwwmmmmwwwwmkdk/.kkkwwwwwsssswwwwwkk./...kwskkksssskkkswk../...kmmkwkssssk w kmmk../...kdmmsswwwwssmmdk../...kdmwwwkkkkwwwmdk../..kswwwwwkkkkwwwwwsk./..kwwwswsskksswswwwk./...kwsswwwddwwwsswk../...kskkwwwwwwwwkksk../....k..kwswwswk..k.../.......kswwwwsk....../........kwsswk......./.........kkkk........'.replaceAll(' ',''),dog)
  r(-2,-10,4,4,gold)
 }else{
  r(-18,-26,6,15,dog.r);r(-19,-15,5,4,gold)
  sprite(-33,-42,'.....kkkkkkk...../....kmmmmmmmkkk../...ksssssmmdddk./..kwwwwwmmkdddk./..kskkwssmkddk../.kmmkwmsmmkkk.../kksswwwwwmmk..../kkwwwsswwwsk..../.kwswwwwsskk..../..kwsswwkk....../..kwwwsk......../...kswk........./....kk..........',dog)
  r(-25,-22,4,4,'#ef7880')
 }
 c.restore()
}
if(depth<0)marcy()
if(duoArt.naturalWidth){
 c.save()
 c.imageSmoothingEnabled=true
 c.imageSmoothingQuality='high'
 for(let i=0;i<2;i++){
  const x=i?268:202,dir=i?-1:1
  const turn=pulse(meeting-(i?5.2:4.6),i?3.6:4.6,.55)
  const blinkTime=(time+(i?1.18:0))%(i?4.71:3.83)
  const blink=pulse(blinkTime-2.2,.205,.065)
  const ox=x-(i?24:36)
  oval(x,155,22,4,'#25314666')
  c.save()
  c.translate(ox,35)
  c.scale(120/1254,120/1254)
  // Outline follows the jaw, hair tips and collar. Only the head moves.
  const head=new Path2D(i?'M0 0H627V350L370 353L312 381L279 360L215 336L188 372L117 356L0 355Z':'M0 0H627V275L420 276L402 294L348 286L316 253L277 252L0 256Z')
  c.save()
  const body=new Path2D(head)
  body.rect(0,0,627,1254)
  c.clip(body,'evenodd')
  const art=()=>c.drawImage(duoArt,i?627:0,0,627,1254,0,0,627,1254)
  art()
  c.restore()
  if(turn>0){
   r(i?208:312,i?300:240,i?74:105,i?69:61,i?'#ed9f77':'#d58a60')
   if(i){r(130,337,78,30,'#392235');r(284,335,85,34,'#392235')}
  }
  const neckX=i?250:366,neckY=i?361:292
  c.translate(neckX+dir*turn*22,neckY+(i?-6:5)*turn)
  c.rotate(turn*(i?.105:.115))
  c.translate(-neckX,-neckY)
  c.clip(head)
  art()
  // Eyelids and pupils are painted inside each spectacle lens.
  const eyes=i?[[178,245,15,11],[258,251,21,12]]:[[360,176,23,12],[441,170,17,12]]
  for(const [cx,cy,w,h] of eyes){
   c.save()
   c.beginPath();c.ellipse(cx,cy,w+2,h+2,0,0,PI*2);c.clip()
   r(cx-w-3,cy-h-3,2*w+6,2*h+6,i?'#ffce9d':'#efac7b')
   const open=h*(1-blink)
   const lid=cy+3-open
   if(open>2){
    oval(cx,cy+2,w,Math.ceil(open),'#ffefe2')
    const gaze=round(cx+dir*(turn*.47+(still?0:.19*sin(time*.9)))*w)
    const eyeY=cy+round((i?-4:4)*turn)
    r(gaze-9,eyeY-12,18,24,'#321825')
    r(gaze-7,eyeY-7,5,5,'#fff1da')
   }
   line(cx-w,lid,cx+w,lid-1,'#331829',6)
   c.restore()
  }
  c.restore()
 }
 c.restore()
 if(meeting>5.7&&meeting<8.5){
  const rise=(meeting-5.7)/2.8
  c.save();c.globalAlpha=pulse(meeting-5.7,2.8,.35)
  sprite(228,46-rise*13,'.rr..rr./rwwrrrrr/rwrrrrrr/.rrrrrr./..rrrr../...rr...',{r:'#fa506a',w:'#ffd5bd'})
  c.restore()
 }
}
if(got(7)){
 const shine=1+Math.sin(time*4)
 star(205,57,'#fffce0');glow(205,57,4+shine,'#fff4ac')
 el.rewards.push([7,236+(206-236)*zoom,foot-101*zoom,20,20])
}
if(got(21)){
 r(280,108,8,4,'#af6a28');oval(284,110,3,3,gold);r(283,109,3,3,'#fff5d6')
 el.rewards.push([21,236+48*zoom,foot-45*zoom,16,16])
}
if(depth>=0)marcy()
if(got(13)){
 const xx=dogX,yy=dogY-12*dogScale
 r(xx-3,yy,2,6,'#c73952');r(xx+1,yy,2,6,'#c73952');oval(xx,yy,4,4,'#ed4b68');oval(xx,yy,2,2,gold)
 el.rewards.push([13,236+(xx-236)*zoom,foot+(yy-155)*zoom,20,19])
}
c.restore()

if(spring||fall){
 for(let i=0;i<36;i++){
 const x=(i*83+t*8+6*sin(i+t))%480,y=(i*53+t*10)%H
 r(x,y,3,2,spring?'#ffb9ce':'#d75c25');r(x+2,y-1,2,1,spring?'#fff1f0':'#ffbe56')
 }}
if(summer&&!rain){
 for(let i=0;i<18;i++){
 const x=(i*127+9*sin(t+i)+t*3)%480,y=H-60+30*sin(i*25+t*.65)
 if(night){glow(x,y,8,'#ddff61aa');r(x,y,2,2,'#fffda9')}
 else if(i%3===0){const w=round(abs(sin(t*6+i))*4);r(x-w,y,w,4,'#f57933');r(x+1,y,w,4,'#ffc84e');r(x,y,1,5,dark)}
 }
}
if(rain||snow)for(let i=0;i<(rain?220:117);i++){
 let y=(i*23+t*(rain?123:13))%(H+4)
 let x=(i*107+480+sin(i+t)*4-(rain?y*.28:0))%480
 if(rain)line(x,y,x-2,y+6,'#c1e5ff99')
 else r(x,y,i%2+1,i%2+1,'#fffdf4')
}
}

