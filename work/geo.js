// Geometry is baked in local space. Each independently articulated part owns a VAO.
const colors=new Map();function rgb(c){if(Array.isArray(c))return c;if(colors.has(c))return colors.get(c);let v=parseInt(c.replace('#',''),16),a=[v>>16,(v>>8)&255,v&255].map(x=>x/255);colors.set(c,a);return a}
const matl=(c,r=.43,m=.08,k=0,e=0)=>[rgb(c),r,m,k,e],chrome=matl('c6d5da',.17,.89),steel=matl('768796',.28,.79),dk=matl('19252f',.34,.68),rubber=matl('13171d',.61,.06,8),black=matl('0b1018',.33,.21),cf=matl('262d3b',.33,.55,2),gold=matl('ffb922',.2,.78,0,.19),red=matl('ed1425',.2,.45,10),wine=matl('8a0c20',.26,.42,10),white=matl('e3f0f4',.22,.2,10),glass=matl('0b2435',.11,.45,10),jade=matl('36e38a',.28,.47,10),ivory=matl('fff2c9',.31,.04),skin=matl('6d9d47',.31,.04,1),skinD=matl('39663c',.33,.03,1),skinL=matl('a5bb5a',.36,.02,1),skinB=matl('c5b77a',.47,.03,1);
const lit=(c,l=3)=>matl(c,.29,.1,0,l),cyan=lit('35ebff',3.3),led=lit('ccf6ff',5),amber=lit('ff881d',3.8),ruby=lit('ff1527',3),mint=lit('adff1a',1.8),paint=matl('ecf3f5',.48,.05),paper=matl('ffffff',.5,.01,20,.12),comic=matl('ffffff',.4,0,21),roadMat=matl('141922',.36,.11,3);
let data,idx,B=I,triangles=0;
function create(fn){data=[];idx=[];B=I;fn();
 // Align winding to the authored normals before uploading. Thin decals and ink sheets stay two-sided.
 let end=idx.length;for(let j=0;j<end;j+=3){let a=idx[j]*18,b=idx[j+1]*18,c=idx[j+2]*18;
 let x=data[b]-data[a],y=data[b+1]-data[a+1],z=data[b+2]-data[a+2],u=data[c]-data[a],v=data[c+1]-data[a+1],w=data[c+2]-data[a+2];
 if((y*w-z*v)*data[a+3]+(z*u-x*w)*data[a+4]+(x*v-y*u)*data[a+5]<0){let i=idx[j+1];idx[j+1]=idx[j+2];idx[j+2]=i}
 if(data[a+11]>=20)idx.push(idx[j],idx[j+2],idx[j+1])
 }
 let vao=gl.createVertexArray();gl.bindVertexArray(vao);let v=gl.createBuffer();gl.bindBuffer(BUF,v);gl.bufferData(BUF,new Float32Array(data),gl.STATIC_DRAW);let i=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(idx),gl.STATIC_DRAW);
 let j=0;[3,3,3,4,2,3].forEach((size,k)=>{gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,size,gl.FLOAT,false,72,j*4);j+=size});let count=idx.length;triangles+=count/3;gl.bindVertexArray(null);let lo=[1e8,1e8,1e8],hi=[-1e8,-1e8,-1e8];for(let j=0;j<data.length;j+=18)for(let k=0;k<3;k++){lo[k]=min(lo[k],data[j+k]);hi[k]=max(hi[k],data[j+k])}let center=mul(add(lo,hi),.5),rad=hypot(...sub(hi,center));data=idx=null;return {vao,count,center,rad}}
function group(m,f){let bak=B;B=mm(B,m);f();B=bak}
function vert(p,n,c,uv=[0,0]){if(typeof c==='string')c=matl(c);let i=data.length/18,q=pt(B,p),a=norm(vec(B,n));data.push(...q,...a,...c[0],c[1],c[2],c[3],c[4],...uv,...p);return i}
function strip(i,d=1){idx.push(i,i+1,i+d+1,i,i+d+1,i+d)}
function patch(a,b,c,d,m,uv=[0,0,1,1],n){n=n||norm(cross(sub(b,a),sub(d,a)));let [x,y,w,h]=uv,i=vert(a,n,m,[x,y]);vert(b,n,m,[x+w,y]);vert(c,n,m,[x+w,y+h]);vert(d,n,m,[x,y+h]);idx.push(i,i+1,i+2,i,i+2,i+3)}
function box(x,y,z,w,h,d,c,b=0){
 let q=[x,y,z],s=[w*.5,h*.5,d*.5];b=min(b,...s);for(let k=0;k<3;k++)for(let sign of sides){let e=(k+1)%3,f=(k+2)%3;
 let ac=b?[0,b,2*s[e]-b,2*s[e]]:[0,2*s[e]],bc=b?[0,b,2*s[f]-b,2*s[f]]:[0,2*s[f]];
 for(let j=0;j<bc.length;j++)for(let i=0;i<ac.length;i++){let p=[0,0,0],n=[0,0,0];p[k]=sign*s[k];p[e]=ac[i]-s[e];p[f]=bc[j]-s[f];n[k]=sign;
 if(b){let nn=norm(p.map((a,j)=>a-clamp(a,b-s[j],s[j]-b)));p=p.map((a,j)=>clamp(a,b-s[j],s[j]-b)+nn[j]*b);n=nn}
 let u=k==0?p[2]:p[0],v=k==1?p[2]:p[1];let id=vert(add(q,p),n,c,[u/(c[3]==5?1.7:1),v/(c[3]==5?2.6:1)]);if(i&&j)strip(id-ac.length-1,ac.length);
 }}}
function surface(n,m,fn,c){let k=data.length/18;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){let u=i/n,v=j/m,[p,l,t,mt]=fn(u,v);let id=vert(p,l,mt||c,t||[u,v]);if(j&&i)strip(id-n-2,n+1)}}
function ell(x,y,z,a,b,d,c,n=20,m=12){surface(n,m,(u,v)=>{let k=u*TAU,f=(v-.5)*PI,q=[cos(k)*cos(f),sin(f),sin(k)*cos(f)];return [[x+a*q[0],y+b*q[1],z+d*q[2]],[q[0]/a,q[1]/b,q[2]/d],[u*max(a,d)*3.7,v*b*2.0]]},c)}
function rod(a,b,r,c,t=r,n=12,caps=true){let z=norm(sub(b,a)),x=norm(cross(abs(z[1])>.98?Z:Y,z)),y=cross(z,x),s=(r-t)/(hypot(...sub(b,a))||1);
 let st=data.length/18;for(let i=0;i<=n;i++){let k=i*TAU/n,q=add(mul(x,cos(k)),mul(y,sin(k))),l=add(q,mul(z,s));let j=vert(add(a,mul(q,r)),l,c,[i/n,0]);vert(add(b,mul(q,t)),l,c,[i/n,1]);if(i)idx.push(j-2,j-1,j,j,j-1,j+1)}
 if(caps)for(let k of [0,1]){let rad=k?t:r;if(rad<.0001)continue;let p=k?b:a,l=mul(z,2*k-1),j=vert(p,l,c,[.5,.5]);for(let i=0;i<n;i++){let a=i*TAU/n;vert(add(p,add(mul(x,cos(a)*rad),mul(y,sin(a)*rad))),l,c,[.5+.5*cos(a),.5+.5*sin(a)]);idx.push(j,j+1+i,j+1+(i+1)%n)}}}
function ring(x,y,z,r,s,c,axis=0,n=40,m=8,thick=1){let tr=(a,b,d)=>axis===0?[d,a,b]:axis===1?[a,d,b]:[a,b,d];surface(n,m,(u,v)=>{let a=TAU*u,b=TAU*v,rad=r+s*cos(b);return [add([x,y,z],tr(cos(a)*rad,sin(a)*rad,thick*s*sin(b))),tr(cos(a)*cos(b),sin(a)*cos(b),sin(b)/thick)]},c)}
function pipe(points,r,c,n=9){for(let i=1;i<points.length;i++){rod(points[i-1],points[i],r,c,r,n,false);if(i<points.length-1)ell(...points[i],r,r,r,c,n,6)}}
function spline(a,t){let j=min(a.length-2,floor(t*(a.length-1))),f=t*(a.length-1)-j,p=a[max(0,j-1)],q=a[j],r=a[j+1],s=a[min(a.length-1,j+2)];return q.map((v,i)=>.5*(2*v+(-p[i]+r[i])*f+(2*p[i]-5*v+4*r[i]-s[i])*f*f+(-p[i]+3*v-3*r[i]+s[i])*f*f*f))}
function loft(rows,c,shape=1,n=28,subd=3,colorFn=null){let f=(u,v)=>{let [z,y,w,h,x=0]=spline(rows,clamp(v)),a=u*TAU;let e=a=>Math.sign(a)*pow(abs(a),shape);return [x+max(.001,w)*e(cos(a)),y+max(.001,h)*e(sin(a)),z]};let dir=Math.sign(rows.at(-1)[0]-rows[0][0]);
 surface(n,(rows.length-1)*subd,(u,v)=>{let p=f(u,v),l=mul(norm(cross(sub(f(u+.0008,v),f(u-.0008,v)),sub(f(u,v+.0008),f(u,v-.0008)))),dir);return [p,l,[u*2.7,v*abs(rows.at(-1)[0]-rows[0][0])*.81],colorFn?colorFn(p,u,v):c]},c)}
function star(x,y,z,s,c,points=4){for(let i=0;i<points*2;i++){let p=t=>[x+sin(t*PI/points)*s*(t%2?.34:.86),y+cos(t*PI/points)*s*(t%2?.35:1.18),z];let j=vert([x,y,z+.025],Z,c);vert(p(i),Z,c);vert(p(i+1),Z,c);idx.push(j,j+1,j+2)}}
function decal(name,x,y,z,w,h,c=paper){let a=frames[name];patch([x-w/2,y+h/2,z],[x+w/2,y+h/2,z],[x+w/2,y-h/2,z],[x-w/2,y-h/2,z],c,a,Z)}
function sideDecal(name,sign,x,y,z,w,h,c=paper){group(M(T(sign*x,y,z),RY(sign*PI/2)),()=>decal(name,0,0,0,w,h,c))}
function item(g,m=I,flags=0,overlay=null){pass.push({g,m,flags,overlay})}
function dynRod(g,base,a,b,r=1){item(g,mm(base,along(a,b,r)))}

