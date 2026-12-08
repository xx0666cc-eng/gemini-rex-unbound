// The foreground loops at road speed. The bridge, harbor and mountains use longer repeat distances.
const concrete=matl('858987',.73,.01,4),rail=matl('6e7981',.33,.68),safety=matl('eb6122',.29,.44),teal=matl('0c6578',.45,.33),navy=matl('193448',.35,.45),ice=lit('09deff',2.77),pink=lit('ff0c8e',3.1),violet=lit('9539ff',2.6);
const pavement=create(()=>patch([-10,0,-245],[12,0,-245],[12,0,245],[-10,0,245],roadMat,undefined,Y));
const stencil=create(()=>{for(let x of [-3.8,3.19])patch([x-2.93,.009,1.08],[x+2.93,.009,1.08],[x+2.93,.009,-1.08],[x-2.93,.009,-1.08],matl('ffffff',.52,.01,19),frames.road,Y)});
const ocean=create(()=>box(0,-5.9,0,690,.23,668,matl('174359',.14,.51,6)));
const barrier=create(()=>{
 for(let s of sides){let x=1+s*9.954;box(x,.197,0,.72,.416,64,concrete);box(x,.514,0,.404,.293,64,concrete);box(x,.79,0,.19,.116,64,rail);
 for(let i=-8;i<8;i++){let z=4*i;box(x,.699,z,.17,.26,.152,steel);box(x-.38*s,.24,z,.039,.172,.669,i%2?paint:amber);box(x,.84,z,.126,.061,.381,i%2?paint:amber)}
 for(let z of [-25,7]){let q=x+.29*s;
 rod([q,0,z],[q,6.5,z],.081,steel,.054,9);rod([q,6.46,z],[x-1.48*s,7.087,z],.054,steel,.05,8);box(x-1.916*s,7.10,z,1.1,.146,.265,dk,.032);box(x-1.916*s,7.016,z,.981,.033,.216,lit('fff0be',3))}
 }});
const cyberRail=create(()=>{for(let s of sides){let x=1+s*9.52;for(let i=0;i<2;i++)box(x,.18+.39*i,0,.073,.056,64,(s>0)==(i===1)?pink:ice);for(let z=-32;z<32;z+=4)box(x-.165*s,.025,z,.23,.033,1.53,pink)}});
const gate=create(()=>{
 let x=10.86;rod([x,0,0],[x,8.68,0],.226,steel,.18,20);rod([x,0,.722],[x,8.68,.722],.21,steel,.18,20);
 for(let s of [0,.72]){for(let y of [6.22,8.56])rod([x,y,s],[-4.46,y,s],.109,steel,.08,12);
 for(let j=0;j<11;j++)rod([x-j*1.37,j%2?6.24:8.56,s],[x-j*1.37-1.37,j%2?8.56:6.24,s],.067,rail,.056,8)}
 for(let i=0;i<10;i++)rod([x-i*1.6,6.22,0],[x-i*1.6,6.22,.72],.043,dk);
 for(let s of sides)group(M(T(1.14,7.41,s<0?-.19:.93),RY(s<0?PI:0)),()=>{box(0,0,0,11.09,3.144,.164,steel);decal('sign',0,0,.089,10.98,3.09);box(6.88*s,0,.01,1.02,1.02,.07,steel);decal('limit',6.88*s,0,.10,2.01,2.01)});
 for(let x of [-2,1.35,5.19]){box(x,5.685,0,.57,.346,.913,paint,.069);box(x,5.672,.451,.45,.234,.06,dk);ell(x,5.681,.5,.087,.087,.051,ruby);box(x+.462,5.82,0,.321,.17,.29,led)}
});
const halo=create(()=>{
 for(let j=0;j<18;j++){let a=(j-8.5)*.172;let p=[1+9.20*sin(a),.17+8.78*cos(a),0];
 group(M(T(...p),RZ(-a)),()=>{
 box(0,0,0,1.68,.579,1.96,cf,.09);for(let s of sides)box(0,-.259,.95*s,1.53,.142,.136,j%4<2?ice:pink);
 for(let i=-1;i<=1;i++)box(0,-.291,.44*i,1.37,.057,.18,j%3===1?violet:ice)})}
 for(let s of sides)group(M(T(1,7.74,.997*s),RY(s<0?PI:0)),()=>decal('district',0,0,0,6.39,1.33,matl('ffffff',.41,.2,22)))});
const mountains=create(()=>{for(let s of sides)for(let j=-12;j<13;j++){let z=j*26;let h=rr(14,52);ell(s*247,-13,z,rr(51,91),h,rr(43,99),matl(pick(['293c50','535869','344b61'])),10,6)}});
function skyline(city){return create(()=>{
 for(let s of sides)for(let i=0;i<(city?125:56);i++){
 let x=rr(city?24:107,city?170:231)*s,z=rr(-180,180),w=rr(6,14),h=city?rr(18,89):rr(5,27),d=rr(7,16);
 if(city&&i%13===0)h+=63;
 let col=matl(pick(city?['0e1631','161837','121d33','20223c','162d40']:['728595','485762','445562','738898']),.282,.53,5);
 box(x,h/2-7,z,w,h,d,col);box(x,h-6,z,w*.62,2,d*.65,dk);
 if(i%3===0)rod([x,h-5,z],[x,h+7,z],.147,steel,.063,6);
 if(city){let c=pick([pink,ice,violet,lit('ec4058',2),lit('20ffaf',1.8)]);let q=x-s*(w/2+.08);
 box(q,h*.5-6,z+d*.48,.212,h*.96,.26,c);
 for(let j=0;j<1+i%4;j++)box(x,h-8-j*1.74,z,w+.16,.285,d+.14,c);
 if(i%4===0){group(M(T(q,h*.46,z),RY(-s*PI/2),RZ(PI/2)),()=>decal(i%8?'badge':'district',0,0,0,h*.51,min(d*.82,h*.158),matl('ffffff',.34,.15,22)))}
 }
 }} )}
const bayHigh=skyline(false),neonHigh=skyline(true);
const bridge=create(()=>{
 let x=-97;box(x,4.48,0,10.5,1.93,435,concrete);box(x+5.27,5.44,0,.17,.129,429,lit('ffad53',1.39));
 for(let j=-3;j<=3;j++){let z=66*j;box(x,-.84,z,5.2,11,3.41,concrete);
 for(let s of sides)rod([x+s*5.33,3,z],[x+s*.918,39.4,z],1.03,paint,.54,8);
 box(x,30,z,4.43,.86,1.41,concrete);box(x,39.13,z,3.18,.71,1.31,concrete);
 for(let s of sides)for(let i=1;i<=12;i++)rod([x+1.77,38-i*.74,z],[x+4.98,5.31,z+s*i*2.65],.077,paint,.089,6,false);
 ell(x,39.92,z,.30,.38,.30,ruby,8,5)}
});
const cargoColors=['b34327','9c3632','d47933','075569','387e86','4d6983','9eacbd'];
function container(x,y,z,w=2.67,d=6.1){let c=matl(pick(cargoColors),.49,.48,7);box(x,y+1.25,z,w,2.49,d,c);
 for(let s of sides){box(x+w*.5*s,y+1.25,z-d/2,.105,2.51,.136,steel);box(x,y+2.485,z+d/2*s,w,.065,.093,steel)}
 if(rng()>.4)sideDecal('port',x<0?1:-1,x<0?x+w*.51:-x+w*.51,y+1.31,z,4.19,1.08)}
const ship=create(()=>{
 loft([[-44,-3,.42,.53],[-42,-2.4,5.1,3.62],[-35,-1.711,8.37,4.458],[15,-1.97,8.42,4.8],[36,-1.46,7.21,4.66],[46,1.33,.13,2.67]],navy,.52,16,2);
 box(0,-4.561,-.53,16.94,1.86,70,wine);
 for(let j=-3;j<6;j++)for(let k=0;k<2+(j%2===0);k++)container(5.242,2.758+k*2.5,j*6.19-3.108,4.02);
 box(0,7.012,-31,12.68,10.21,9.54,paint);box(0,12.2,-31,15.44,2.41,8.019,white);box(0,12.54,-31,15.59,.727,8.204,glass);
 box(0,15.3,-34,5.8,4.29,4.1,safety);rod([0,12,-29],[0,21,-29],.21,steel,.115,8);sideDecal('port',1,8.57,.712,-19,13.95,3.19)
});
function crane(x,z){
 for(let s of sides){rod([x,0,z+s*5],[x,13,z+s*2],.548,safety,.429,6);rod([x,12,z+s*2],[x,23,z],.28,safety,.261,7);
 rod([x,23,z],[x-19,13.33,z+2*s],.062,dk,.062,5);rod([x,23,z],[x+7.87,13.33,z+2*s],.065,dk,.065,5)}
 box(x-6,13.51,z,29,.72,2,safety);box(x+5,14.09,z,6.42,2.77,4.1,safety);box(x-1,14.62,z,2.43,2.32,2,paint);
 for(let s of sides)rod([x-14,13.53,z+s],[x-14,7.42,z+s],.047,dk,.047,5);
 box(x-14,7.24,z,2.021,.505,3.62,gold)
}
const pier=create(()=>{
 box(25,-2.898,0,26,5.786,104,concrete);
 for(let i=0;i<15;i++){let z=-48.8+i*6.57;if(i%4!==1){for(let j=0;j<1+i%3;j++)container(18.1,2.5*j,z)}if(i%7===0)crane(30,z);
 if(i%3===0)for(let j=0;j<4;j++){let x=13.09+j*.56;rod([x,0,z+1],[x,.953,z+1],.259,j%2?safety:teal);for(let y of [.19,.719])ring(x,y,z+1,.269,.021,steel,1,10,5)}
 }
 for(let z of [-41,12]){let x=14.55;box(x,.689,z,1.524,.818,2.29,safety,.07);box(x,2.435,z,1.5,.132,1.762,gold);box(x,1.344,z-.23,.741,.725,.37,dk);
 for(let s of sides){for(let j of sides){rod([x+s*.59,.436,z+j*.755],[x+s*.841,.436,z+j*.755],.39,rubber);rod([x+s*.624,1.011,z+j*.677],[x+s*.624,2.456,z+j*.677],.058,dk)}
 box(x+s*.53,1.518,z+1.388,.135,3.01,.155,steel);box(x+s*.53,.21,z+2.207,.163,.09,1.72,dk)}}
});
function scenery(){
 item(pavement,I,3);item(ocean,I,1);item(mountains,I,1);
 for(let i=-2;i<=2;i++){let z=i*64-mod(travel+32,64)+32;item(barrier,T(0,0,z),abs(z)<50?0:1);if(night)item(cyberRail,T(0,0,z),1);else item(stencil,M(T(0,0,z+18),RY(cos(lastAngle)<0?PI:0)),3)}
 for(let i=-1;i<=1;i++){let p=i*360-mod(travel+180,360)+180;item(night?neonHigh:bayHigh,T(0,0,p),1)}
 if(night){for(let i=-3;i<=3;i++)item(halo,T(0,0,40*i+20-mod(travel,40)),1)}
 else{item(bridge,T(0,0,15-mod(travel,66)),1);for(let i=-1;i<=1;i++)item(ship,T(-58,0,188*i+19-mod(travel+94,188)+94),1);
 for(let j of [-1,0,1])item(pier,T(0,0,j*104+52-mod(travel+52,104)),1);
 for(let j of [-1,0,1]){let z=136*j+41-mod(travel,136);item(gate,T(0,0,z),abs(z)<24?0:1)}}
}

