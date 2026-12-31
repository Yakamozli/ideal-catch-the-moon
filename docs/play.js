'use strict';
const $=id=>document.getElementById(id),c=$('scene'),g=c.getContext('2d',{alpha:false}),pi=Math.PI,tau=pi*2,{sin,cos,abs,min,max,sqrt,random:r}=Math,
clamp=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,q)=>a+(b-a)*q,ease=q=>clamp(q)**2*(3-2*clamp(q))
let w,h,u,dpr,portrait,wide,tm=0,last=0,scene='home',modal='',practice=false,quiet=false,unlocked=false,ctx,notice,slow=0,quality=1
const config={muted:false,calm:false,thrower:false,best:0,bestSolo:0,hq:false}
try{Object.assign(config,JSON.parse(localStorage.getItem('catch-moon-v1')||'{}'))}catch{}
function save(){try{localStorage.setItem('catch-moon-v1',JSON.stringify(config))}catch{}}
function notify(str){$('note').textContent=str;$('note').hidden=false;clearTimeout(notice);notice=setTimeout(()=>$('note').hidden=true,2300)}
const images={}
for(const name of ['sky','sea','actors']){
 let im=new Image;images[name]=im;im.onload=()=>{if(name!=='actors')cacheSky()};im.src=name+'.webp'
}
const ready=k=>images[k].naturalWidth>0
const canvas=()=>document.createElement('canvas'),back=canvas(),logo=canvas()
function resize(){
 w=innerWidth;h=innerHeight;portrait=w<=h;wide=w/h>2.3;u=min(h,w*.72)
 dpr=min(6144/w,3456/h,sqrt(11000000/(w*h)),config.hq?max(2,devicePixelRatio||1,wide?min(3,6144/w):1):devicePixelRatio||1)*quality
 c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);g.setTransform(dpr,0,0,dpr,0,0)
 $('safety').textContent=portrait?'建议横屏 · 请在驻车时体验':'请在驻车时体验'
 cacheSky()
}
function cacheSky(){
 if(!w)return
 back.width=c.width;back.height=c.height
 const b=back.getContext('2d'),main=scene==='home',im=main?images.sky:images.sea
 b.setTransform(dpr,0,0,dpr,0,0);b.fillStyle='#041335';b.fillRect(0,0,w,h)
 if(!im.naturalWidth)return
 const iw=im.naturalWidth,ih=im.naturalHeight
 if(main&&portrait){
  let ph=min(w*.595,h*.48),top=h*.533-ph/2
  b.drawImage(im,0,top,w,ph)
  let t=b.createLinearGradient(0,top,0,top+ph)
  ;[[0,'#041335'],[.13,'#04133500'],[.8,'#04133500'],[1,'#041335']].forEach(([x,C])=>t.addColorStop(x,C))
  b.fillStyle=t;b.fillRect(0,top-1,w,ph+2)
 }else if(main&&w/h>2.1&&ready('sea')){
  const z=h*1.91
  b.save()
  b.drawImage(im,0,0,iw*.5,ih,0,0,z*.5,h)
  b.drawImage(im,iw*.5,0,iw*.5,ih,w-z*.5,0,z*.5,h)
  let mask=b.createLinearGradient(0,0,w,0)
  for(let [t,v] of [[0,1],[z*.336/w,1],[z*.495/w,0],[1-z*.495/w,0],[1-z*.34/w,1],[1,1]])mask.addColorStop(t,'rgba(0,0,0,'+v+')')
  b.globalCompositeOperation='destination-in';b.fillStyle=mask;b.fillRect(0,0,w,h)
  b.globalCompositeOperation='destination-over'
  b.drawImage(images.sea,0,0,w,h)
  b.restore()
 }else if(!main&&portrait){
   b.drawImage(im,0,h*.86-w*.86,w,w)
   let top=h*.86-w*.86,gr=b.createLinearGradient(0,top,0,top+w)
   ;[[0,'#041335'],[.22,'#04133500'],[.88,'#04133500'],[1,'#041335']].forEach(([x,C])=>gr.addColorStop(x,C))
   b.fillStyle=gr;b.fillRect(0,top-1,w,w+2)
 }else b.drawImage(im,0,0,w,h)
 if(main){
 let q=b.createLinearGradient(0,h*.72,0,h);q.addColorStop(0,'#07143200');q.addColorStop(1,'#020c2a75')
 b.fillStyle=q;b.fillRect(0,.72*h,w,.28*h)}
}
function dot(x,y,r,C){g.beginPath();g.arc(x,y,max(.01,r),0,tau);g.fillStyle=C;g.fill()}
function glow(x,y,r,c){if(r<.1)return;let v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,c);v.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,v)}
function line(x,y,X,Y,C,d){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=C;g.lineWidth=d;g.stroke()}
function grad(y,Y,...a){let l=g.createLinearGradient(0,y,0,Y);a.forEach((v,i)=>l.addColorStop(i/(a.length-1),v));return l}
function label(s,x,y,size,C='#fff',weight=700){
 g.save();g.font=weight+' '+size+'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC","Noto Sans CJK JP",sans-serif';g.fillStyle=C;g.textAlign='center';g.textBaseline='middle';g.shadowColor='#010632';g.shadowBlur=4*dpr;g.shadowOffsetY=2*dpr;g.strokeStyle='#18215e9a';g.lineJoin='round';g.lineWidth=size*.135;g.strokeText(s,x,y);g.shadowColor='transparent';g.fillText(s,x,y);g.restore()
}
function oval(x,y,a,b,C,l=0){g.beginPath();g.ellipse(x,y,max(.1,a),max(.1,b),0,0,tau);if(l){g.lineWidth=l;g.strokeStyle=C;g.stroke()}else{g.fillStyle=C;g.fill()}}
function glint(x,y,size,C='#fff6ca'){
 g.save();g.translate(x,y);g.scale(size,size);g.beginPath();g.moveTo(0,-1.35);g.quadraticCurveTo(.1,-.11,1,0);g.quadraticCurveTo(.1,.11,0,1.35);g.quadraticCurveTo(-.1,.11,-1,0);g.quadraticCurveTo(-.1,-.11,0,-1.35);g.closePath();g.fillStyle=C;g.fill();g.restore()
}
// 糖果星星与表情都用矢量绘制，缩放时保持边缘清晰
function face(x,y,k,mood,night=false){
 g.save();g.translate(x,y);g.scale(k,k);g.lineCap='round'
 const ink=night?'#26316e':'#612a31'
 for(let i of [-1,1]){
  let a=i*.344
  oval(i*.514,.13,.154,.083,night?'#f994c2':'#ff8a72')
  if(mood==='joy'||mood==='sleep'||(tm%3.6<.115&&mood!=='wow')){
   g.beginPath();g.moveTo(a-.106,-.046);g.quadraticCurveTo(a,mood==='sleep'?.086:-.27,a+.106,-.046);g.lineWidth=.058;g.strokeStyle=ink;g.stroke()
  }else{
   oval(a,-.065,.094,.139,ink);dot(a-.025,-.122,.042,'white');dot(a+.037,-.032,.016,'#ffc4e9')
  }
 }
 if(mood==='sleep'||mood==='wow')oval(0,.117,.066,.084,ink)
 else{
 g.beginPath();g.moveTo(-.146,.083);g.quadraticCurveTo(0,.145,.146,.083);g.bezierCurveTo(.12,.37,-.12,.37,-.146,.083);g.fillStyle=ink;g.fill();g.clip();oval(0,.273,.121,.089,'#ff6474')
 }
 g.restore()
}
function star(x,y,size,turn=0,color='#ffb21f',mood='smile'){
 g.save();g.translate(x,y);g.rotate(turn);g.scale(size,size)
 if(size>u*.016)glow(0,0,2.55,'#ffba4982')
 const p=i=>{let t=i*pi/5-pi/2,q=i%2?.572:1.12;return [q*cos(t),q*sin(t)]}
 g.beginPath()
 for(let i=0;i<=10;i++){
  let [a,b]=p(i),[c,d]=p(i+1),[e,f]=p(i-1),j=i%2?.15:.39
  g.lineTo(mix(a,e,j),mix(b,f,j));g.quadraticCurveTo(a,b,mix(a,c,j),mix(b,d,j))
 }
 g.closePath();g.lineJoin='round';g.strokeStyle='#fffbd4';g.lineWidth=.105;g.stroke()
 g.fillStyle=grad(-1,.86,'#fffed2','#fff050','#ffce24',color);g.fill()
 g.strokeStyle='#ffe46a';g.lineWidth=.036;g.stroke()
 if(size>u*.026){face(0,0,.78,mood);oval(-.102,-.674,.05,.084,'white');dot(-.612,-.177,.052,'white')}
 g.restore()
}
function meteor(i){
 let f=(tm+i*2.82)%6.1/1.46;if(f>1)return
 let x=(.78-.5*f-i*.176)*w,y=h*(-.08+.405*f),dx=.14*u
 g.save();g.globalAlpha=sin(f*pi)*.8
 let gr=g.createLinearGradient(x,y,x+dx,y-dx*.51)
 gr.addColorStop(0,'#fff9c4');gr.addColorStop(1,'#71eaff00');line(x,y,x+dx,y-dx*.51,gr,.003*u)
 glint(x,y,u*.007);g.restore()
}
const strokes=[
'M34 10Q25 21 12 24 M62 10L87 23 M29 31Q55 46 93 47 M72 28Q46 45 8 49 M22 69L79 67L81 55L22 56L21 81Q20 91 47 90L75 89Q87 89 88 81 M49 57L49 67',
'M23 9L22 82Q21 92 12 87 M8 30L36 27 M8 61L33 49 M62 9L67 15 M45 24L87 20 M53 28L60 40 M79 26L72 41 M38 45L94 40 M38 64L94 59 M63 48L50 71Q73 78 91 89 M82 63Q73 88 39 91',
'M32 9Q24 33 7 47 M23 32L22 91 M57 8L68 19 M42 35L87 31 M64 35L64 85 M44 60L83 56 M35 89L93 85',
'M11 88Q25 75 24 16L79 12L80 78Q80 94 61 86 M28 39L73 36 M27 61L74 58',
'M44 7L51 13 M12 21L87 18 M29 33L30 46L73 44L74 31L30 32 M12 66L13 56L89 53L87 63 M13 91Q37 88 37 69L62 68L62 82Q62 91 76 90Q91 90 91 81',
'M15 9Q12 37 9 58 M7 83L7 84','M14 68Q21 77 5 87']
function paintTitle(){
 logo.width=2400;logo.height=540;let b=logo.getContext('2d');b.scale(3,3);b.lineJoin=b.lineCap='round'
 const group=[[0,31,43,-.12,1.07],[0,144,37,.025,1],[6,244,41,0,1],[1,278,25,-.096,1.07],[2,393,25,.03,1.04],[3,497,18,-.085,1.19],[4,620,18,.08,1.16],[5,750,28,.12,1.15]]
 for(let pass=0;pass<4;pass++)for(let [i,x,y,angle,scale] of group){
  b.save();b.translate(x+50*scale,y+50*scale+[10,6,3,0][pass]);b.rotate(angle);b.scale(scale,scale);b.translate(-50,-50)
  let gold=i>=3&&i<=5,gr=b.createLinearGradient(0,0,0,102)
  gr.addColorStop(0,gold?'#fff9c4':'#fff');gr.addColorStop(.45,gold?'#ffe88c':'#fff8df');gr.addColorStop(1,gold?'#ffbd38':'#a7eaff')
  b.strokeStyle=['#192058','#43358d',gold?'#ef722f':'#559ae9',gr][pass]
  b.lineWidth=(i===5?18:i===4?11:12)+[14,8,1,0][pass]
  b.stroke(new Path2D(strokes[i]));b.restore()
 }
 
}
const grains=Array.from({length:175},()=>[r(),r(),r(),r()*tau])
function skyDust(){
 meteor(0);meteor(1)
 g.save();g.globalCompositeOperation='lighter'
 for(let [x,y,z,a] of grains){
 let X=(x*w+tm*(.8+z*2))%w,Y=(y*h+.016*u*sin(a+tm*.6))%h
 g.globalAlpha=.5+.45*sin(a+tm*(1+z))
 if(y<.68||portrait){
 if(z>.9)glint(X,Y,u*.0058,'#dacaff')
 else dot(X,Y,max(.55,.0019*u*z),'#c0e4ff')
 }else if(scene!=='home'||abs(x-.51)<.214)line(X,Y,X+u*.026*z,Y,z>.64?'#ffcb6e9a':'#58fbff88',max(.6,u*.002*z))
 }
 g.restore()
}
function title(){
 const wave=sin(tm*1.66)*.005*u
 let yy,sz
 if(portrait){
  let b=w*.93,y=clamp(h*.533-min(w*.595,h*.48)*.5-b*.14,.173*h,.262*h)
  g.drawImage(logo,.51*w-b/2,y-b*.1125+wave,b,.225*b)
  yy=y+.157*b;sz=clamp(w*.043,13,26)
 }else{
  let b=min(w*.389,u*.83),y=h*.449+wave
  let x=w*.507
  g.save();g.translate(x+.008*b,y-.321*b);g.rotate(-.048)
  g.drawImage(logo,35,31,765,459,-b*.313,-b*.17,b*.57,b*.342)
  g.restore()
  g.drawImage(logo,824,0,1576,453,x-b*.50,y-b*.143,b,b*.283)
  glint(x+b*.229,y-.46*b,.022*b);glint(x-b*.486,y-.104*b,b*(.021+.005*sin(5*tm)))
  glint(x+b*.30,y+.099*b,b*.017)
  yy=y+b*.206;sz=max(14,min(u*.035,w*.021))
  let a=(w/h>2.1?1.91*h:w)*.295,f=h*.351
  glow(a,f,u*(.102+.016*sin(tm*3)),'#ffb93443')
  for(let j=0;j<4;j++)glint(a+.059*u*cos(j*1.57+tm),f+.056*u*sin(j*1.57+tm),u*(.006+.004*sin(j+tm*4)))
 }
 label('一起接住星星，点亮月亮',w*.5,yy,sz,'#fff9eb',800)
 for(let a of [-1,1])glint(w*.5+a*sz*6.35,yy,sz*.33,'#ffdf68')
}
// 投星轨迹、接星判定和计时使用归一化世界坐标。
const worlds=['星灯湾','极光海','鲸歌岛'],goals=[4,5,6],tints=['#ffe47a','#76ffe1','#ffb5ea']
let level=0,points=0,total=0,streak=0,best=0,thrown=0,caught=0,misses=0,
boat=.746,target=.746,velocity=0,aim=.74,ring=.64,ball=null,aimId=null,boatId=null,until=0,
gameTime=0,age=0,hit=0,launchAt=-10,lastText='',messageAt=-20,fly=[],dust=[],rings=[],lastTap=-9,keyset=new Set,transition=0
const limits=q=>clamp(q,.568,.929),leftAim=x=>limits(mix(.568,.929,clamp((x-.05)/.41)))
function loc(){return {x:.122*w+.123*u,y:.868*h-.211*u,end:.832*h}}
function widthBoat(){return min(w*.166,u*.247)}
function arc(from,to,q){
 let f=loc(),z=q*(1-q)
 return [mix(f.x,to*w,q),mix(f.y,f.end,q)-z*h*(portrait?1.14:1.30)]
}
const flight=()=>[2.28,2.06,1.84][level]*(config.calm?1.26:1)
function resetHands(){aimId=boatId=null;keyset.clear()}
function burst(x,y,n=26,C='#ffdf79',power=1){
 for(let j=0;j<n;j++){let a=r()*tau,d=(.034+.24*r())*power
 dust.push({x,y,dx:d*cos(a),dy:d*sin(a)-.05,t:0,life:.39+r()*.74,C,j})}
 if(dust.length>500)dust.splice(0,dust.length-500)
}
// 扩散的星环、爱心焰火和水花
let sparks=[]
function pulseAt(x,y,type,R){
 sparks.push({x:x/w,y:y/h,time:tm,type,R});if(sparks.length>12)sparks.shift()
}
function showPulse(){
 sparks=sparks.filter(p=>tm-p.time<1.25)
 for(let p of sparks){
  let heart=p.type==='heart',splash=p.type==='splash',t=(tm-p.time)/(splash?.68:heart?1.24:.71)
  if(t>=1)continue
  let r=p.R*u*(1-(1-t)**3)
  g.save();g.translate(w*p.x,h*p.y);g.globalAlpha=1-t*t
  if(!heart){
   for(let k=0;k<2;k++)oval(0,0,r*(1-k*.26),r*(1-k*.26)*(splash?.26:1),k?'#ffeb98bd':'#adffffdf',u*.005*(1-t)+.4)
  }
  let n=heart?48:splash?16:21
  for(let j=0;j<n;j++){
   let a=j*tau/n,x=cos(a)*r,y=sin(a)*r
   if(heart){x=r*sin(a)**3;y=-r*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))/16+r*t*t*.34}
   else if(splash)y=-abs(y)*.82+r*t*.65
   let tint=splash?'#95ffff':['#fff192','#ff8ac8','#6dfeff','#fffaff'][j%4]
   if(j%3===0&&t>.04)glint(x,y,(.014-.009*t)*u,tint)
   else dot(x,y,(.006-.004*t)*u,tint)
  }
  g.restore()
 }
}
function cheer(s){lastText=s;messageAt=tm}
function waves(x,y){rings.push([x,y,tm]);if(rings.length>10)rings.shift()}
function start(solo){
 modal='';$('overlay').hidden=true;practice=solo;unlock()
 resetHands();level=points=streak=best=thrown=caught=misses=total=gameTime=0
 boat=target=.746;velocity=0;aim=.704;ring=.653;ball=null;hit=-10;dust=[];fly=[];rings=[];sparks=[]
 scene='play';age=0;launchAt=messageAt=-10;until=tm+1.32
 $('launch').hidden=$('safe').hidden=$('over').hidden=$('help').hidden=true
 $('pause').hidden=false;cacheSky();sfx('begin')
}
function home(){
 modal='';scene='home';$('overlay').hidden=$('over').hidden=$('pause').hidden=true
 $('launch').hidden=$('help').hidden=$('safe').hidden=false;resetHands()
 dust=[];fly=[];rings=[];sparks=[];ball=null;cacheSky()
}
function release(){
 if(scene!=='play'||ball)return
 const bonus=abs(ring-aim)<=.039
 ball={to:aim,bonus,t:0,dt:flight(),bounce:false};thrown++;launchAt=tm
 let {x,y}=loc();burst(x,y,14);sfx('throw')
}
function newRing(){
 let q=.58+.34*r()
 if(abs(q-ring)<.132)q=ring>.75?.605+r()*.05:.858+r()*.054
 ring=q
}
function reach(){return widthBoat()*.48+u*.025+(config.calm?.028*w:0)}
function land(){
 const x=ball.to*w,y=loc().end
 waves(x,y)
 let catchZone=reach()
 if(abs(boat*w-x)<=catchZone){
  let count=min(goals[level]-points,ball.bonus?2:1)
  streak++;caught++;best=max(best,streak);points+=count;total+=count;hit=tm
  pulseAt(x,y-.1*u,'ring',.137);burst(x,y-.08*u,32,ball.bonus?'#ffe572':'#c8fbff')
  fly.push({x,y:y-.09*u,t:tm})
  if(streak%3===0){pulseAt(.245*w,.269*h,'heart',.147);pulseAt(.776*w,.275*h,'heart',.156);cheer(streak+' 连星！');for(let i=0;i<4;i++)burst(w*(.16+i*.229),h*(.24+r()*.21),46,tints[(level+i)%3],1.4)}
  else cheer(count===2?'穿环双星  +2':'接住啦！ +1')
  sfx(ball.bonus?'bonus':'catch')
  if(points===goals[level]){scene='next';transition=tm;resetHands()}
 }else if(!ball.bounce){
  pulseAt(x,y,'splash',.128);ball.bounce=true;ball.dt=.93;ball.t=0;burst(x,y,14,'#90ecff',.51);cheer('快！再接一次');sfx('splash');return
 }else{
  streak=0;misses++;burst(x,y,15,'#89e7ff');cheer('没关系，再来一颗');sfx('splash')
 }
 ball=null;newRing();until=tm+.87
}
function finish(){
 if(portrait)boat=.82;scene='end';transition=tm;resetHands();$('pause').hidden=true
 let key=practice?'bestSolo':'best';config[key]=max(config[key],best);save()
 lastTap=tm;for(let x of [.22,.78])pulseAt(w*x,h*.31,'heart',.17);sfx('finish');for(let x of [.2,.79,.5])burst(w*x,h*(.2+r()*.26),105,x>.5?'#8effff':'#ffd06f',1.8)
}
function tick(dt){
 if(scene==='play'||scene==='next'){
  gameTime+=dt;age+=dt
  if(scene==='next'&&tm-transition>1.82){
   if(level===2)finish()
   else{scene='play';points=0;level++;age=0;aim=.74;until=tm+1.28;sfx('begin')}
  }
  if(scene==='play'){
   if(practice&&!config.thrower&&!ball&&tm>=until){aim=limits(ring+(r()-.5)*.082);release()}
   if(keyset.has('KeyA'))aim=limits(aim-dt*.24)
   if(keyset.has('KeyD'))aim=limits(aim+dt*.24)
   if(practice&&config.thrower&&ball&&tm-launchAt>.33)target=ball.to
   else{
    if(keyset.has('ArrowLeft'))target=limits(target-dt*.37)
    if(keyset.has('ArrowRight'))target=limits(target+dt*.37)
   }
   if(ball){
    let prev=ball.t;ball.t+=dt/ball.dt
    if(!ball.bounce&&ball.bonus&&prev<.675&&ball.t>=.675){let [x,y]=arc(0,ball.to,.675);pulseAt(x,y,'ring',.146);burst(x,y,26);sfx('ring')}
    if(ball.t>=1)land()
   }
  }
  let prev=boat;boat+=clamp((target-boat)*(1-Math.exp(-13*dt)),-.47*dt,.47*dt);velocity=mix(velocity,(boat-prev)/max(dt,.001),1-Math.exp(-15*dt))
 }
 if(scene==='end'){
  if(tm-transition>.8)$('over').hidden=false
  if(tm-lastTap>.85){let x=w*(r()>.5?.81:.19),y=h*(.17+r()*.33);pulseAt(x,y,'heart',.14);burst(x,y,38,tints[Math.floor(r()*3)],1.25);lastTap=tm}
 }
}
function drawMoon(x,y,R,lit){
 const joy=tm-hit-.55
 if(scene!=='end'&&joy>0&&joy<.67)R*=1+.088*sin(joy*pi/.67)
 if(scene==='end'){
  g.save();g.translate(x,y);g.rotate(tm*.122)
  for(let i=0;i<18;i++){
   g.rotate(tau/18)
   const m=R*(1.7+.18*sin(tm*2+i))
   let gradient=grad(-m,-R,'#fff28800','#ffda644a')
   g.fillStyle=gradient;g.beginPath();g.moveTo(-.22*R,-m);g.lineTo(.22*R,-m);g.lineTo(.08*R,-.95*R);g.lineTo(-.08*R,-.95*R);g.fill()
  }g.restore()
 }

 g.save();g.translate(x,y);glow(0,0,R*2.33,'#bedfff44');glow(0,0,R*(1.5+lit),'#ffe08045')
 dot(0,0,R,grad(-R,R,'#b8dcff','#7174de','#4c45ad'))
 g.save();g.clip()
 if(lit>.001){
  g.save();g.beginPath();g.rect(-R,R-2*R*lit,R*2,R*2);g.clip()
  dot(0,0,R,grad(-R,R,'#fffede','#fff1a2','#ffb553'))
  g.restore()
 }
 for(let i=1;i<22;i++){let x=sin(i*697)*.87*R,y=cos(i*34)*.83*R;if(abs(x)+abs(y)<.85*R)continue;dot(x,y,R*(.03+.108*sin(i)**4),y>R-2*R*lit?'#a8571626':'#a2f1fc16')}
 g.restore()
 g.beginPath();g.arc(0,0,R,0,tau);g.lineWidth=.026*R;g.strokeStyle='#fff6c3';g.stroke()
 let mood=lit===0?'sleep':(joy>0&&joy<1.2||lit>=1)?'joy':'smile'
 face(0,.035*R,R*1.08,mood,lit<.5)
 g.beginPath();g.arc(0,0,R*.89,3.8,4.4);g.strokeStyle='#ffffff88';g.lineCap='round';g.lineWidth=.052*R;g.stroke()
 if(lit===0){
  for(let i=0;i<2;i++){
   let z=(tm*.49+i*.5)%1
   g.save();g.translate(R*(.78+z*.67),-R*(.6+z*.49));g.rotate(.16*z);g.globalAlpha=sin(pi*z)
   let s=.085*R*(1+z);g.strokeStyle='#f4f6ff';g.lineWidth=.04*R;g.beginPath();g.moveTo(-s,-s);g.lineTo(s,-s);g.lineTo(-s,s);g.lineTo(s,s);g.stroke();g.restore()
  }
 }
 glint(-R*.76,-.67*R,R*(.14+.05*sin(tm*3)))
 if(lit>=1){
  for(let i=0;i<5;i++){
   let a=i*tau/5+tm*.42;glint(1.12*R*cos(a),1.12*R*sin(a),(.076+.041*sin(tm*4+i))*R)
  }
 }
 g.restore()
}
function aurora(){
 g.save();g.globalCompositeOperation='lighter'
 for(let pass=0;pass<2;pass++){
  let palette=pass?['#bc4aaa','#ad62ff']:['#18eccf','#20cffd']
  for(let j=0;j<26;j++){
    let k=j/25
    g.beginPath()
    for(let i=0;i<=84;i++){
      let x=i/84
      let y=.215-.087*pass+.062*sin(x*9+tm*.52+pass*1.3)+.044*sin(x*17-tm*.39+pass)+.053*cos(5*x+pass)
      y-=k*k*(.21+.053*sin(x*12+tm*.83))
      g.lineTo(x*w,h*y)
    }
    g.lineWidth=h*(.008+.035*k);g.globalAlpha=(.073-.057*k)*(1-k*k)
    g.strokeStyle=palette[k>.4?1:0];g.stroke()
  }
 }
 g.restore()
}
function whale(x,y,S,t){
 g.save();g.translate(x,y);g.scale(S,S);g.rotate(-.115+.09*sin(t*1.56))
 glow(-.05,0,1.36,'#93cdff66')
 const edge='#b5f8ff'
 function shape(path,paint,stroke){
  const p=new Path2D(path);g.fillStyle=paint;g.fill(p)
  if(stroke){g.lineWidth=.014;g.strokeStyle=stroke;g.stroke(p)}
 }
 for(let j=0;j<14;j++){
   let k=(tm*.56+j*.28)%1
   g.globalAlpha=.64*sin(k*pi)
   oval(.82+.98*k,.15*sin(j*19)-k*.47,.035,.035,edge,.01)
 }
 g.globalAlpha=1
 g.save();g.translate(.64,.028);g.rotate(.35*sin(tm*3)-.35)
 shape('M-.12 -.09 Q.14 -.06 .29 -.18 Q.19 -.57 .38 -.64 Q.51 -.64 .55 -.3 Q.81 -.38 .88 -.23 Q.89 -.05 .51 -.06 Q.32 .18 -.12 .11',grad(-.5,.12,'#7fffff','#2e91ff','#4054c2'),edge);g.restore()
 shape('M-.96 .02 C-.95 -.57 -.24 -.61 .16 -.34 Q.51 -.13 .78 -.12 Q.85 -.03 .74 .13 C.48 .27 .03 .45 -.4 .42 Q-.96 .4 -.96 .02',grad(-.53,.4,'#c2faff','#56d5fe','#4188fc','#5164db','#89d7ff'),edge)
 shape('M-.945 .106 Q-.62 .24 -.24 .17 Q.24 .09 .54 .2 Q-.11 .5 -.54 .39 Q-.89 .35 -.945 .106','#ffefdb')
 g.save();g.translate(-.094,.171);g.rotate(.25*sin(3*t))
 shape('M-.003 -.024 Q.12 .176 .368 .185 Q.423 .07 .134 -.065',grad(-.09,.2,'#3d8eed','#71ecff'),edge);g.restore()
 g.save();g.translate(-.566,-.04);g.rotate(.058);face(0,0,.403,'joy',true);g.restore()
 for(let i=0;i<3;i++)glint(-.21+i*.224,-.236+.11*i,.05+.022*sin(tm*4+i),'#ffea93')
 for(let i=0;i<7;i++){
  let a=(i*.34+tm*.92)%1
  g.globalAlpha=sin(a*pi)
  dot(-.39+(i-3)*a*.095,-.464-a*(1-a)*1.46,.024+.016*sin(i),'#9bfaff')
 }
 g.restore()
}
function playerArt(){
 let b=widthBoat(),{x,y,end}=loc(),x0=boat*w,off=sin(tm*2.3)*.006*u
 if(!ready('actors'))return
 let img=images.actors
 let bounce=sin(pi*clamp((tm-hit)/.49))*(hit>0?.041*u:0)
 for(let j=0;j<3;j++){
  let t=(tm*.97+j/3)%1
  oval(x0,end+b*.023,b*(.43+.29*t),b*(.04+t*.064),'rgba(165,255,255,'+(.65*(1-t))+')',.002*u+1)
 }
 oval(x0,end,b*.425,b*.045,'#1334846e')
 for(let i=1;i<=16;i++){
  let q=(tm*1.6+i*.352)%1
  if(abs(velocity)>.035)dot(x0-Math.sign(velocity)*b*(.35+q*.39),end-q*(1-q)*b*(.24+.4*sin(i*41)),b*.022*(1-q),'#d6ffffb9')
 }
 g.save();g.translate(x0,end+off-bounce);g.rotate(velocity*.195+.033*sin(tm*2.3))
 g.drawImage(img,888,0,886,887,-b*.5,-b*.967,b,b)
 glow(.435*b,-.296*b,.19*b,'#ffbb386a');g.restore()
 let tt=clamp((tm-launchAt)/.52),toss=sin(tt*pi)
 g.save();g.translate(.117*w,.865*h-.032*u*toss)
 g.rotate(toss*.135+sin(tm*2)*.013)
 g.drawImage(img,0,105,646,782,-.117*u,-.277*u,.23*u,.28*u);g.restore()
}
function renderFlight(){
 let {x,y,end}=loc(),q=ball?ball.to:aim
 let [gx,gy]=arc(0,ring,.675),R=max(15,u*.045)
 if(!ball||(!ball.bounce&&ball.t<.78)){
  let bright=abs(q-ring)<=.039
  const T=bright?1.13+.04*sin(7*tm):1
  R*=T
  glow(gx,gy,R*2.3,bright?'#ffda3299':'#ffa73155')
  oval(gx,gy,R*.83,R*1.12,bright?'#ffe8764f':'#ff8c3920')
  for(let [width,col] of [[.25,'#c5672d'],[.195,grad(gy-R,gy+R,'#fff9bd','#ffb500','#fff193')],[.052,'#fff9d5']])oval(gx,gy,R*.83,R*1.12,col,R*width)
  for(let i=0;i<3;i++){
   let a=tm*2+i*tau/3;glint(gx+R*.84*cos(a),gy+R*1.14*sin(a),R*(bright?.33:.175))
  }
  label('×2',gx+1.43*R,gy-.84*R,max(14,u*.03),'#ffea85',900)
 }
 if(scene!=='play')return
 if(!ball||!ball.bounce){
 for(let j=0;j<36;j++){
   let t=(j+tm*1.9%1)/36;if(ball&&t<ball.t)continue
   let [X,Y]=arc(0,q,t);dot(X,Y,u*(.0033+.0009*sin(tm*3-j*.46))+.6,j%5===0?'#fffbd4':'#ffe990a6')
 }}
 let X=q*w,Y=end
 const pulse=(sin(tm*6)+1)*.5,on=abs(boat-q)*w<=reach()
 if(ball||!practice||config.thrower){
  let col=on?'#65ffcf':'#ffcc42'
  let R=widthBoat()*(.37+.045*pulse)
  oval(X,Y,R,u*.026,on?'#02dc9070':'#ff9d1388')
  oval(X,Y,R,u*.026,'#074a8388',.014*u);oval(X,Y,R,u*.026,col,.01*u)
  oval(X,Y,R,u*.026,'#ffffffeb',.0038*u)
  glow(X,Y,u*.073,col+'73')
  if(!on){
    for(let j=0;j<2;j++){
     let h1=Y-u*(.072+j*.035-.012*pulse),sz=u*.021
     for(let s of [-1,1]){line(X+sz*s,h1-sz*.6,X,h1,'#ffd139',.012*u);line(X+sz*s,h1-sz*.6,X,h1,'#fff6cb',.005*u)}
    }
  }else{
   glint(X-R,Y,.013*u);glint(X+R,Y,.014*u)
  }
 }
 if(!ball){star(x,y-.004*u*sin(tm*4),max(16,u*(.049+pulse*.003)),.08*sin(tm),'#ff9e36',aimId!==null?'wow':'smile');return}
 const pt=t=>ball.bounce?[X,Y-4*t*(1-t)*h*.212]:arc(0,q,t)
 const colors=ball.bonus?['#ff609b','#ffac30','#fff785','#54ffd6','#64ccff','#c28aff']:['#ff9d33','#ffdb44','#fff1b8']
 let [xx,yy]=pt(ball.t)
 g.save();g.lineCap='round'
 let span=min(ball.t,ball.bounce?.33:.205)
 for(let k=0;k<colors.length;k++){
  let [sx,sy]=pt(ball.t-span),off=(k-(colors.length-1)*.5)*.009*u
  let trail=g.createLinearGradient(sx,sy,xx+(ball.bounce?1:0),yy)
  trail.addColorStop(0,colors[k]+'00');trail.addColorStop(.63,colors[k]+'be');trail.addColorStop(1,colors[k])
  g.strokeStyle=trail;g.lineWidth=.010*u;g.beginPath()
  for(let i=16;i>=0;i--){
   let [x,y]=pt(ball.t-i*span/16);g.lineTo(x+(ball.bounce?off:0),y+(ball.bounce?0:off)*(1+i*.029))
  }
  g.stroke()
 }
 g.restore()
 for(let i=0;i<20;i++){
  let q=(i*.618+tm*.91)%1,t=ball.t-q*.235;if(t<0)continue
  let [x,y]=pt(t)
  glint(x+u*.036*sin(25*i),y+u*.048*cos(i*36),u*(.002+.009*(1-q)),i%3?'#fffde9':'#72fffb')
 }
 star(xx,yy,max(16,.05*u),.35*sin(ball.t*7),ball.bonus?'#ff8930':'#ffa822',ball.bounce?'wow':'joy')
}
function waterlight(){
 for(let i=0;i<65;i++){
 let q=i/65,x=w*.5+(.04+.098*q)*u*sin(i*43+tm*.6)
 line(x,.743*h+.19*h*q,x+u*.044*sin(i+tm),.743*h+.19*h*q,'#ffdd893f',max(1,.002*u))
 }
}
function hud(){
 const split=wide&&w/h>2.65, mid=split?.34*w:.5*w
 let Y=portrait?h*.233:.19*h
 let fs=portrait?max(15,.05*u):max(15,.032*u)
 drawMoon(mid,Y,u*(portrait?.148:.097),total/15)
 let sx=split?.671*w:mid,sy=split?.127*h:Y+u*(portrait?.22:.148)
 label(worlds[level]+'  ·  '+points+' / '+goals[level],sx,sy,fs,'#fff2c4')
 if(split||portrait||w>880)label(['第一关','第二关','第三关'][level]+'   ·   '+(practice?'单人练习':'双人同行'),split?.67*w:mid,split?sy+.062*h:Y-u*(portrait?.218:.15),max(14,u*.024),'#cdeaff',500)
 let a, b
 if(practice&&!config.thrower){a=ball?'星星来了':'自动投星';b='左右滑动小船，接住星星'}
 else{
 a=ball?'星星飞行中':'按住左侧瞄准，松手投星'
 b=practice?'小船自动接星':'拖动右侧小船接星'
 }
 if(scene==='next')return
 const barY=portrait?.916*h:.945*h,size=portrait?clamp(w*.037,12,19):max(14,.029*u)
 g.fillStyle=grad(barY-u*.084,h,'#00103300','#00103999','#020d2ce6');g.fillRect(0,barY-u*.084,w,h)
 if(portrait){
 if(!ball&&!practice)a='按住瞄准，松手投星'
 if(!ball&&practice&&config.thrower)a='滑动瞄准，松手投星'
 if(practice&&!config.thrower)b='左右滑动小船接星'
 }
 label(a,w*.25,barY,size,'#fff1bd')
 label(b,w*.75,barY,size,'#bcf6ff')
 g.save();g.setLineDash([u*.005,u*.012]);line(.5*w,h*.705,w*.5,barY+size,'#b5eeff6e',max(1.2,.002*u));g.restore()
 if(tm-messageAt<1.17){
 let t=tm-messageAt;g.save();g.globalAlpha=1-ease((t-.72)/.45)
 label(lastText,w*.747,h*.588-t*u*.07,max(18,u*.041),'#fff0a6',800);g.restore()
 }else if(age<4.8&&!ball&&!practice&&level===0){
 label('穿过金环，接住得双星！',w*.5,portrait?h*.397:h*.606,max(13,u*.028),'#fff0b6')
 }else if(streak>=2)label(streak+' 连星',w*.755,h*.567,max(17,u*.036),'#ffef92')
}
function fx(dt){
 showPulse()
 g.save();g.globalCompositeOperation='lighter'
 for(let p of dust){
 p.t+=dt;p.x+=p.dx*dt*u;p.y+=p.dy*dt*u;p.dy+=dt*.27
 g.globalAlpha=clamp(1-p.t/p.life)
 if(p.j%4===0)glint(p.x,p.y,u*.011*g.globalAlpha,p.C)
 else line(p.x,p.y,p.x-p.dx*u*.041,p.y-p.dy*u*.041,p.C,u*.0031+.41)}
 dust=dust.filter(e=>e.t<e.life)
 for(let [x,y,t] of rings){let age=tm-t;g.globalAlpha=clamp(1-age/.96);oval(x,y+u*.017,u*(.04+.24*age),u*(.012+.06*age),'#abf8ff',2)}
 rings=rings.filter(el=>tm-el[2]<.96)
 g.globalAlpha=1
 for(let el of fly){
  let q=ease((tm-el.t)/.62),x=mix(el.x,w*(w/h>2.65?.34:.5),q)+u*.05*sin(q*pi),y=mix(el.y,portrait?h*.233:.19*h,sqrt(q))
  g.globalAlpha=1-q;glow(x,y,.052*u,'#ffe56991');star(x,y,u*.024*(1.1-q),tm)
 }
 fly=fly.filter(el=>tm-el.t<.62);g.restore()
}
function draw(dt){
 g.drawImage(back,0,0,w,h)
 if(scene==='home'){skyDust();title();fx(dt);return}
 if(level===1){g.fillStyle=grad(0,h,'#05242d44','#04bfae38','#05284f33');g.fillRect(0,0,w,h);aurora()}
 if(level===2){
 g.fillStyle=grad(0,h,'#5418bc66','#fa65c762','#7312c643');g.fillRect(0,0,w,h)
 let q=(age*.064+.361)%1.54
 whale(w*(1.23-q),h*(.273+.072*sin(q*6)),u*.196,tm)
 }
 skyDust();waterlight()
 if(scene==='end'){
 if(!portrait&&w/h>1.22){boat=mix(boat,.856,1-Math.exp(-dt*4));playerArt()}
 g.fillStyle='#03173953';g.fillRect(0,0,w,h)
 let z=ease((tm-transition)/1.17)
 drawMoon(w*.5,h*(portrait?.29:.304),u*(.125+.046*z),1)
 g.save();g.globalAlpha=.28+.72*z
 let f=max(17,.052*u)
 label('我们接住月亮啦！',w*.5,h*(portrait?.454:.54),f*1.22,'#fff3b3',800)
 label('小时候，爸爸陪我摘星星。',w*.5,h*(portrait?.538:.615),portrait?max(15,f*.7):f*.65,'#fff7df')
 label('长大后，我陪爸爸看星星。',w*.5,h*(portrait?.585:.668),portrait?max(15,f*.7):f*.65,'#fff7df')
 label('接住 '+caught+' 颗   ·   最长 '+best+' 连星   ·   用时 '+Math.floor(gameTime/60)+'分'+Math.floor(gameTime%60)+'秒',w*.5,h*(portrait?.662:.746),max(13,.028*u),'#bbf7ff')
 g.restore()
 if(portrait){g.save();g.translate(0,-h*.066);playerArt();g.restore()}
 }else{
 playerArt()
 if(scene==='play')renderFlight()
 hud()
 if(scene==='next'){
  let t=tm-transition
  g.save();g.globalAlpha=ease(t*5)
  g.fillStyle='#04133373';g.fillRect(0,h*.404,w,h*.203)
  label(['星灯湾亮了！','极光海亮了！','月亮圆了！'][level],.5*w,.472*h,max(21,.052*u),'#ffec97')
  label(level<2?'下一站 · '+worlds[level+1]:'一起抬头看看吧',.5*w,h*.551,max(14,.032*u),'#cff4ff')
  g.restore()
 }
 }
 fx(dt)
}
const music=$('music')
music.volume=.44
function volumeButton(){
 let yes=!config.muted&&unlocked
 $('sound').setAttribute('aria-label',yes?'关闭声音':'开启声音')
 $('sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3Z"/>'+(yes?'<path d="M15 9q3 3 0 6m3-9q6 6 0 12"/>':'<path d="m16 10 5 5m0-5-5 5"/>')+'</svg>'
}
function unlock(){
 if(config.muted||document.hidden)return
 if(!ctx){try{ctx=new (window.AudioContext||window.webkitAudioContext)()}catch{}}
 if(ctx?.state==='suspended')ctx.resume().catch(()=>{})
 if(music.paused)music.play().catch(()=>{})
 unlocked=true;volumeButton()
}
function mute(){
 config.muted=unlocked&&!config.muted
 if(config.muted){music.pause();ctx?.suspend().catch(()=>{})}else unlock()
 save();volumeButton()
}
function sfx(kind){
 if(!ctx||ctx.state!=='running'||config.muted)return
 let [f,f2,d]=({throw:[370,920,.21],splash:[420,122,.15],begin:[425,750,.27],finish:[735,1600,.7],ring:[995,1510,.21],catch:[800,1040,.37],bonus:[1000,1570,.47]})[kind]
 let osc=ctx.createOscillator(),a=ctx.createGain(),t=ctx.currentTime
 osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(f2,t+d*.55)
 a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(.053,t+.014);a.gain.exponentialRampToValueAtTime(.0001,t+d)
 osc.connect(a).connect(ctx.destination);osc.start(t);osc.stop(t+d+.02)
}
function closeDialog(){
 modal='';$('overlay').hidden=true;last=0
 if(unlocked&&!config.muted)unlock()
}
function dialog(kind){
 resetHands();modal=kind;$('overlay').hidden=false
 $('heading').textContent={pause:'暂时靠岸',help:'一起把月亮点亮',settings:'航行设置',quit:'结束这次航行？'}[kind]
 $('buttons').replaceChildren()
 function btn(name,fn,primary=false){
 let b=document.createElement('button');b.textContent=name;b.onclick=fn;if(primary)b.className='sun';$('buttons').appendChild(b)
 }
 let detail=$('detail')
 if(kind==='help'){
  detail.innerHTML='<div class="lesson"><div><strong>左边 · 投星</strong><p>按住左半屏，左右滑动调整落点，松手投出。让虚线穿过金环。</p></div><div><strong>右边 · 接星</strong><p>拖动小船，对准水面的光圈。星星掉下去还会弹起一次。</p></div></div><p>接住得一格，穿环接住得两格。三关共点亮十五格，月亮就圆了。</p><small>键盘可用 A、D 瞄准，空格投星，方向键移船。<br>单人默认接星，可在设置里换成投星。</small>'
  btn('知道了',closeDialog,true)
 }else if(kind==='pause'){
  detail.innerHTML='<p>'+worlds[level]+' · 本关 '+points+' / '+goals[level]+'<br>本局最长 '+best+' 连星</p>'
  btn('回到首页',()=>dialog('quit'));btn('玩法',()=>dialog('help'));btn('继续玩',closeDialog,true)
 }else if(kind==='quit'){
  detail.innerHTML='<p>这一局的进度会清空。</p>';btn('回到首页',home);btn('继续航行',closeDialog,true)
 }else{
  detail.innerHTML='<small>创作者　李小木吖</small><p>最佳连星　双人 '+config.best+'　·　单人 '+config.bestSolo+'</p>'
  function row(labelText,value,fn){let d=document.createElement('div');d.className='row';d.textContent=labelText;let b=document.createElement('button');b.textContent=value;b.onclick=()=>{fn();save();dialog('settings')};d.append(b);detail.append(d)}
  row('音乐与音效',unlocked&&!config.muted?'已开启':'已关闭',mute)
  row('单人练习',config.thrower?'我来投星':'我来接星',()=>{config.thrower=!config.thrower})
  row('航行难度',config.calm?'慢速 · 更好接':'标准',()=>{config.calm=!config.calm})
  row('画质',config.hq?'6K 优先':'自适应',()=>{config.hq=!config.hq;quality=1;resize()})
  let t=document.createElement('small');t.textContent='仅限驻车体验 · 记录保存在本机';detail.append(t)
  btn('返回',closeDialog,true)
 }
 document.querySelector('#overlay section').scrollTop=0
}
$('duo').onclick=()=>start(false);$('solo').onclick=()=>start(true)
$('sound').onclick=mute;$('help').onclick=()=>dialog('help');$('pause').onclick=()=>dialog('pause')
$('settings').onclick=()=>dialog('settings');$('over').hidden=true
$('home').onclick=home;$('again').onclick=()=>start(practice)
$('fs').onclick=async()=>{
 try{
 if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
 else {let e=document.documentElement;await(e.requestFullscreen||e.webkitRequestFullscreen).call(e)}
 }catch{notify('当前浏览器不支持全屏，可横屏体验')}
}
document.addEventListener('fullscreenchange',()=>{$('fs').setAttribute('aria-label',document.fullscreenElement?'退出全屏':'全屏');resize()})
$('overlay').onclick=e=>{if(e.target===$('overlay'))closeDialog()}
c.onpointerdown=e=>{
 if(modal)return
 let x=e.clientX/w
 if(scene==='home'||scene==='end'){
  pulseAt(e.clientX,e.clientY,'heart',.117);burst(e.clientX,e.clientY,33);unlock();sfx('ring');return
 }
 if(scene!=='play')return
 unlock()
 if(x<.5&&!ball&&aimId===null&&(!practice||config.thrower)){
  aimId=e.pointerId;aim=leftAim(x)
 }else if(x>=.5&&boatId===null&&(!practice||!config.thrower)){
  boatId=e.pointerId;target=limits(x)
 }else return
 try{c.setPointerCapture(e.pointerId)}catch{}
}
c.onpointermove=e=>{
 if(modal||scene!=='play')return
 if(aimId===e.pointerId)aim=leftAim(e.clientX/w)
 if(boatId===e.pointerId)target=limits(e.clientX/w)
}
c.onpointerup=e=>{
 if(aimId===e.pointerId){aimId=null;aim=leftAim(e.clientX/w);release()}
 if(boatId===e.pointerId){boatId=null;target=limits(e.clientX/w)}
}
c.onpointercancel=c.onlostpointercapture=e=>{if(aimId===e.pointerId)aimId=null;if(boatId===e.pointerId)boatId=null}
window.addEventListener('keydown',e=>{
 if(e.code==='Escape'||e.code==='KeyP'){
 if(modal)closeDialog();else if(scene==='play'||scene==='next')dialog('pause')
 return}
 if(modal||scene!=='play')return
 if(['KeyA','KeyD','Space','ArrowRight','ArrowLeft'].includes(e.code)){
 e.preventDefault();keyset.add(e.code)
 if(!e.repeat&&e.code==='Space'&&(!practice||config.thrower))release()}
})
window.addEventListener('keyup',e=>keyset.delete(e.code))
window.addEventListener('blur',resetHands)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){music.pause();ctx?.suspend().catch(()=>{});if(!modal&&(scene==='play'||scene==='next'))dialog('pause')}
 else{last=0;if(unlocked&&!modal)unlock()}
})
function loop(now){
 let delta=last?(now-last)/1000:0;last=now
 requestAnimationFrame(loop)
 if(document.hidden||modal)return
 if(!config.hq&&w*dpr>2450&&delta>.052){if(++slow>26){quality*=.79;slow=0;resize()}}else slow=max(0,slow-.27)
 let dt=min(.052,delta);tm+=dt;tick(dt);draw(dt)
}
paintTitle();resize();volumeButton();window.addEventListener('resize',resize);requestAnimationFrame(loop)
