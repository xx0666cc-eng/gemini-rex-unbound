// Packed canvas textures: albedo masks, height derivatives and wetness.
function roadTex(){let n=1024,c=can(n),g=c.getContext('2d'),im=g.createImageData(n,n),p=im.data,h=new Float32Array(n*n),wet=new Float32Array(n*n),q=new Float32Array(n*n);
 for(let scale=256;scale>=1;scale/=2){let m=n/scale;let a=Float32Array.from({length:m*m},()=>rng()-.5);for(let y=0,i=0;y<n;y++){let j=floor(y/scale),f=smooth(y/scale-j),u=j*m,v=((j+1)%m)*m;for(let x=0;x<n;x++,i++){let k=floor(x/scale),l=(k+1)%m,r=smooth(x/scale-k),s=mix(mix(a[u+k],a[u+l],r),mix(a[v+k],a[v+l],r),f);wet[i]+=s*pow(scale/256,.57)*.78;q[i]+=s*(scale<=4?.49:.10);h[i]+=s*pow(scale,.34)}}}
 for(let i=0;i<h.length;i++){let j=i*4;p[j]=127+87*(h[(i+1)%h.length]-h[i]);p[j+1]=127+87*(h[(i+n)%h.length]-h[i]);p[j+2]=127+wet[i]*254;p[j+3]=125+q[i]*256}g.putImageData(im,0,0);return canvasTex(c)}
function scaleTex(){let c=can(512),g=c.getContext('2d'),im=g.createImageData(512,512),p=im.data,n=32,a=Array.from({length:n*n},()=>[rr(.12,.88),rr(.16,.84),rr(.65,1)]),H=new Float32Array(512*512);
 for(let i=0;i<512**2;i++){let x=(i%512)/16,y=(i>>9)/16,s=4,t=4,b=0;for(let j=floor(y)-1;j<=y+1;j++)for(let k=floor(x)-1;k<=x+1;k++){let [cx,cy,z]=a[mod(j,n)*n+mod(k,n)],d=(k+cx-x)**2+(j+cy-y)**2;if(d<s){t=s;s=d;b=z}else if(d<t)t=d}let w=smooth(sqrt(t)-sqrt(s),0,.22);H[i]=(.75*w+.25)*b-.35*s+rng()*.04;p[i*4+2]=255*H[i];p[i*4+3]=rng()*255}
 for(let i=0;i<H.length;i++){p[i*4]=127+420*(H[(i+1)%H.length]-H[i]);p[i*4+1]=127+420*(H[(i+512)%H.length]-H[i])}g.putImageData(im,0,0);return canvasTex(c)}
const frames={};
function atlasTex(){let t=can(2048),g=t.getContext('2d');
 function tile(name,x,y,w,h,draw){g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();frames[name]=[x/2048,y/2048,w/2048,h/2048];draw(w,h);g.restore()}
 function path(pts,fill,stroke,width=1){g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}}
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function txt(s,x,y,f,c='white',align='left',w=2000){g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';g.font='1000 '+f+'px "Microsoft YaHei","Arial Black",sans-serif';g.fillText(s,x,y,w)}
 const ink='#0b061c',acid='#e7ff08',ice='#09faff',purp='#aa40ff';
 tile('wing',4,4,1016,720,()=>{
 g.lineJoin='round';let points=[42,643,113,402,185,478,229,225,277,340,403,125,377,266,681,46,651,138,967,21,796,208,897,160,727,339,822,303,538,490,692,461,492,580,587,574,253,662,164,635];
 for(let [dx,dy,k,color] of [[9,38,.985,purp],[6,21,.97,ice],[0,0,1,acid]]){g.save();g.translate(dx,dy);g.scale(k,.95);path(points,color,ink,17);g.restore()}
 path([75,619,173,473,177,555,287,372,256,487,558,231,512,343,876,96,650,343,710,303,449,494,519,489,297,580,333,544,195,627],ink);
 path([108,620,240,536,195,603,386,421,352,501,665,289,500,439,580,391,345,547,414,518,218,612],ice);
 path([155,636,301,548,270,607,503,502,365,581,396,574,219,633],purp);
 path([338,363,410,234,382,311,545,186,505,245], '#fffec6');path([602,196,870,79,721,159], '#ffffe0');
 path([840,324,950,245,906,324,860,351],acid,ink,10);path([666,502,795,420,764,481],ice,ink,10);
 for(let i=0;i<100;i++){let x=rr(280,830),y=rr(126,284)-(x-300)*.17;g.fillStyle=ink;g.beginPath();g.arc(x,y,rr(1,5),0,TAU);g.fill()}
 });
 tile('bolt',1030,5,1010,435,()=>{g.lineJoin='round';
 path([24,202,241,118,180,175,509,36,439,139,963,74,613,205,679,205,351,290,400,312,146,307,185,258],purp,ink,20);
 path([26,201,351,105,284,176,585,86,526,147,918,87,560,190,645,173,410,263,460,244,240,298,166,248],ice,ink,15);
 path([37,206,259,174,197,210,560,142,483,188,824,124,437,238,474,215,211,259],acid,ink,12);
 path([16,216,213,200,181,230,384,191,280,227,124,244],'white');path([430,327,713,246,625,311,739,306,459,382,518,337],acid,ink,13);
 path([731,237,899,188,809,251],ice,ink,11)});
 tile('sign',8,736,1472,413,(w,h)=>{rect(0,0,w,h,'#e2f7ef');rect(9,9,w-18,h-18,'#006e69');g.strokeStyle='#c7eddf';g.lineWidth=5;g.strokeRect(17,18,w-34,h-35);
 rect(65,55,320,143,'#e5f9eb');rect(72,62,306,129,'#226447');rect(72,62,306,40,'#b81d26');txt('国家高速',225,83,31,'white','center');txt('G2077',223,145,83,'white','center');
 txt('跨 海 高 速',890,114,126,'white','center',800);txt('BAY CROSSING   EXPRESSWAY',882,210,36,'#c7ede5','center');
 rect(53,250,1368,3,'#a3f7e1');txt('严 禁 人 力 三 轮 驶 入',728,320,83,'#fff194','center');
 path([1302,198,1302,107,1258,146,1258,108,1321,44,1384,108,1384,146,1340,107,1340,198],'white')});
 tile('road',8,1160,1410,317,()=>{txt('限速 60  ·  严禁三轮',705,160,178,'#fff3c2','center',1370);g.globalCompositeOperation='destination-out';for(let i=0;i<6500;i++)rect(rng()*1410,rng()*317,rr(1,7),rr(1,5),'#0009')});
 tile('police',8,1490,870,210,()=>{txt('交 警   POLICE',432,110,122,'white','center',847)});
 tile('badge',8,1710,850,205,()=>{rect(0,0,850,205,'#101521');txt('✦  GEMINI',425,100,148,'#e9ff34','center',765)});
 tile('rack',1490,740,546,540,()=>{rect(0,0,546,540,'#0b131a');for(let i=0;i<8;i++){let y=8+66*i;rect(7,y,535,58,'#304050');rect(18,y+5,510,48,'#0b111c');for(let k=0;k<19;k++)rect(30+k*14,y+9,6,40,'#4d6177');txt('H100',346,y+31,37,'#a0ff35');rect(485,y+21,24,14,i%3?'#01ffc6':'#ff6701')}});
 tile('limit',1050,448,278,278,()=>{g.fillStyle='white';g.beginPath();g.arc(139,139,135,0,TAU);g.fill();g.strokeStyle='#eb281e';g.lineWidth=23;g.stroke();txt('60',139,150,139,'#101721','center')});
 tile('port',1340,452,690,260,()=>{txt('◈   HARBOR',345,106,118,'white','center',670);txt('P A C I F I C    /    0 7',345,210,42,'#ddfaf3','center')});
 tile('gtr',13,1925,431,117,()=>{rect(0,0,480,164,'#181e27');txt('GT',153,62,119,'white','center');txt('R',300,62,123,'#ff3c50','center')});
 tile('unit',1450,1290,575,208,()=>{rect(0,0,575,208,'#022356');txt('海 A · 2077',288,108,99,'white','center',526)});
 tile('district',890,1510,1140,260,()=>{rect(0,0,1140,260,'#15112a');txt('N I G H T   //   湾 岸',567,132,138,'#60faff','center',1127)});
 tile('brand',885,1790,1140,242,()=>{txt('REX  //  01',566,132,207,'#fff','center')});return canvasTex(t,false)}
let asphaltTex=roadTex(),skinTex=scaleTex(),atlas=atlasTex();

