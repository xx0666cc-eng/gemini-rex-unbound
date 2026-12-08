// HUD is painted at device resolution independently of the dynamic scene buffer.
const g=ctx,lime='#e2ff15',aqua='#41f8ff',orange='#ff6135',snow='#f6fbff',carbon='#09111d',ink='#070b14',pale='#b6ccdc',pinkUI='#ff355b';
let UW,UH,unit,mouseUI=[-14,-14],msg=null,msgUntil=0,lastTalk=-1,cheer=0,camNames=['警匪追击','追尾跟拍','侧向追焦','360° 环绕'],skillHit=0,clockEnd=0;
function pent(x,y,w,h,c,sl=6){poly([[x+sl,y],[x+w,y],[x+w-sl,y+h],[x,y+h]],c)}
function poly(p,c,outline=null,l=1){g.beginPath();for(let v of p)g.lineTo(...v);g.closePath();if(c){g.fillStyle=c;g.fill()}if(outline){g.strokeStyle=outline;g.lineWidth=l;g.stroke()}}
function ln(p,c,l=2){g.beginPath();for(let v of p)g.lineTo(...v);g.strokeStyle=c;g.lineWidth=l;g.stroke()}
function box2(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function circle(x,y,r,c,edge=null,l=1){g.beginPath();g.arc(x,y,r,0,TAU);if(c){g.fillStyle=c;g.fill()}if(edge){g.strokeStyle=edge;g.lineWidth=l;g.stroke()}}
function arc(x,y,r,a,b,c,l=2){g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=c;g.lineWidth=l;g.stroke()}
function text(s,x,y,size,color=snow,italic=0,align='left',width=1000,font=0,edge=0){
 g.save();g.translate(x,y);g.transform(1,0,-italic,1,0,0);g.textAlign=align;g.textBaseline='middle';
 g.font=(font===2?'700 ':font===3?'700 ':'900 ')+size+'px '+(font===1?'"Impact","Arial Black",sans-serif':font===2?'"Microsoft YaHei UI","Microsoft YaHei",sans-serif':font===3?'"Consolas",monospace':'"Segoe UI Black","Arial Black","Microsoft YaHei",sans-serif');
 if(edge){g.lineWidth=edge;g.strokeStyle=ink;g.strokeText(s,0,0,width)}
 g.fillStyle=color;g.fillText(s,0,0,width);g.restore()}
function mark(x,y,r,c,n=4,k=.34,turn=0){let a=[];for(let i=0;i<n*2;i++){let f=turn+PI*i/n,b=r*(i%2?k:1);a.push([x+sin(f)*b,y-cos(f)*b])}poly(a,c)}
function blur(c,r){g.shadowColor=c;g.shadowBlur=r*unit}
function soft(){g.shadowColor='transparent';g.shadowBlur=0}
function hit(x,y,w,h,k){buttons.push({x,y,w,h,k});return hover(x,y,w,h)}
function hover(x,y,w,h){return mouseUI[0]>=x&&mouseUI[1]>=y&&mouseUI[0]<=x+w&&mouseUI[1]<=y+h}
function keycap(s,x,y,w=23,h=20,bg=snow,fg=ink){pent(x-w*.5,y-h*.5,w,h,bg,3);text(s,x,y+.4,h*.73,fg,.065,'center',w-5)}
function notify(t,d=1.58){toast=t;toastTime=performance.now()/1000+d}
function gameTime(t){return String(floor(t/60)%100).padStart(2,'0')+':'+String(floor(t%60)).padStart(2,'0')}
function brand(){
 g.save();g.translate(37,28);g.transform(1,0,-.204,1,0,0);
 for(let i=0;i<3;i++){let x=i*12;poly([[x+3,2],[x+16,-2],[x+10,10],[x+11,16],[x+2,40-i*3],[x,23]],lime)}
 text('GEMINI REX',49,16,33,snow,0,'left',186,1,2.7);pent(49,36,144,19,lime,1);text('U N B O U N D',121,45.6,15,ink,0,'center',132,0);for(let i=0;i<3;i++)pent(198+i*12,36,8,19,lime,0);g.restore()
}
function miniLogo(i,x,y,r,c){
 g.save();g.translate(x,y);
 if(i===0){mark(0,0,r*1.17,c);mark(r*.73,-r*.72,r*.33,c)}
 if(i===1){for(let k=0;k<6;k++){g.rotate(PI/3);arc(0,-r*.43,r*.55,-2.41,.62,c,r*.19);ln([[r*.448,-.09*r],[0,r*.177]],c,r*.172)}}
 if(i===2){for(let k=0;k<12;k++){g.rotate(PI/6);ln([[0,0],[r*(k%2?.83:1),0]],c,2.77)}}
 if(i===3){poly([[0,-r],[r,-.59*r],[.7*r,.48*r],[0,r],[-.7*r,.48*r],[-r,-.59*r]],c);mark(0,-1,r*.66,ink,5,.46)}
 g.restore()
}
function rankings(){
 let x=29,y=101;let names=['GEMINI','GPT','Claude','交警拦截车'],colors=[ink,'#54f4cb','#ffa471','#6fb9ff'];
 for(let i=0;i<4;i++){let t=y+i*33,player=i===0,w=player?235:219;
 let grad=g.createLinearGradient(x,t,x+w,t);grad.addColorStop(0,player?lime:'#06121feb');grad.addColorStop(.74,player?lime:'#07111de0');grad.addColorStop(1,player?'#e3ff15df':'#07111d77');
 pent(x,t,w,30,grad,6);if(player){pent(x-7,t,4,30,snow,1);for(let j=0;j<2;j++)pent(x+w+3+j*7,t,5,30,lime,3)}
 let c=player?ink:snow;
 text('0'+(i+1),x+21,t+15.6,20,c,.15,'center',37,1);miniLogo(i,x+50,t+15,9.1,colors[i]);
 text(names[i],x+68,t+15.5,i===3?15:17,c,i===3?0:.09,'left',i===3?88:98,i===3?2:0);
 let d=i?(-actors[i][2]/(vK/3.6)).toFixed(3):'';
 text(i===0?'1ST':i===1?'思考中'+'.'.repeat(1+floor(now*3)%3):'+'+d,x+w-16,t+15.7,i===1?12.6:i===0?16:13.5,i===0?ink:pale,.07,'right',68,i===0?0:i===1?2:3)
 }
}
function heatMeter(){
 let x=UW/2,y=41;
 let fade=g.createLinearGradient(x-224,y,x+224,y);fade.addColorStop(0,'#050b1400');fade.addColorStop(.22,'#080c17cf');fade.addColorStop(.74,'#080c17cf');fade.addColorStop(1,'#080c1700');box2(x-224,y-23,448,50,fade);
 text('HEAT',x-52,y-1,24,snow,.18,'right',69,1);text('5',x-35,y-1,34,'#ff5c36',.23,'center',26,1);
 let power=.5+.5*sin(now*5.2);for(let i=0;i<5;i++){let X=x-10+i*30;let c=['#ffb125','#ff8529','#ff6027','#ff4145','#ff244e'][i];if(i===4)blur('#ff1943',6+power*9);pent(X,y-10,27,19,c,7);soft()}
 for(let s of sides){for(let j=0;j<3;j++){let X=x+s*(148+j*9);ln([[X-3*s,y-9],[X+2*s,y],[X-3*s,y+9]],'rgba(255,255,255,'+(.56-j*.145)+')',2)}}
 text('追 捕 中',x-10,y+32,13,snow,.04,'right',72,2,2);text(gameTime(now)+'.'+String(floor(now*100)%100).padStart(2,'0'),x+1,y+32,15,snow,0,'left',100,3,2)
}
function ico(name,x,y,c=snow,r=1){g.save();g.translate(x,y);g.scale(r,r);g.lineCap='round';g.lineJoin='round';g.lineWidth=2.5;g.strokeStyle=c;
 if(name==='p'){g.strokeRect(-11,-6.5,22,15);poly([[-7,-7],[-4,-11],[4,-11],[7,-7]],c);circle(0,1,4.5,null,c,2)}
 if(name==='v'){circle(0,0,10,null,c,2);circle(0,0,5.8,pinkUI)}
 if(name==='m'){poly([[-11,-4],[-6,-4],[1,-10],[1,10],[-6,4],[-11,4]],c);if(sound){arc(2,0,6,-.93,.93,c,2);arc(2,0,10,-.93,.93,c,2)}else{ln([[5,-4],[12,4]],c,2);ln([[12,-4],[5,4]],c,2)}}
 if(name==='h'){circle(0,0,10.3,null,c,2);text('?',0,.4,16,c,.05,'center')}
 if(name==='e'){poly([[-23,0],[-11,-10],[6,-10],[20,0],[7,9],[-10,9]],null,c,3.25);circle(-1,0,6.1,c);ln([[4,0],[26,-8]],c,3.1);ln([[8,3],[23,1]],c,2.1)}
 if(name==='f'){poly([[-17,-6],[-9,-6],[8,-15],[8,13],[-10,5],[-17,5]],c);poly([[-12,4],[-5,4],[-1,15],[-8,15]],c);arc(9,-1,7,-.916,.916,c,3);arc(9,-1,13,-.916,.916,c,2.9)}
 if(name==='shift'){g.rotate(-.389);for(let X of [-13,14])circle(X,6,7,null,c,3.1);ln([[-13,6],[-5,-5],[3,5],[-13,6],[7,-5],[14,6],[7,-11],[2,-11]],c,2.8);ln([[-9,-6],[-2,-6]],c,3);ln([[-21,-7],[-15,-7]],c,2)}
 if(name==='q'){poly([[-4,-22],[18,-22],[5,-6],[19,-6],[-14,24],[-6,5],[-22,5]],c);poly([[-19,-16],[-12,-16],[-21,-5],[-28,-5]],c);poly([[13,6],[23,6],[6,20]],c)}
 g.restore()}
function controls(){
 let y=37,x=UW-31,hot=hit(x-120,y-16,126,33,'t');
 text(night?'2077  ·  霓虹夜城':'港湾  ·  暴雨黄昏',x,y+1,17,hot?lime:snow,.055,'right',169,2,2.7);let wx=x-159;
 text(Math.round(fps)+' FPS',wx-7,y+1,16,fps<28?'#ffb33d':lime,.08,'right',76,3,2);ln([[wx+3,y-8],[wx+3,y+8]],'#ffffff99',1.5);
 for(let j=0;j<4;j++){let k=['m','p','v','h'][j],l=x-4-(3-j)*63,X=l-55,h=hit(X,64,59,34,k),on=k==='m'&&sound||k==='v'&&rec;
 pent(X,64,59,34,h?lime:on?'#152f41ed':'#06121ccc',5);ico(k,X+19,81,h?ink:on?aqua:snow,.828);text(k.toUpperCase(),X+43,81,14,h?ink:pale,.09,'center',17,3)}
 if(rec){pent(x-141,107,141,28,'#d3123be6');text('●  REC   '+gameTime((performance.now()-recStart)/1000),x-71,121,15,snow,0,'center',119,3)}
}

function radar(){
 let x=132,y=UH-146,R=97;
 g.save();g.translate(x,y);circle(0,0,R+6,'#06132381','#e8f7ff64',1.5);circle(0,0,R,'#092031cf','#dae8f2',2.25);
 g.save();g.beginPath();g.arc(0,0,R-2,0,TAU);g.clip();g.rotate(-.316-.175*lean);g.translate(-lane*2,0);
 for(let i=-4;i<4;i++){for(let j=-4;j<4;j++)box2(i*31,j*30+mod(travel*1.7,30),27,24,i%2?'#65899838':'#54778652')}
 box2(-126,-132,78,274,'#13455d');for(let j=0;j<7;j++)ln([[-119,-111+j*42],[-51,-111+j*42]],'#50809d4a',1);
 let route=[[-15,119],[0,-75],[12,-119]];ln(route,'#b6c6d7',40);ln(route,'#374d60',35);ln([[-99,71],[0,48],[122,57]],'#adb9c9a8',9);ln([[-8,117],[6,-64],[16,-101]],'#213444',30);ln([[-2,108],[5,-80],[20,-127]],aqua,4);
 for(let i=-2;i<3;i++)ln([[-16,-86+i*46+mod(travel*1.7,46)],[-14,-99+i*46+mod(travel*1.7,46)]],'#d8efff99',1.5);
 for(let i=3;i>0;i--){let X=actors[i][0]*2+[-2,-6,5,0][i],Y=-actors[i][2]*4+8;
 if(i==3){circle(X,Y,13+mod(now*17,14),null,'#ff244e77',2);circle(X,Y,10,'#ff244e42')}
 circle(X,Y,5.64,[lime,'#1bebb5','#ff9d39','#ff1f3f'][i],snow,1.8)}
 poly([[2*lane,-17],[2*lane+12,10],[2*lane,5],[2*lane-12,10]],lime,ink,2.4);g.restore();
 for(let i=0;i<32;i++){let t=i*TAU/32;ln([[cos(t)*(R-6),sin(t)*(R-6)],[cos(t)*(R-2),sin(t)*(R-2)]],'#e0ebf5a4',1.2)}
 arc(0,0,R+1,3.26,4.15,aqua,4);arc(0,0,R+1,4.19,4.31,aqua,4);arc(0,0,R+1,5.32,5.84,pinkUI,4);
 circle(26,-86,13,ink,'#ffffffbb',1);text('N',26,-85.5,14,snow,.09,'center');
 pent(-62,69,71,20,'#163a54',2);text('G2077',-27,80,14,snow,.12,'center',60,3);g.restore()
}
function portrait(x,y){
 g.save();g.translate(x,y);circle(0,0,48,'#0c1727',snow,3.5);arc(0,0,51,2.58,5.84,lime,4.7);g.beginPath();g.arc(0,0,44,0,TAU);g.clip();
 let bg=g.createLinearGradient(0,-45,0,45);bg.addColorStop(0,'#4487a4');bg.addColorStop(1,'#062846');box2(-46,-46,92,92,bg);
 g.rotate(-.143);
 for(let j=0;j<9;j++)ln([[-50,-42+j*12],[55,-86+j*12]],'#c7ffff28',3);
 poly([[-39,43],[-35,-8],[-22,-27],[-5,-31],[10,-22],[30,-23],[40,-13],[40,-2],[23,4],[12,7],[30,10],[38,20],[28,28],[-6,29],[-8,46]],'#8ccb36',ink,3.5);
 poly([[-34,32],[-27,-13],[-18,-22],[-13,1],[-3,16],[23,19],[30,23],[-12,27],[-18,43]],'#328e51');
 poly([[38,-5],[10,-4],[-5,-7],[-9,3],[2,17],[29,17],[39,11],[12,6]],'#3b182a',ink,2);
 poly([[-3,10],[8,5],[27,9],[29,14],[1,14]],'#f75d64');
 for(let i=0;i<5;i++){let X=4+i*7;poly([[X,-5],[X+7,-5],[X+4,2+(i%2)*3]],snow);poly([[X,15],[X+5,15],[X+2,9]],snow)}
 poly([[8,-20],[29,-19],[36,-13],[10,-15]],'#deff72');circle(28,-13,2.8,ink);ln([[-46,-15],[-16,-15]],ink,11);ln([[-45,-14],[-17,-14]],aqua,4);
 circle(-9,-16,17,ink);circle(-9,-16,13,'#163263',aqua,3);circle(-6,-16,8,'#ffb332');circle(-4,-15,3,ink);circle(-10,-20,2.68,snow);
 poly([[-42,35],[-29,21],[-8,30],[0,47],[-44,54]],'#141a33',ink,2);ln([[-40,24],[-13,35],[-11,42]],aqua,4);g.restore()
}
function health(){
 let y=UH-65,x=220;pent(x+9,y-22,296,62,'#09101cb5',14);text('GEMINI',x+65,y-6,20,snow,.175,'left',109,0,2);
 text('250',x+223,y-7,26,snow,.115,'right',61,1,2);text('/ 250',x+228,y-5,16,pale,.119,'left',55,3,2);
 for(let i=0;i<13;i++)pent(x+54+i*17.64,y+10,16.5,16,i<9?snow:aqua,3.65);
 pent(x+51,y+30,228,3,'#45eaff',1);portrait(x+1,y+1)
}
function ultimate(){
 let x=UW*.5,y=UH-103,t=charge,p=ult>0?ult/4:t,on=t>=.999||ult>0,wave=.5+.5*sin(now*4.3),hot=hit(x-60,y-61,120,140,'q'),c=ult>0?'#cb73ff':on?aqua:'#ffb352';
 if(on){blur(c,16+6*wave);circle(x,y,44,'#0d253cf0',c,4);soft()}else circle(x,y,46,'#131f32e0');
 circle(x,y,39.5,hot?c:'#102139',snow,2.1);arc(x,y,49,0,TAU,'#111e2ede',6.3);arc(x,y,49,-PI/2,-PI/2+TAU*p,c,5);
 for(let j=0;j<48;j++){let a=j*TAU/48-PI/2;arc(x,y,54.8,a,a+.073,j/48<p?c:'#ffffff6d',j%6===0?6:3)}
 if(on)ico('q',x,y-4,hot?ink:snow,1.127);else text(round(100*t)+'%',x,y-3,24,snow,.13,'center',69,1);
 keycap('Q',x,y+41,32,23,on?c:snow);text(ult>0?'时间加速':'斯安威斯坦',x,y+74,15,snow,.07,'center',128,2,3)
}
function speeds(){
 let x=UW-178,y=UH-145,sp=round(vK),rpm=.44+.44*clamp((vK-165)/151)+.022*sin(now*16);let bg=g.createRadialGradient(x,y,0,x,y,153);bg.addColorStop(0,'#050d1abc');bg.addColorStop(.74,'#0b142499');bg.addColorStop(1,'#08172900');circle(x,y,156,bg);
 let st=PI*.93,end=PI*2.073;
 arc(x,y,123,st,end,'#0a0c17a6',13);arc(x,y,137,st,end,'#e7faff62',1.6);
 for(let i=0;i<57;i++){let a=mix(st,end,i/56);let c=i>46?'#ff334e':i/56<=rpm?snow:'#8bacc688';let r=i%7===0?106:114;
 ln([[x+cos(a)*r,y+sin(a)*r],[x+cos(a)*129,y+sin(a)*129]],c,i%7===0?4:2.22);
 if(i%7===0)text(String(i/7+1),x+cos(a)*95,y+sin(a)*95,14,c,.05,'center',23,3,1.6)}
 let a=mix(st,end,rpm);arc(x,y,133,st,a,lime,3.5);poly([[x+cos(a-.043)*147,y+sin(a-.043)*147],[x+cos(a+.043)*147,y+sin(a+.043)*147],[x+cos(a)*107,y+sin(a)*107]],lime);
 text(String(sp),x-9,y-8,98,snow,.149,'center',157,1,4);
 pent(x+72,y-3,34,31,lime,6);text(String(sp>288?7:sp>211?6:5),x+89,y+13.5,25,ink,.128,'center',22,1);
 text('KM/H',x-4,y+44,17,snow,.14,'center',76,0,2.2);ln([[x-93,y+44],[x-44,y+44]],'#d6eeff8f',2);ln([[x+34,y+44],[x+88,y+44]],'#d6eeff8f',2);
 let hot=hit(x-130,y+59,254,62,'space');for(let i=0;i<19;i++){let X=x-118+i*12.24;pent(X,y+66,12,12,'#021521ba',3);if(i/19<nitro){if(boost>.45)blur(aqua,6);pent(X,y+66,11,12,hot?lime:aqua,3);soft()}}
 keycap('SPACE',x-58,y+96,71,20);text('N₂O',x-8,y+97,18,aqua,.086,'left',50,0,2);text(round(nitro*100)+'%',x+103,y+97,15,snow,.15,'right',53,3,2)
}
function slots(){
 let y=UH-95;
 for(let i=0;i<3;i++){let k=['shift','e','f'][i],x=UW-602+i*82,hot=hit(x,y-42,72,103,k),p=[wheelie,fire,honk][i],c=hot||p>.08?lime:snow;
 poly([[x+10,y-37],[x+75,y-37],[x+63,y+17],[x-2,y+17]],p>.08?'#e4ff15df':'#0b1425cb',c,2.36);
 ico(k,x+36,y-10,p>.08?ink:c,.99);
 keycap(k.toUpperCase(),x+31,y+36,i===0?56:31,21,c);text(['翘头','咆哮','喇叭'][i],x+34,y-56,14,snow,.05,'center',74,2,2.65)}
}
function hints(){
 let x=UW*.5-112,y=UH-55;
 let h=hit(x-132,y-19,145,41,'c');keycap('C',x-110,y,24,21,h?lime:snow);text(camNames[mode],x-89,y,15,snow,.06,'left',90,2,2.6);
 x=UW*.5+103;h=hit(x-26,y-19,119,41,'t');keycap('T',x-5,y,24,21,h?lime:snow);text('切换世界',x+16,y,15,snow,.055,'left',96,2,2.6)
}

const lines=[
 ['叭叭！尾翼是原厂的！','脚蹬冒烟，也得领先！','三轮怎么就不算超跑了？','别问油耗，我吃牛排。'],
 ['Thinking 42s...','H100 背包烧开水了！','今日免费额度降级。','等一下，我还在推理！'],
 ['焊 GT-R 尾翼算作弊！','我才是鹈鹕测试原版主角！','我用嘴刹车都比你快！','这题我用翅膀解！'],
 ['脚蹬 320 码？靠边吹气！','全拷走！连蛋一起！','前车注意！请收起翅膀！','这路段严禁人力三轮！']
];
function speak(i,s,d=2.85){msg={i,s,start:now};msgUntil=now+d}
function bubble(){
 if(!msg||now>=msgUntil)return;let {i,s,start}=msg,[a,b,d]=project(anchors[i]);if(d<1.5||a<-.05||a>1.05||b<0||b>.95)return;
 let c=[lime,'#50ffd6','#ff9a45','#56c5ff'][i],x=a*UW,y=b*UH;
 g.font='900 23px "Microsoft YaHei"';let w=clamp(g.measureText(s).width+57,204,362),h=57;let cx=clamp(x+(i===0?69:i===1?45:i===2?32:-65),w/2+46,UW-w/2-43),cy=clamp(y-80,i===0?97:126,UH-241);
 if(i===0&&mode===1){cy=clamp(y-79,137,UH-255)}
 let ds=clamp((now-start)/.17),k=(.67+.33*ds+.116*sin(ds*PI))*clamp((msgUntil-now)/.154);if(k<=.02)return;
 g.save();g.translate(cx,cy);g.rotate(i%2?-.053:.043);g.scale(k,k);g.lineJoin='round';
 let l=-w/2,r=w/2,t=-h/2,v=h/2,q=clamp(x-cx,l+30,r-32),tail=clamp(y-cy-14,v+12,v+64);
 let p=[[l-2,t+6],[l+13,t-2],[r-32,t-4],[r+2,t+1],[r-6,v-4],[q+19,v],[q-4,tail],[q-6,v-1],[l+14,v+2],[l-8,v-3]];
 poly(p.map(([a,b])=>[a+6,b+7]),ink,ink,2);poly(p.map(([a,b])=>[a+3,b+4]),c,ink,3);poly(p,'#fffcf3',ink,4.1);
 for(let j=0;j<6;j++)for(let k=0;k<5-j*.8;k++)circle(r-16-j*6.3,t+9+k*5.52,1.27,'#04081142');
 pent(l+10,t-15,92,23,ink,4);text(['GEMINI','GPT','CLAUDE','交警 04'][i],l+55,t-4,15,c,.13,'center',76);
 text(s,0,2,22,ink,.064,'center',w-32,s.startsWith('Think')?0:2);
 ln([[l-13,-6],[l-32,-17]],ink,4);ln([[l-14,6],[l-31,9]],ink,4);mark(r+1,t+1,17,ink);mark(r+1,t+1,12,c);
 g.restore()
}
function guide(){
 g.save();box2(0,0,UW,UH,'#030815b6');let w=862,h=593,x=UW/2-w/2,y=UH/2-h/2;
 g.translate(x,y);poly([[25,0],[w,0],[w,h-28],[w-27,h],[0,h],[0,24]],'#081523f7','#7192a96e',1.6);
 pent(25,0,277,6,lime);text('驾驶手册',46,61,32,snow,.13,'left',215,2);text('REX   /   UNBOUND',227,65,18,lime,.16,'left',245,1);
 keycap('H',w-73,61,31,26,lime);text('×',w-34,60,25,snow,0,'center');hit(x+w-120,y+24,110,74,'h');
 let L=[['A / D','压弯漂移','按住连续横移'],['SPACE','氮气狂飙','松开后自动回充'],['SHIFT','鬼火翘头','按住抬起前轮'],['E','激光咆哮','双目激光与低吼'],['F','喇叭嘲讽','强行插话'],['Q','斯安威斯坦','满能量释放五色残影'],['M','切换音轨','132 BPM 音乐与环境音']],
 R=[['T','切换世界','暴雨港湾 / 赛博夜城'],['C','切换镜头','追击 / 追尾 / 侧拍 / 环绕'],['鼠标','自由观察','拖动旋转，滚轮缩放'],['P','截取大片','Shift + P 保留 HUD'],['V','开始或结束录屏','结束时下载录像'],['B','显示或隐藏 HUD','再次按 B 恢复'],['ESC','暂停或继续','双击画面复位镜头']];
 for(let j=0;j<2;j++){let xx=44+j*397,rows=j?R:L;for(let i=0;i<rows.length;i++){
 let yy=128+i*55;ln([[xx,yy-25],[xx+374,yy-25]],'#89aeca34',1);
 keycap(rows[i][0],xx+38,yy,76,28,i===5&&!j?aqua:snow);text(rows[i][1],xx+94,yy,16,snow,0,'left',123,2);text(rows[i][2],xx+369,yy,13.2,pale,0,'right',155,2)}}
 let hot=hit(x+326,y+510,213,56,'h');pent(326,510,213,52,hot?snow:lime,12);text('返回追逐',432,536,19,ink,.11,'center',151,2);g.restore()
}
function hud(){
 unit=min(ui.width/1600,ui.height/900);UW=ui.width/unit;UH=ui.height/unit;g.setTransform(unit,0,0,unit,0,0);
 g.clearRect(0,0,UW,UH);buttons=[];g.lineJoin='miter';g.lineCap='butt';
 if(!noui&&!help){
 let grad=g.createLinearGradient(0,0,0,209);grad.addColorStop(0,'#060c18a8');grad.addColorStop(.56,'#07112317');grad.addColorStop(1,'#06112500');box2(0,0,UW,210,grad);
 let lower=g.createLinearGradient(0,UH-249,0,UH);lower.addColorStop(0,'#07112300');lower.addColorStop(1,'#040a18a0');box2(0,UH-249,UW,249,lower);
 brand();rankings();heatMeter();controls();radar();health();ultimate();slots();speeds();hints();bubble();
 if(abs(lean)>.38||boost>.52||ult>0){let s=ult>0?'S A N D E V I S T A N':boost>.52?'NITRO  //  BOOST':'DRIFT   +'+round(heat);
 let y=UH-197;pent(UW*.5-108,y-17,216,32,'#071322d6',7);text(s,UW*.5,y,18,ult>0?'#dc9aff':lime,.13,'center',187,1)}
 }
 if(performance.now()*.001<toastTime&&!help){let x=UW/2,y=mode===1?UH*.156:UH*.728;g.font='800 17px "Microsoft YaHei"';let w=max(194,g.measureText(toast).width+61);pent(x-w/2,y-19,w,40,'#06131ee6',7);pent(x-w/2,y-19,10,40,lime,6);text(toast,x+3,y+1,17,snow,.04,'center',w-26,2)}
 if(paused&&!help){box2(0,0,UW,UH,'#07122373');text('PAUSED',UW/2,UH/2-19,78,lime,.19,'center',380,1,6);text('按 ESC 或点击继续',UW/2,UH/2+53,22,snow,0,'center',360,2,2)}
 if(help)guide();
}

