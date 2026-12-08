// Projection uses a film shift so the hero can occupy a third of the frame without yawing the lens.
const sunV=norm([-.91,.83,-.46]);let phase=0,rexMat,headMat,heroMats=[],lastAngle=.88,lastElev=.084,lastRange=7.47,lastOX=.195,lastOY=.014;
function project(p){let a=vec(vp,p,1),w=vp[3]*p[0]+vp[7]*p[1]+vp[11]*p[2]+vp[15];return [(a[0]/w+1)*.5,(1-a[1]/w)*.5,w]}
function setupCam(){
 let x0=lane;actors=[[x0,0,0],[x0-.181+.051*sin(now*1.6),0,-4.554+.042*sin(now*1.47)],[x0+.287+.038*cos(now*1.3),0,-8.19+.075*sin(now*1.28+1)],[x0+1.563+.091*sin(now*.86),0,-13.75+.154*sin(now*.91)]];
 let d=[.89,PI,PI*.5,now*.38][mode]+camYaw,elev=clamp([.084,.225,.059,.143][mode]+camPitch,-.091,1.26),r=[7.46,8.21,7.65,7.65][mode]*zoom;
 let h=[.195+.012*wheelie,0,.137,0][mode],v=[.012,-.008,.01,0][mode];if(abs(camYaw)>.05)h*=max(0,1-abs(camYaw)*.693);
 let damp=1-exp(-dt*8);lastAngle+=atan2(sin(d-lastAngle),cos(d-lastAngle))*damp;lastRange=mix(lastRange,r,damp);lastElev=mix(lastElev,elev,damp);lastOX=mix(lastOX,h,damp);lastOY=mix(lastOY,v,damp);
 let a=lastAngle,b=lastElev,R=lastRange,focus=[x0+.04*lean,mode==1?1.591:1.524+.25*wheelie,.02];
 let gap=smooth(-cos(a),.28,.86)*(R+1.21);
 let wide=clamp(boost+.46*abs(lean)+wheelie*.76+(ult>0?.45:0));
 for(let i=1;i<4;i++)actors[i][2]-=gap;
 actors[1][0]+=.289*wide+.076*max(0,lean);actors[1][2]-=.32*wide;
 actors[2][0]+=.394*wide;actors[2][2]-=.59*wide;
 actors[3][0]+=.325*wide+.36*boost;actors[3][2]-=.51*boost;
 if(ult>0){actors[1][0]+=.26;actors[2][0]+=.273;actors[3][0]+=.39}
 cam=add(focus,mul([sin(a)*cos(b),sin(b),cos(a)*cos(b)],R));cam[1]=max((abs(cam[0]-1)>8.7?1.48:.53),cam[1]+sin(now*12)*.007+boost*.026*sin(now*38));
 forward=norm(sub(focus,cam));right=norm(cross(forward,Y));up=cross(right,forward);eyeF=Math.tan((.746+.067*boost+.051*(ult>0))*.5)*max(1.,(16/9)/A);offX=lastOX*min(1.,(16/9)/A);offY=lastOY;
 vp=M(persp(2*Math.atan(eyeF),A,.069,519,offX,offY),look(cam,focus));let c=[x0,.41,-3.6];sv=mm(ortho(13.5,12.2,.1,70),look(add(c,mul(sunV,34)),c));
 phase=sin(now*23)>.0?1:0
}
function vehicles(){
 let t=now,a=crank,bob=.014*sin(a*2);anchors=[];let start=pass.length;
 rexMat=M(T(...actors[0]),RY(-lean*.193+.025*sin(.8*t)),T(0,.44,-1.016),RX(-wheelie*.397),RZ(-lean*.014),T(0,-.44,1.016));let m=rexMat;
 item(trike,m);for(let s of sides)item(triWheel,M(m,T(.60*s,.437,1),RY(lean*.26),RX(travel/.437)));
 item(triWheel,M(m,T(0,.437,-1.023),RX(travel/.437)));
 let body=M(m,T(0,bob,0),T(0,1.312,-.22),RZ(-lean*.134),T(0,-1.312,.22));item(rexBody,body);
 headMat=M(body,T(0,2.568,.365),RY(.087+.109*sin(t*1.67)+.095*lean),RX(-.04+.041*cos(a)-fire*.128),RZ(.031*sin(t*2)));
 item(rexHead,headMat);item(rexJaw,M(headMat,RX(.072+.032*sin(a*1.3)+.325*fire+.097*honk)));
 anchors.push(pt(headMat,[.05,.726,.032]));pedal(m,0,a);
 heroMats=pass.slice(start);
 if(!paused&&!help&&(!ghost.length||now-ghost[0].time>.035)){ghost.unshift({time:now,list:heroMats});if(ghost.length>8)ghost.pop()}
 for(let i of [1,2]){let base=M(T(...actors[i]),RZ(.048*sin(t*2+i)-lean*.049),RY((i===1?-.085:-.24)+.031*cos(t*1.6+i))),human=M(base,T(.03*sin(a),.027*sin(a*2+i),0));item(i===1?gBike:cBike,base);
 for(let s of sides)item(cycleWheel,M(base,T(0,.408,.699*s),RX(travel/.408)));
 item(i===1?robot:pelican,human);pedal(base,i,a*(i==1?1.069:1.15)+i);
 if(i===1)item(rotor,M(human,T(0,2.778,.152),RY(t*26)));
 else{
 for(let s of sides)item(birdWing,M(human,T(s*.266,1.709,-.125),RY(s<0?PI:0),RZ(.322+.529*sin(t*8.31)),RX(s*.13),S(.843,1,.92)));
 let g=M(human,T(.151,2.053,.071));for(let j=0;j<8;j++){let q=M(g,RX(.13+.229*sin(t*11-j*.77)),RZ(.15*sin(t*6-j*.53)));item(scarfBit,q);g=mm(q,T(0,0,-.166))}
 }
 anchors.push(pt(human,[0,2.93,.146]))}
 let car=M(T(...actors[3]),RY(-.019-.04*sin(t*1.6)));item(cop,car);
 for(let s of sides)for(let j of sides)item(copWheel,M(car,T(s*1.069,.423,j*1.49),RX(travel/.424)));
 anchors.push(pt(car,[0,1.87,-.23]));
}

