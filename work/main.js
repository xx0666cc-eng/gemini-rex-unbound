// Race state and input
let touch={},pointer=null,held=new Map(),lastTick=0,frameTime=0,nframe=0,elapsed=0,shotCount=0,first=true,nitroLock=false;
const actionKeys={KeyA:'a',KeyD:'d',ArrowLeft:'a',ArrowRight:'d',Space:'space',ShiftLeft:'shift',ShiftRight:'shift',KeyE:'e',KeyQ:'q',KeyF:'f',KeyT:'t',KeyC:'c',KeyM:'m',KeyP:'p',KeyV:'v',KeyH:'h',KeyB:'b',Escape:'esc',KeyR:'r',Digit1:'1',Digit2:'2',Digit3:'3',Digit4:'4'};
function resetLook(){camPitch=camYaw=0;zoom=1}
function clearInput(){keys={};pointer=null;held.clear();touch={}}
function action(k,shift=false){
 if(k==='h'||k==='esc'){if(k==='h')help=!help;else if(help)help=false;else paused=!paused;clearInput();soundGain();return}
 if(k==='v'){record();return}if(k==='m'){audioToggle();return}
 if(k==='p'){photo=true;photoHUD=shift;return}
 if(k==='b'){noui=!noui;return}if(help)return;
 if(k==='c'||'1234'.includes(k)){mode=k==='c'?(mode+1)%4:Number(k)-1;resetLook();cut=.41;sfx('cam');notify('0'+(mode+1)+'  /  '+camNames[mode],1.04);return}
 if(k==='r'){resetLook();return}
 if(k==='t'){night=!night;cut=1;flash=.21;sfx('swap');notify(night?'2077   //   霓虹夜城':'G2077   //   暴雨港湾');return}
 if(paused)return;
 keys[k]=true;
 if(k==='f'){honk=1.16;speak(0,lines[0][cheer++%4],2.6);sfx('horn')}
 if(k==='e'){fire=1.15;sfx('roar')}
 if(k==='q'){if(charge>=.999&&ult<=0){ult=4;charge=0;cut=.712;sfx('q');notify('斯安威斯坦  /  时间加速',1.02)}
 else if(ult<=0)notify('终极技能充能  '+floor(charge*100)+'%',.75)}
 if(k==='space'&&nitro>.04)sfx('boost')
}
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;let k=actionKeys[e.code];if(!k)return;e.preventDefault();if(!e.repeat)action(k,e.shiftKey)});
addEventListener('keyup',e=>{let k=actionKeys[e.code];if(k)keys[k]=false});
addEventListener('blur',clearInput);document.addEventListener('visibilitychange',()=>{lastTick=0;clearInput();if(audio&&document.hidden&&!rec)audio.suspend();else if(sound&&audio)audio.resume()});
function mousePos(e){mouseUI=[e.clientX/innerWidth*UW,e.clientY/innerHeight*UH]}
function getButton(){return buttons.findLast?.(b=>hover(b.x,b.y,b.w,b.h))||buttons.find(b=>hover(b.x,b.y,b.w,b.h))}
ui.addEventListener('pointerdown',e=>{
 e.preventDefault();mousePos(e);ui.setPointerCapture(e.pointerId);if(paused&&!help){action('esc');return}
 let b=getButton();if(b){action(b.k,e.shiftKey);held.set(e.pointerId,b.k);return}
 if(help){action('h');return}
 if(e.pointerType==='touch'&&e.clientY>innerHeight*.67&&e.clientX<innerWidth*.44){let s=e.clientX<innerWidth*.22?'a':'d';action(s);held.set(e.pointerId,s);return}
 pointer=[e.clientX,e.clientY,e.pointerId];touch[e.pointerId]=[e.clientX,e.clientY]
});
ui.addEventListener('pointermove',e=>{
 mousePos(e);ui.style.cursor=getButton()?'pointer':pointer?'grabbing':'grab';if(!pointer||held.has(e.pointerId))return;
 if(Object.keys(touch).length===2&&touch[e.pointerId]){let a=touch[e.pointerId],b=Object.entries(touch).find(q=>+q[0]!==e.pointerId)[1];zoom=clamp(zoom*hypot(a[0]-b[0],a[1]-b[1])/max(10,hypot(e.clientX-b[0],e.clientY-b[1])),.52,2.11);touch[e.pointerId]=[e.clientX,e.clientY];return}
 if(pointer[2]!==e.pointerId)return;camYaw-=(e.clientX-pointer[0])*.0063;camPitch=clamp(camPitch+(e.clientY-pointer[1])*.0045,-.38,1.19);
 pointer=[e.clientX,e.clientY,e.pointerId];touch[e.pointerId]=[e.clientX,e.clientY]
});
function endPointer(e){if(held.has(e.pointerId)){keys[held.get(e.pointerId)]=false;held.delete(e.pointerId)}delete touch[e.pointerId];if(pointer?.[2]===e.pointerId)pointer=null}
ui.addEventListener('pointerup',endPointer);ui.addEventListener('pointercancel',endPointer);ui.addEventListener('dblclick',()=>{if(!getButton())resetLook()});
ui.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom*exp(e.deltaY*.00095),.52,2.11)},{passive:false});ui.oncontextmenu=e=>e.preventDefault();
function simulate(h){
 now+=h;
 let press=(keys.d?1:0)-(keys.a?1:0);steer=mix(steer,press,1-exp(-h*6));lean=mix(lean,steer,1-exp(-h*10));
 lane=clamp(lane+steer*h*(4.7+boost*1.21),-5.8,5.7);if(abs(lean)>.38)heat+=abs(lean)*h*246;else heat=max(0,heat-h*88);
 wheelie=mix(wheelie,keys.shift?1:0,1-exp(-h*6.8));
 if(!keys.space||nitro>.36)nitroLock=false;let using=keys.space&&!nitroLock&&nitro>.003;
 if(using)nitro=clamp(nitro-h*.196);else nitro=clamp(nitro+h*(.091+.128*abs(lean)));
 if(nitro<.004)nitroLock=true;
 boost=mix(boost,using?1:0,1-exp(-h*5.76));
 let target=ult>0?354+5*sin(now*11):224+sin(now*.964)*7+sin(now*2.61)*3+boost*93-abs(lean)*14+wheelie*8;
 vK=mix(vK,target,1-exp(-h*3.12));let prev=travel;
 travel+=h*vK/3.6*(ult>0?.31:.53);crank+=h*(6.61+vK*.0148+boost*1.05);
 if(floor((prev-41)/136)!==floor((travel-41)/136)&&!night&&vK>60){flash=.64;sfx('shot');shotCount++;notify('测速抓拍   /   '+round(vK)+' KM/H',1.02)}
 if(night&&floor((prev-20)/40)!==floor((travel-20)/40)){nitro=min(1,nitro+.077);cut=max(cut,.126)}
 ult=max(0,ult-h);if(ult<=0)charge=clamp(charge+h*(.049+.072*abs(lean)+.038*boost));
 honk=max(0,honk-h*1.58);fire=max(0,fire-h*.982);flash=max(0,flash-h*3.63);cut=max(0,cut-h*2.78);
 let seq=floor((now+.029)/4.33);if(seq>lastTalk&&now>=msgUntil){lastTalk=seq;let i=[1,2,0,3][seq%4],j=floor(seq/4)%4;speak(i,lines[i][j],3.31)}
}
function frame(t){
 let real=lastTick?min(.089,max(.0001,(t-lastTick)*.001)):.01666;lastTick=t;dt=real;elapsed+=real;if(!help&&!paused)simulate(real);
 render();hud();capture();
 if(first){$('boot').style.display='none';first=false;frameTime=t}
 nframe++;if(t-frameTime>660){fps=1000*nframe/(t-frameTime);nframe=0;frameTime=t}
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame);

