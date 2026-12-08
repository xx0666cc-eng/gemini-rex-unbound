// Pre-integrate the distant sky in longitude/elevation coordinates. 
const skyMaker=program(quadVS,`in vec2 uv;out vec4 frag;uniform sampler2D noiseMap;uniform float night;
float N(vec2 p){return textureLod(noiseMap,p/256.,0.).r;}
float fb(vec2 p){float s=0.,a=.52;for(int i=0;i<7;i++){s+=a*N(p);p=mat2(1.62,-1.27,1.27,1.62)*p+17.;a*=.502;}return s;}
void main(){
 float phi=(uv.x-.5)*6.283185,y=uv.y*1.36-.23;vec2 dir=vec2(sin(phi),cos(phi));vec3 rd=normalize(vec3(dir.x,y,dir.y));vec3 sun=normalize(vec3(-.94,.133,-.25));
 float d=length(rd-sun);vec2 q=dir*2.1/max(.036,y+.032);float cir=fb(q*.41+42.);float cloud=fb(q*.67+4.*cir+vec2(21.,14.));float high=fb(q*1.21-41.8);
 float haze=smoothstep(-.01,.21,y),c=smoothstep(.29,.6,cloud*.85+cir*.15+.094*haze-.25*exp(-6.*d));
 vec3 base=mix(vec3(.96,.58,.36),vec3(.2,.47,.70),smoothstep(-.015,.33,y));
 base=mix(base,vec3(.044,.123,.25),smoothstep(.20,1.,y));
 vec3 storm=mix(vec3(.38,.49,.56),vec3(.032,.071,.14),smoothstep(.32,.74,cloud+.16*haze));storm*=.62+high*.76;
 float light=exp(-d*2.6);vec3 col=mix(base,storm,c);
 col+=vec3(1.,.50,.19)*light*(1.6-.96*c+max(0.,high-cir)*1.7);
 col+=vec3(.96,.75,.41)*(.85*(1.-smoothstep(.026,.032,d))+.17/(.026+7.*d*d))*(1.-c*.85);
 float ray=atan(rd.y-sun.y,rd.x*sun.z-rd.z*sun.x);float beams=.55*N(vec2(ray*33.,200.))+.45*N(vec2(ray*122.,201.));
 col+=vec3(1.,.67,.29)*smoothstep(.32,.8,beams)*light*.71*(1.-smoothstep(.10,.45,y));
 vec3 farHaze=mix(vec3(.165,.245,.321),vec3(.61,.458,.324),.24+light*.72);
 col=mix(farHaze,col,smoothstep(-.012,.095,y));
 if(night>.5){col=mix(vec3(.28,.025,.38),vec3(.012,.016,.066),smoothstep(-.02,.55,y))*(.42+cir*.8)+vec3(.015,.16,.29)*(.36+cloud)*max(0.,-rd.z)*2.;col+=vec3(.10,.008,.17)*high*c+vec3(.32,.08,.14)*exp(-y*y*89.);col+=.21*step(.995,N(floor(uv*vec2(2100.,850.))))*haze*(1.-c);}
 frag=vec4(sqrt(max(col,.0)/5.),1.);
}`);
const env=`uniform sampler2D skyTex;uniform float night;uniform vec3 eye;
vec3 sky(vec3 r){vec2 uv=vec2(.5+atan(r.x,r.z)/6.283185,(r.y/max(.0001,length(r.xz))+.23)/1.36);vec3 s=textureLod(skyTex,uv,0.).rgb;return 5.*s*s;}
vec3 fogCol(vec3 r){return mix(vec3(.121,.199,.265)+vec3(.35,.138,.034)*pow(max(0.,dot(r,normalize(vec3(-.94,.133,-.25)))),6.),vec3(.133,.055,.26)+vec3(.02,.075,.13)*max(0.,-r.z),night);}
`;
const skyPass=program(quadVS,`in vec2 uv;out vec4 frag;uniform vec3 rightV,upV,dir;uniform vec2 lens,off;uniform float flip;${env}
void main(){vec2 p=(uv*2.-1.+off)*lens;vec3 r=normalize(dir+p.x*rightV+p.y*upV);r.y*=flip;vec3 horizon=mix(sky(r),fogCol(r),.64*(1.-smoothstep(.0,.078,abs(r.y))));frag=vec4(horizon,1.);}`);
const shProg=program(`layout(location=0)in vec3 p;uniform mat4 m,vp;void main(){gl_Position=vp*m*vec4(p,1.);}`,`void main(){}`);
const mainProg=program(`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 rgb;layout(location=3)in vec4 matInfo;layout(location=4)in vec2 uv;layout(location=5)in vec3 local;
uniform mat4 m,vp;out vec3 P,N,C,obj;flat out vec4 info;out vec2 tc;
void main(){vec4 w=m*vec4(p,1.);P=w.xyz;N=mat3(m)*(n/vec3(dot(m[0].xyz,m[0].xyz),dot(m[1].xyz,m[1].xyz),dot(m[2].xyz,m[2].xyz)));C=rgb;info=matInfo;tc=uv;obj=local;gl_Position=vp*w;}`,
`in vec3 P,N,C,obj;flat in vec4 info;in vec2 tc;out vec4 frag;
uniform highp sampler2DShadow shadowMap;uniform sampler2D asphalt,atlas,planar,scales;uniform mat4 shadowVP;uniform vec2 resolution;uniform float time,dist,flip,phase;
uniform vec3 sunDir,police,player;uniform vec4 overrideCol;${env}
float sat(float x){return clamp(x,0.,1.);}
float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float vis(vec3 n){
 vec3 q=(shadowVP*vec4(P+n*.012,1.)).xyz*.5+.5;
 if(any(greaterThan(abs(q-.5),vec3(.498))))return 1.;
 q.z-=.00036+(.00060*(1.-sat(dot(n,sunDir))));
 vec2 d=vec2(.62,-.62)/2048.;
 return .25*(texture(shadowMap,q+d.xxx*vec3(1,1,0))+texture(shadowMap,q+d.yxx*vec3(1,1,0))+texture(shadowMap,q+d.xyx*vec3(1,1,0))+texture(shadowMap,q+d.yyx*vec3(1,1,0)));
}
vec3 fres(float vh,vec3 f0){return f0+(1.-f0)*pow(1.-vh,5.);}
vec3 ggx(vec3 n,vec3 l,vec3 v,vec3 f0,float r){
 vec3 h=normalize(l+v);float nh=sat(dot(n,h)),nv=max(.01,dot(n,v)),nl=max(.001,dot(n,l)),vh=sat(dot(v,h));
 float a=max(.003,r*r),a2=a*a,d=nh*nh*(a2-1.)+1.,D=a2/(3.14159*d*d),k=(r+1.)*(r+1.)*.125;
 float G=1./((nv*(1.-k)+k)*(nl*(1.-k)+k));return min(vec3(8.),D*G*.25*fres(vh,f0))*nl;
}
float ripple(vec2 q){vec2 grid=floor(q);float t=fract(time*1.5+hash(grid));vec2 p=fract(q)-.5;float d=length(p)-.44*t;return sin(82.*d)*exp(-abs(d)*32.)*(1.-t);}
void main(){
 int k=int(info.z+.5);if(flip<0.&&P.y<.016)discard;
 vec3 v=eye-P;float vd=length(v);v/=max(.0001,vd);vec3 n=normalize(N);vec3 al=C*C;float rough=info.x,metal=info.y,emit=info.w;
 if(overrideCol.a>0.){float rim=pow(1.-abs(dot(v,n)),2.);frag=vec4(overrideCol.rgb*(.42+rim*1.95),overrideCol.a*(.69+.31*rim));return;}
 if(k>=20){vec4 de=texture(atlas,tc);if(de.a<.42)discard;al*=de.rgb*de.rgb;
 if(k==21){frag=vec4(al*1.72,de.a);return;}if(k==22){frag=vec4(al*3.8,de.a);return;}}
 float puddle=.0;vec2 disturb=vec2(0.);
 if(k==1){
   vec2 sc=tc;vec4 sm=texture(scales,sc);vec3 b=normalize(cross(vec3(.12,.87,.41),n));n=normalize(n+(b*(sm.r-.5)+cross(n,b)*(sm.g-.5))*.67);
   al*=.54+.62*sm.b+.08*sin(obj.z*34.+sin(obj.y*47.));rough=.22+.19*(1.-sm.b);al+=vec3(.009,.009,.001)*sm.a;
 }else if(k==2){
   vec2 cc=tc*150.;float h=mod(floor(cc.x)+floor(cc.y),2.);float weave=.62+.38*sin(3.14159*mix(fract(cc.x),fract(cc.y),h));al*=weave;rough+=.13*(1.-weave);
 }else if(k==3||k==19){
   vec2 q=vec2(P.x,P.z+dist);vec4 t=texture(asphalt,q*.133);vec4 m=texture(asphalt,q*.052+.3);
   puddle=smoothstep(.30,.69,(m.b*.62+t.b*.38)+.063);
   float drops=((ripple(q*2.1)+.57*ripple(q*3.2+5.))*(1.-night))*max(0.,1.-vd*.046);
   disturb=((t.rg-.5)*.036+(m.rg-.5)*.018+vec2(drops,drops*.73)*.025)*mix(1.,.33,puddle);
   n=normalize(vec3(disturb.x,1.,disturb.y));rough=mix(.51,.078,puddle);al=vec3(.072,.089,.105)*(.34+.95*t.a)*(.90-.64*puddle);
   float x=abs(q.x+1.0);float stripe=abs(mod(q.x+2.75,3.5)-1.75);
   float mark=(1.-smoothstep(.059,.082,stripe))*(1.-smoothstep(3.94,4.,mod(q.y,9.)))*step(x,9.);
   float edge=abs(abs(q.x-1.)-9.45);float yellow=1.-smoothstep(.068,.09,edge);
   al=mix(al,vec3(.67,.73,.73),mark*(.8+.17*t.a));al=mix(al,vec3(.90,.48,.045),yellow);rough+=mark*.04;
   if(k==19){vec4 de=texture(atlas,tc);if(de.a<.25)discard;al=mix(al,de.rgb*de.rgb,clamp(t.a+.25,.2,1.)*de.a);}
 }else if(k==4){vec4 a=texture(asphalt,(P.xz+vec2(P.y,P.y))*.113);al*=.7+a.a*.55+a.b*.19;rough=.67;}
 else if(k==5){
   vec2 g=tc*vec2(1.63,1.16);vec2 b=fract(g);float z=hash(floor(g)+C.r*90.);
   float row=hash(vec2(floor(g.y),floor(g.x*.14)+C.b*29.));
   float mullion=1.-smoothstep(.011,.044,abs(b.x-.49));float frame=step(.072,b.x)*step(.235,b.y)*step(b.y,.908);
   float w=frame*(1.-.74*mullion);float win=smoothstep(.44,.62,z*.91+.23*row)*w;
   al*=.44+.43*w;vec3 tint=mix(vec3(.99,.39,.105),vec3(.24,.64,1.),step(.291,row));
   tint=mix(tint,vec3(.94,.094,.47),night*.61*step(.811,row));
   float blind=mix(1.,.35+.65*step(.4,fract(9.*b.y)),step(.88,z));
   al+=win*tint*(.11+.53*night)*(.125+z*z)*blind*(.56+.44*b.y);
   al+=vec3(.072,.17,.285)*night*step(.963,row)*smoothstep(.87,.98,b.y);
   al+=.017*night*frame*vec3(.16,.66,1.)*smoothstep(.6,.99,b.y);
   emit=.26+.56*night;rough=.18+.14*(1.-w);
   vec3 reflection=sky(reflect(-v,n));float fresnel=.055+.45*pow(1.-sat(dot(v,n)),4.);
   vec3 facade=al*(vec3(.79,.89,1.)+emit+.42*sat(dot(n,sunDir)))+reflection*fresnel*.47;
   float air=1.-exp(-max(.0,vd-6.)*mix(.008,.009,night));
   frag=vec4(mix(facade,fogCol(-v),air*.92),1.);return;}
 else if(k==6){vec2 p=P.xz;vec4 a=texture(asphalt,p*.027+time*.013);n=normalize(vec3((a.b-.5)*.31,1.,(a.r-.5)*.24));rough=.17;}
 else if(k==7){float l=sin((P.z+P.x)*30.);al*=.74+.23*l;rough=.38;}
 else if(k==8){float cut=smoothstep(.43,.49,abs(fract(tc.x*53.+abs(tc.y-.5)*6.)-.5));al*=1.-.6*cut;rough+=.09*cut;}
 else if(k==9){float rim=pow(1.-sat(dot(n,v)),1.8);al=mix(vec3(.003,.03,.10),vec3(.01,.56,.80),rim);al+=vec3(.6,.19,.05)*smoothstep(.5,.99,tc.y)*.43;}
 else if(k==12){
   float h=smoothstep(0.,1.,tc.y);
   vec3 titanium=mix(vec3(.75,.73,.68),vec3(.83,.456,.175),smoothstep(.04,.30,h));
   titanium=mix(titanium,vec3(.41,.058,.57),smoothstep(.25,.52,h));
   titanium=mix(titanium,vec3(.006,.184,.95),smoothstep(.43,.72,h));titanium=mix(titanium,vec3(.046,.78,.98),smoothstep(.74,1.,h));
   al=titanium*(.93+.07*sin(tc.y*390.));rough=.186;metal=.72;
 }
 else if(k==11){emit*=smoothstep(.15,.6,(C.r>C.b?phase:1.-phase));}
 if(vd>37.&&k!=3&&k!=6&&k!=19){
  float gloss=pow(max(0.,dot(reflect(-v,n),sunDir)),14.);
  vec3 distant=al*(mix(vec3(.53,.59,.68),vec3(.12,.14,.34),night)+vec3(.87,.65,.45)*sat(dot(n,sunDir))*(1.-night)+emit)+.086*gloss;
  frag=vec4(mix(distant,fogCol(-v),.92*(1.-exp(-max(.0,vd-6.)*mix(.008,.009,night)))),1.);return;
 }
 float nv=sat(dot(n,v));vec3 R=reflect(-v,n);float nl=sat(dot(n,sunDir));
 vec3 f0=mix(vec3(.045),al,metal);vec3 F=fres(nv,f0);
 vec3 envR=sky(R);float hemi=sat(n.y*.5+.5);
 vec3 envD=mix(vec3(.16,.185,.225),vec3(.61,.80,1.),hemi);envD=mix(envD,vec3(.056,.13,.245)+vec3(.24,.056,.19)*hemi,night);
 vec3 envS=mix(envR,envD,rough*rough*.86);envS+=vec3(.32,.46,.59)*smoothstep(.94,1.,abs(R.x))*(1.-rough);
 float sh=vd<46.?vis(n):1.;
 vec3 key=mix(vec3(3.88,2.58,1.36),vec3(.34,1.55,3.62),night)*sh;
 vec3 col=al*(1.-metal)*(envD*.54*(.76+.24*sh)+key*nl*.318)+ggx(n,sunDir,v,f0,rough)*key;
 vec3 fill=normalize(vec3(.60,.72,.49));vec3 fillC=mix(vec3(.715,.803,.96),vec3(.31,.77,1.32),night);
 col+=fillC*(al*sat(dot(fill,n))*.67+ggx(n,fill,v,f0,rough)*.67);
 vec3 edgeL=normalize(vec3(-.28,.46,-.93));col+=mix(vec3(.45,.69,.99),vec3(1.8,.11,.76),night)*(.16+al)*pow(1.-nv,3.)*sat(dot(n,edgeL))*1.76;
 if(k==3||k==19){
   vec2 uv=gl_FragCoord.xy/resolution;
   vec2 warp=disturb*vec2(.6,1.)*(1.6+1./(1.+vd*.3));
   vec3 ref=textureLod(planar,clamp(uv+warp,.001,.999),.3+rough*2.95).rgb;
   col+=ref*(.18+.76*puddle)*(.47+.53*F)*vec3(.88,.94,1.);
   col*=.86+.14*sh;
 }else{col+=envS*F*(1.-.48*rough);if(k==10||k==1||k==9)col+=ggx(n,sunDir,v,vec3(.048),.124)*key*.48+envS*(.023+.09*pow(1.-nv,4.));}
 if(vd<55.){
 vec3 toP=police-P;float dd=dot(toP,toP);vec3 tint=mix(vec3(.015,.13,1.),vec3(1.,.009,.016),phase);
 col+=tint*(.065+al)*8./(1.+dd)*sat(dot(n,normalize(toP)));
 vec3 toR=player-P;col+=vec3(.015,.40,.70)*(.1+al)*1.22/(1.+dot(toR,toR));
 if(k==3||k==19){
   vec2 b=P.xz-police.xz;float beam=exp(-pow((abs(b.x)-.82)*1.65/(1.+max(0.,b.y)*.073),2.))*smoothstep(1.8,3.,b.y)*exp(-abs(b.y)*.24);
   col+=vec3(.53,.78,1.)*beam*1.05;
   col+=vec3(.005,.46,.60)*exp(-abs(toR.x)*1.6-abs(toR.z)*.78)*.40;
   if(night>.5)col+=mix(vec3(.97,.004,.31),vec3(.005,.43,.89),step(0.,sin((P.z+dist)*.105)))*.079*(.12+puddle);
 }}
 col+=al*emit;float fog=1.-exp(-max(.0,vd-6.)*mix(.008,.009,night));col=mix(col,fogCol(-v),fog*.92);
 frag=vec4(col,1.);
}`);
const blurP=program(quadVS,`in vec2 uv;out vec4 frag;uniform sampler2D src;uniform vec2 dx;uniform float cutoff;
void main(){
 vec3 c=texture(src,uv).rgb*.227027;vec2 d=dx*1.3846;vec2 e=dx*3.23077;
 c+=(texture(src,uv-d).rgb+texture(src,uv+d).rgb)*.316216;
 c+=(texture(src,uv-e).rgb+texture(src,uv+e).rgb)*.07027;
 frag=vec4(max(c-vec3(cutoff),0.),1.);
}`);
const postP=program(quadVS,`in vec2 uv;out vec4 frag;uniform sampler2D src,bloom;uniform vec2 invSize;uniform float flash,dash,night,time,cut;
vec3 aces(vec3 c){return clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),.0,1.);}
vec3 sampleAt(vec2 p){return aces(texture(src,p).rgb*.77);}
void main(){
 vec2 r=uv-.5;vec2 p=uv;float k=dot(r,r);
 vec3 c=sampleAt(p),a=sampleAt(p-vec2(invSize.x,0.)),b=sampleAt(p+vec2(invSize.x,0.)),d=sampleAt(p-vec2(0.,invSize.y)),e=sampleAt(p+vec2(0.,invSize.y));
 vec3 low=min(c,min(min(a,b),min(d,e))),high=max(c,max(max(a,b),max(d,e)));vec3 weight=-.145*sqrt(clamp(min(low,1.-high)/max(high,.0001),0.,1.));
 c=(c+weight*(a+b+d+e))/(1.+4.*weight);
 if(dash>.01||cut>.01){vec3 s=vec3(0.);for(int i=0;i<6;i++)s+=sampleAt(p-r*float(i)*.021);c=mix(c,s/6.,clamp(dash*k*1.7+cut*.58,0.,.83));c.rb=mix(c.rb,vec2(sampleAt(p+r*.016).r,sampleAt(p-r*.016).b),.46*cut+.33*dash*k);}
 vec3 glow=texture(bloom,p).rgb;c+=.34*glow/(.72+glow);
 c=pow(max(c,vec3(0.)),vec3(.49));c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.13+night*.05);
 c=c*(1.065-.54*k)-.024;c+=.018*(fract(52.982*fract(dot(gl_FragCoord.xy+time,vec2(.06711056,.00583715))))-.5);
 frag=vec4(mix(c,vec3(.95,.98,1.),clamp(flash+.42*cut,0.,1.)),1.);
}`);
const spP=program(`layout(location=0)in vec3 p;layout(location=1)in vec4 col;layout(location=2)in vec3 st;uniform mat4 vp;out vec4 c;out vec3 tc;out float y;
void main(){c=col;tc=st;y=p.y;gl_Position=vp*vec4(p,1.);}`,`in vec4 c;in vec3 tc;in float y;uniform float flip;out vec4 frag;
void main(){if(flip<0.&&y<.01)discard;float r=dot(tc.xy,tc.xy);int k=int(tc.z+.5);float a;
 if(k==0)a=exp(-5.*r)*(1.-smoothstep(.59,1.,r));else if(k==1)a=(1.-abs(tc.x))*(1.-tc.y*tc.y);
 else if(k==2)a=pow(max(0.,1.-abs(tc.x)),2.)*pow(1.-(tc.y*.5+.5),1.5);else if(k==3)a=(1.-smoothstep(.09,.99,r));else a=exp(-3.*abs(tc.x))*(1.-abs(tc.y));
 frag=vec4(c.rgb,max(0.,c.a*a));}`);
const can=(w,h=w)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c};
function skyBake(){
 const n=can(256),c=n.getContext('2d'),im=c.createImageData(256,256);for(let i=0;i<im.data.length;i+=4){im.data[i]=rng()*255;im.data[i+3]=255}c.putImageData(im,0,0);let noise=canvasTex(n);
 let skies=[];for(let mode of [0,1]){let t=target(2048,768);out(t);bind(skyMaker);uf('night',mode);tex(noise,0,'noiseMap');full();gl.bindTexture(TEX,t.tex);gl.texParameteri(TEX,gl.TEXTURE_WRAP_S,gl.REPEAT);skies.push(t.tex);gl.deleteFramebuffer(t.fb)}
 gl.deleteTexture(noise);return skies
}
const skies=skyBake();
let shadow={w:2048,h:2048,fb:gl.createFramebuffer(),tex:texture(2048,2048,gl.LINEAR,gl.DEPTH_COMPONENT24)};gl.texParameteri(TEX,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(TEX,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);out(shadow);gl.framebufferTexture2D(FBO,gl.DEPTH_ATTACHMENT,TEX,shadow.tex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
const hdr=gl.getExtension('EXT_color_buffer_float')&&gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES).includes(4)?gl.RGBA16F:gl.RGBA8;
const msaa=min(4,gl.getParameter(gl.MAX_SAMPLES));let back,resolve,reflect,bloom1,bloom2;
function resize(){let h=innerHeight,w=innerWidth,p=min(devicePixelRatio||1.0,1.75,2160/w,1400/h);ui.width=round(w*p);ui.height=round(h*p);
 W=max(4,round(w*p*quality/2)*2);H=max(4,round(h*p*quality/2)*2);A=W/H;cv.width=W;cv.height=H;
 for(let b of [back,resolve,reflect,bloom1,bloom2])drop(b);
 back=target(W,H,true,msaa,hdr);resolve=target(W,H,false,0,hdr);reflect=target(ceil(W*.6),ceil(H*.6),true,0,hdr);gl.bindTexture(TEX,reflect.tex);gl.texParameteri(TEX,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(TEX);
 bloom1=target(ceil(W/4),ceil(H/4),false,0,hdr);bloom2=target(bloom1.w,bloom1.h,false,0,hdr)}
window.addEventListener('resize',resize);resize();

