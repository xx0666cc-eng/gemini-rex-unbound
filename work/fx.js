// Alpha-tested RGBA brushwork on curved world-space geometry. Same depth buffer and reflection pass as the riders.
function inkMesh(name,bend=0){let [x,y,w,h]=frames[name];return create(()=>surface(14,8,(u,v)=>[[u*bend+.111*sin(u*PI)+.081*v*v,v,-u],[1,0,.5],[x+u*w,y+(1-v)*h]],comic))}
const wingMesh=inkMesh('wing',.69),jetMesh=inkMesh('bolt',.072);
const shadeBatch=new Float32Array(60*1024),glowBatch=new Float32Array(60*4096),rainBatch=new Float32Array(60*3000);let batch,offset,counts=[];
const spVAO=gl.createVertexArray(),spBuf=gl.createBuffer();gl.bindVertexArray(spVAO);gl.bindBuffer(BUF,spBuf);gl.bufferData(BUF,glowBatch.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,[3,4,3][i],gl.FLOAT,false,40,[0,12,28][i])}gl.bindVertexArray(null);
function beginBatch(b){batch=b;offset=0}
function spr(a,b,c,d,col,alpha,k=0){if(offset+60>batch.length)return;
 function push(v,x,y){let i=offset;i=(batch[i]=v[0],i+1);batch[i++]=v[1];batch[i++]=v[2];batch[i++]=col[0];batch[i++]=col[1];batch[i++]=col[2];batch[i++]=alpha;batch[i++]=x;batch[i++]=y;batch[i++]=k;offset=i}
 push(a,-1,-1);push(b,1,-1);push(c,1,1);push(a,-1,-1);push(c,1,1);push(d,-1,1)}
function billboard(p,w,h,c,k,f=0,r=right,y=up){let i=mul(r,w),j=mul(y,h),a=sub(p,j),b=add(p,j);spr(sub(a,i),add(a,i),add(b,i),sub(b,i),c,k,f)}
function stream(a,b,w,c,alpha,kind=1,w2=w){let u=norm(cross(sub(b,a),sub(cam,a))),d=mul(u,w),e=mul(u,w2);spr(sub(a,d),add(a,d),add(b,e),sub(b,e),c,alpha,kind)}
const drops=Array.from({length:2290},()=>[rr(-16,16),rr(0,10),rr(-21,21),rr(.05,.19),rr(0,1)]);
const spray=Array.from({length:380},()=>[rng(),rr(-1,1),rng(),rng(),rr(.65,1.33)]);
const glBlue=[.013,.228,4.4],glRed=[4.6,.016,.03],glCyan=[.01,1.88,2.6],glGold=[3.15,1.24,.029],glWhit=[.85,1.35,1.83],shadeColor=[.002,.004,.011];
let jetPower=0;function addEffects(){
 const step=floor(now*18),beat=sin(step*2.4),burst=ult>0?1:boost,s=jetPower=.59+.47*burst+.048*beat+.15*abs(lean);
 for(let sign of sides){
 let h=1.13+s*.74,j=sign>0?1:1.11;let w=(.62+.28*burst-.14*wheelie)*j+(1.91+burst*.56)*smooth(-cos(lastAngle),.24,.939);
 item(wingMesh,M(rexMat,T(sign*.174,1.75,-.36),RX(.17+.034*beat),S(sign*w,h,1.065+.18*burst-.21*wheelie)),1);
 for(let k of [0,1]){
 let f=(sign>0?.71:1.08)*(.813+(ult>0?.894:1.122)*burst+.132*beat+.055*abs(lean)-.165*max(0,lean)-.237*sin(PI*wheelie)*burst);item(jetMesh,M(rexMat,T(.455*sign,.49-.134*s,-1.381),RX(.053),k?mm(RZ(1.37),T(0,-.106,0)):I,S(.45,.459*s+.158,f)),1)}
 }
 // Contact and underbody occlusion
 beginBatch(shadeBatch);
 for(let j=0;j<4;j++){let q=actors[j];billboard(add(q,[0,.014,0]),[1.26,.523,.523,1.81][j],[2.33,1.56,1.56,3.63][j],shadeColor,j===0?.84:.73,0,X,Z);
 let wheel=(p,s)=>billboard([p[0],.017,p[2]],.43*s,.697*s,shadeColor,.926,0,X,Z);
 if(j===0){for(let a of sides)if(wheelie<.24)wheel(pt(rexMat,[a*.60,0,1]),1.07);wheel(pt(rexMat,[0,0,-1.02]),1.25)}
 else if(j==3){for(let sign of sides)for(let k of sides)wheel(add(q,[sign*1.08,0,k*1.49]),1.52)}
 else for(let sign of sides)wheel(add(q,[0,0,sign*.704]),.66)}
 // White rack vapor, barrel spray and the fine wake at each contact patch
 let tm=now;for(let i=0;i<32;i++){let [a,b,c,d]=spray[i],f=mod(a+tm*(.78+.21*d),1),p=add(actors[1],[(i%2?-.234:.234)+b*.148*f,2.601+f*.929,-.52-f*1.146+.1*d]);let r=.11+f*.461;billboard(p,r,r*.869,[.89,.96,1.07],.25*(1.-f))}
 let wake=night?1:0;for(let i=0;i<278;i++){let [a,b,c,d,e]=spray[i],j=i%4,p=actors[j],f=mod(a+tm*e*2.31,1),dir=i%8<4?-1:1;
 let x=j===3?dir*.961:j===0&&i%3?dir*.60:0,z=j===3?-1.52:j===0&&i%3?.98:-.84;
 let q=add(p,[x+f*(b*.537-lean*.37),.049+f*(.173+.34*c),z-f*(1.427+c*1.235)]);let r=(.122+.34*f)*(j===0||j===3?1:.74);
 billboard(q,r,r*(.459+d*.33),night?[.29,.275,.67]:[.77,.865,.92],(.073+.079*abs(lean))*(1.-f)*(1.-wake*.38))}counts[0]=offset;
 beginBatch(glowBatch);
 for(let j=0;j<128;j++){let [a,b,c,d,e]=spray[j],f=mod(a+tm*e*1.85,1),p=add(actors[1],[(j%2?-.29:.26)+b*.29*f,2.24+.39*d+f*.8-1.05*f*f,-.58-1.03*f*(1+c)]);stream(p,add(p,[.019*b,.053-.11*f,-.033-.057*d]),.006+.008*c,glGold,.84*(1.-f))}
 for(let j=0;j<295;j++){let [a,b,c,d,e]=spray[j],i=j%4,p=actors[i],f=mod(a+tm*e*3.41,1),dir=j%8<4?-1:1;
 let x=i===3?dir*1.095:i===0&&j%3?dir*.60:0,z=i===3?-1.513:i===0&&j%3?.955:-.801;
 let q=add(p,[x+f*(b*.776-lean*.48),.028+f*(.473+.838*c)-f*f*1.079,z-f*(1.103+c*1.52)]);
 if(q[1]>0)stream(q,add(q,[b*.036,.061-.113*f,-.08-.07*f]),.004+.004*c,i===0&&abs(lean)>.4?glGold:glWhit,(1-f)*.515)}
 for(let s of sides){
 let p=add(actors[3],[s*.426,1.708,-.106]),c=s<0?glRed:glBlue,brightness=(s<0?phase:1.-phase)*.90+.16;
 billboard(p,1.15,.796,c,.41*brightness);billboard(p,3.348,.075,c,.88*brightness);billboard(p,1.883,.028,[1.23,1.28,1.38],.8*brightness);
 let a=add(actors[3],[s*.733,.815,2.518]);
 billboard(a,.876,.588,glWhit,.411);billboard(a,1.08,.037,glWhit,.585);
 for(let j=0;j<11;j++){let v=TAU*j/11,e=[cos(v),sin(v),0],pt0=add(a,mul(e,.11)),pt1=add(a,[.751*e[0]+.271*s,.559*e[1]-.79,5.38]);
 stream(pt0,pt1,.127,glWhit,night?.061:.053,2,.607)}
 let f=pt(rexMat,[s*.224,.825,1.287]);billboard(f,.488,.236,glWhit,.42);billboard(f,.654,.016,glWhit,.62);
 let v=pt(rexMat,[s*.467,.53,-1.54]);billboard(v,.431,.27,glCyan,.312+.6*burst);
 billboard(pt(rexMat,[.195*s,1.25,-1.208]),.464,.405,s===1?glCyan:[1,.18,2],.196);
 billboard(pt(rexMat,[.355*s,.815,-.69]),.286,.252,glCyan,.014+.085*(1+sin(now*13.82)));
 if(fire>.016){let a=pt(headMat,[.568*s,.275,.297]),b=pt(headMat,[1.24*s,.303,12.6]);
 stream(a,b,.196,glRed,.72*fire,4);stream(a,b,.049,[4.,.17,.07],1.38*fire);stream(a,b,.021,[5.,2.,1.18],fire*1.55);billboard(a,.426,.381,glRed,fire)}
 }
 if(burst>.1||abs(lean)>.231)for(let i=0;i<131;i++){let [a,b,c,d,e]=spray[i],f=mod(a+now*e*2.82,1),p=pt(rexMat,[b*(.481+f),.071+d*f*.638,-1.197-3.54*f]);stream(p,add(p,[b*.05,.056*c,-.198]),.012,i%3?glGold:glCyan,.8*(1-f))}
 counts[1]=offset;
 beginBatch(rainBatch);
 if(!night)for(let j=0;j<drops.length;j++){let [x,y,z,a,b]=drops[j],v=13.3+b*6.71,py=mod(y-tm*v,10),pz=mod(z-travel*.52+20,42)-20,px=mod(x-tm*3.72+16,32)-16;
 let p=[px,py,pz];stream(p,[px+.115+a*.48,py+.096+a*1.36,pz-.041-a*.14],.005+.005*b,glWhit,a*(.51+b*.64))}
 counts[2]=offset;
}
const ghostColors=[[.09,2.6,1.28],[.01,.78,2.8],[1.52,.044,2.67],[2.83,.014,.24],[2.49,1.41,.02]];
function drawEffects(m,mirror){
 gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 if(ult>0){let power=clamp(min(ult*2.5,(4-ult)*4));let layers=ghostColors.map((c,i)=>{let j=i+1,pose=ghost[min(j,ghost.length-1)]?.list||heroMats;
 let shift=T(.084*j*sin(now*4-j*.451),.038*j,-j*.439);
 return {c,pose:pose.map(q=>({g:q.g,m:mm(shift,q.m)}))}});
 for(let depthOnly of [true,false]){
 gl.colorMask(!depthOnly,!depthOnly,!depthOnly,!depthOnly);gl.depthMask(depthOnly);gl.depthFunc(depthOnly?gl.LEQUAL:gl.EQUAL);
 for(let layer of layers){uf('overrideCol',...layer.c,power*.79+.00001);for(let q of layer.pose){gl.bindVertexArray(q.g.vao);um('m',q.m);gl.drawElements(gl.TRIANGLES,q.g.count,gl.UNSIGNED_INT,0)}}
 }gl.depthFunc(gl.LEQUAL)}
 gl.disable(gl.CULL_FACE);bind(spP);um('vp',m);uf('flip',mirror?-1:1);gl.bindVertexArray(spVAO);gl.bindBuffer(BUF,spBuf);
 for(let i of [0,1,2]){if(!counts[i]||mirror&&i===2)continue;if(i===1)gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
 gl.bufferSubData(BUF,0,[shadeBatch,glowBatch,rainBatch][i],0,counts[i]);gl.drawArrays(gl.TRIANGLES,0,counts[i]/10)}
 gl.depthMask(true);gl.disable(gl.BLEND)
}

