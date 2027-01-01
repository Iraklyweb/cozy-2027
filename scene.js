function draw(el,n){
const c=el.getContext('2d'),r=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.floor(x),Math.floor(y),w,h)}
let seed=43,R=()=> (seed=seed*16807%2147483647)/2147483647
for(let i=0;i<92;i++)r(0,i,480,1,`hsl(${207-i*.26} 80% ${68+i*.32}%)`)
for(let i=0;i<18;i++){let x=R()*480,y=R()*41;for(let j=0;j<8;j++)r(x+R()*32,y+R()*5,14,3,'#fff7de')}
for(let j=-12;j<=12;j++)r(367-Math.sqrt(157-j*j),29+j,2*Math.round(Math.sqrt(157-j*j)),1,'#fff4ab')
for(let l=0;l<3;l++)for(let x=0;x<480;x++){
let y=56+l*13+Math.sin(x*.041+l)*8+Math.cos(x*.078+l)*5+R()*3
r(x,y,1,75,['#92b7da','#629db6','#448c91'][l])}
r(0,85,480,35,'#61c6d6')
for(let i=0;i<220;i++)r(R()*480,85+R()*23,2+R()*11,1,'#9fe2da')
function tree(x,y,h){
r(x-2,y-h,4,h,'#67464a')
for(let i=0;i<3;i++)for(let j=0;j<h*.47;j++){
let w=Math.floor(j*.55)
r(x-w,y-h+i*h*.2+j,2*w+1,1,'#175869')
r(x-w,y-h+i*h*.2+j,w+1,1,i===0?'#45aa82':'#278579')
}}
for(let x=0;x<480;x+=7)if(Math.abs(250-x)>108)tree(x,102,25+R()*42)
for(let x=0;x<480;x++)r(x,98+4*Math.sin(x*.03),1,45,'#78bc65')
r(0,111,480,25,'#9fd765')
for(let i=0;i<730;i++)r(R()*480,104+R()*32,2,1,['#629e54','#cbeb79','#fff29a','#fff'][i%4])
for(let j=0;j<35;j++)r(284-j*1.65,101+j,14+j,1,'#edc78d')
if(n>=3){
r(263,71,57,32,'#935448');r(266,71,51,29,'#ffe0a0');r(306,46,7,22,'#834947')
for(let j=0;j<29;j++){r(291-j*1.2,45+j,3+j*2.4,2,'#743949');r(292-j*1.13,46+j,1+j*2.26,1,j%5?'#e96442':'#ff9962')}
r(285,83,13,20,'#754044');r(294,94,2,2,'gold')
for(let x of [270,302]){r(x,81,11,13,'#87484a');r(x+2,83,7,9,'#ffbf55');r(x+5,83,1,9,'#87484a')}
}else for(let j=0;j<37;j++){r(292-j,67+j,2*j+1,1,'#bc5535');r(292-j,67+j,j,1,'#ffc45c');r(292-j*.38,67+j,j*.69,1,'#633948')}
for(let i=0;i<Math.min(14,Math.floor(n/2));i++)tree(329+i*10,114,32+i%3*6)
if(n>=6)for(let i=0;i<13;i++){r(113+i*5,113,1,9,'green');r(112+i*5,112,4,4,i%2?'pink':'orange')}
if(n>=10)for(let j=-8;j<=8;j++)r(80-4*Math.sqrt(66-j*j),122+j,8*Math.sqrt(66-j*j),1,'#53bcca')
if(n>=12)for(let i=0;i<10;i++)r(53+i*6,118,5,7,'#a56a49')
if(n>=18)for(let x of [35,405,436]){r(x,89,23,17,'#ffd891');for(let i=0;i<16;i++)r(x+11-i,74+i,i*2,1,'#bc5247');r(x+8,94,6,12,'#693740')}
if(n===goals.length)for(let i=0;i<200;i++)r(R()*480,R()*60,2,2,['gold','white','pink'][i%3])
function sprite(x,y,rows,p){rows.split('/').forEach((line,j)=>[...line].forEach((v,i)=>{if(p[v])r(x+i*2,y+j*2,2,2,p[v])}))}
for(let i=0;i<2;i++){
let x=187+i*31
r(x-3,115,25,3,'#529858')
sprite(x,85,(i?'...hhhh.../..hhhhhh../.hhhhhhhh./.hhhssssh./.hhssdsdh./.hhsssssh./.hhsssshh./.hhbbbbhh./.hbbbbbbh.': '..hh.hh.../.hhhhhhhh./hhhhhhhhh./.hhsssssh./.hhssdsds./.hsssssss./..hssss.../..bbbbbb../.bbbbbbbb.')+'/..bbbbbb../.sbbbbbbss/.sbbbbbb../..dddddd../..dd..dd../..dd..dd../.ddd..ddd.',{h:i?'#984536':'#422939',s:'#ffc096',b:i?'#ec5268':'#4850a0',d:'#252640'})}
sprite(208,102,'d...d..../ddddd..../gwgwg...d/gdgddgggd/.wdwgggg./..gggggg./..d...d..',{d:'#303042',g:'#737187',w:'#fff3de'})
}

const baseDraw=draw
draw=function(el,n){
baseDraw(el,n)
const c=el.getContext('2d'),now=new Date(),month=now.getMonth(),hour=now.getHours()
const winter=month===11||month<2,autumn=month>=8&&month<=10
if(winter||autumn){
const pixels=c.getImageData(0,0,480,136),d=pixels.data
for(let i=0;i<d.length;i+=4)if(d[i+1]>d[i]+25&&d[i+1]>d[i+2]+30){
if(winter){d[i]=d[i+1]+14;d[i+2]=d[i+1]+65;d[i+1]+=48}
else{d[i]=d[i+1]+44;d[i+1]-=28}
}
c.putImageData(pixels,0,0)
}
if(hour<7||hour>=19){
c.fillStyle='#231c6090';c.fillRect(0,0,480,136)
c.fillStyle='#fff9bf'
for(let i=0;i<42;i++)c.fillRect(i*83%480,i*i*13%40,1,1)
if(n>=3)for(let x of [272,304])c.fillRect(x,83,7,9)
}
if(autumn||winter){
c.fillStyle=winter?'#fff':'#f98835'
for(let i=0;i<85;i++)c.fillRect((i*71+Math.round(4*Math.sin(i+Date.now()/900)))%480,(i*31+Math.floor(Date.now()/110))%136,2,2)
}
}
