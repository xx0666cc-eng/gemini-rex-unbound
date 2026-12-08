function planes(mat){let ps=[];for(let j=0;j<3;j++)for(let s of sides){let a=mat[3]+s*mat[j],b=mat[7]+s*mat[4+j],c=mat[11]+s*mat[8+j],d=mat[15]+s*mat[12+j],l=1/hypot(a,b,c);ps.push([a*l,b*l,c*l,d*l])}return ps}
function clipped(q,ps){let m=q.m,[x,y,z]=pt(m,q.g.center),r=q.g.rad*sqrt(max(dot(m,m),m[4]*m[4]+m[5]*m[5]+m[6]*m[6],m[8]*m[8]+m[9]*m[9]+m[10]*m[10]));for(let p of ps)if(p[0]*x+p[1]*y+p[2]*z+p[3]<-r)return true;return false}
function drawList(shadowPass,mirror){
 let frustum=planes(shadowPass?sv:mirror?mm(vp,S(1,-1,1)):vp);
 let last=null;
 for(let q of pass){
 if(shadowPass&&(q.flags&1)||mirror&&(q.flags&2)||clipped(q,frustum))continue;
 if(last!==q.g){gl.bindVertexArray(q.g.vao);last=q.g}
 um('m',q.m);gl.drawElements(gl.TRIANGLES,q.g.count,gl.UNSIGNED_INT,0);
 }}
function scene(t,mirror){
 out(t);gl.clear(gl.DEPTH_BUFFER_BIT);if(mirror){let h=clamp(.607-forward[1]/max(.02,sqrt(1-forward[1]*forward[1]))/(2*eyeF)-offY,.015,1);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,t.w,ceil(h*t.h))}gl.disable(gl.DEPTH_TEST);bind(skyPass);let flip=mirror?-1:1;
 tex(skies[+night],0,'skyTex');uf('rightV',...right);uf('upV',...up);uf('dir',...forward);uf('lens',eyeF*A,eyeF);uf('off',2*offX,2*offY);uf('flip',flip);full();
 let matvp=mirror?mm(vp,S(1,-1,1)):vp;
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.frontFace(mirror?gl.CW:gl.CCW);bind(mainProg);um('vp',matvp);um('shadowVP',sv);
 uf('resolution',t.w,t.h);uf('eye',cam[0],cam[1]*flip,cam[2]);uf('night',+night);uf('time',now);uf('phase',phase);uf('flip',flip);uf('sunDir',...sunV);uf('dist',travel);uf('player',lane,.83,0);uf('police',...add(actors[3],[0,1.5,.5]));uf('overrideCol',0,0,0,0);
 tex(skies[+night],0,'skyTex');tex(shadow.tex,1,'shadowMap');tex(asphaltTex,2,'asphalt');tex(atlas,3,'atlas');tex(mirror?skies[0]:reflect.tex,4,'planar');tex(skinTex,5,'scales');
 drawList(false,mirror);
 if(typeof drawEffects==='function')drawEffects(matvp,mirror);if(mirror)gl.disable(gl.SCISSOR_TEST);gl.disable(gl.CULL_FACE);gl.frontFace(gl.CCW);
}
function render(){
 pass.length=0;setupCam();vehicles();scenery();if(typeof addEffects==='function')addEffects();
 gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);
 gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.frontFace(gl.CCW);out(shadow);gl.clear(gl.DEPTH_BUFFER_BIT);bind(shProg);um('vp',sv);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2.);drawList(true,false);gl.disable(gl.POLYGON_OFFSET_FILL);gl.disable(gl.CULL_FACE);
 scene(reflect,true);gl.bindFramebuffer(FBO,null);gl.bindTexture(TEX,reflect.tex);gl.generateMipmap(TEX);
 scene(back,false);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,back.fb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,resolve.fb);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);
 gl.disable(gl.DEPTH_TEST);bind(blurP);out(bloom1);tex(resolve.tex,0,'src');uf('dx',1.74/W,0);uf('cutoff',hdr===gl.RGBA8?.74:1.03);full();out(bloom2);tex(bloom1.tex,0,'src');uf('dx',0,1.48/bloom1.h);uf('cutoff',0);full();
 out(null);bind(postP);tex(resolve.tex,0,'src');tex(bloom2.tex,1,'bloom');uf('invSize',1/W,1/H);uf('night',+night);uf('flash',flash);uf('dash',boost*.81+(ult>0?.74:0));uf('cut',cut);uf('time',now);full();
}

