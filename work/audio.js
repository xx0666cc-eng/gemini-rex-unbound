// Look-ahead sequencer. All oscillators and buffers are created locally.
let audio=null,sound=false,master,bus,sirenOsc,sirenAmp,airAmp,engineAmp,engineOsc,wind,subBass,nextBeat=0,noteIndex=0,audioDest,audioTimer;
function audioInit(){
 if(audio)return;
 audio=new (window.AudioContext||window.webkitAudioContext)();
 let a=audio;master=a.createGain();master.gain.value=0;bus=a.createDynamicsCompressor();bus.threshold.value=-13;bus.knee.value=18;bus.ratio.value=6;bus.attack.value=.004;bus.release.value=.17;bus.connect(master);master.connect(a.destination);
 audioDest=a.createMediaStreamDestination();master.connect(audioDest);
 wind=a.createBuffer(1,a.sampleRate*2,a.sampleRate);let d=wind.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 let band=a.createBiquadFilter();band.type='bandpass';band.Q.value=.47;band.frequency.value=930;airAmp=a.createGain();airAmp.gain.value=.012;let rush=a.createBufferSource();rush.buffer=wind;rush.loop=true;rush.connect(band);band.connect(airAmp);airAmp.connect(bus);rush.start();
 function voice(f,type,vol){let o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=f;g.gain.value=vol;o.connect(g);g.connect(bus);o.start();return [o,g]}
 ;[sirenOsc,sirenAmp]=voice(646,'triangle',.036);[engineOsc,engineAmp]=voice(66,'triangle',.018);
 nextBeat=a.currentTime+.02;audioTimer=setInterval(tickAudio,31)
}
function tone(t,d,f,vol,type='sine',end=f,det=0){
 let a=audio,o=a.createOscillator(),g=a.createGain();o.type=type;o.detune.value=det;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(max(1,end),t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+min(.009,d*.19));g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(g);g.connect(bus);o.start(t);o.stop(t+d+.012)
}
function noiseHit(t,d,f,q,v,end=f,type='bandpass'){let a=audio,o=a.createBufferSource(),g=a.createGain(),b=a.createBiquadFilter();o.buffer=wind;o.loop=true;b.type=type;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(end,t+d);b.Q.value=q;
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.007);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(b);b.connect(g);g.connect(bus);o.start(t,.11);o.stop(t+d+.03)}
function tickAudio(){
 if(!audio||!sound||paused||help||audio.state!=='running')return;
 let t0=audio.currentTime;if(nextBeat<t0-.12)nextBeat=t0+.013;
 let pulse=60/132/4;
 while(nextBeat<t0+.127){let t=nextBeat,k=noteIndex%16,bar=floor(noteIndex/16)%8,root=[41.2,41.2,36.71,38.89,41.2,46.25,36.71,38.89][bar];
 if([0,6,10,12].includes(k)||bar%2&&k===15){tone(t,.265,169,.68,'sine',33);tone(t,.089,90,.264,'triangle',38);noiseHit(t,.045,2100,1,.063)}
 if(k===4||k===12){noiseHit(t,.21,1680,.62,.226,920);noiseHit(t+.014,.127,5200,.57,.106);tone(t,.106,194,.10,'sine',102)}
 if(k%2===0||k===13||bar%2&&k===15)noiseHit(t,k===14?.14:.053,8100,.54,k%4?.059:.032,5300,'highpass');
 if([0,3,6,10,12,15].includes(k)){let f=root*(k===10?1.5:k===15?1.89:1);tone(t,pulse*(k===6?4.72:3.72),f,.478,'sine',f*.988);tone(t,.32,f*2,.147,'triangle',f*1.97);tone(t,.22,f,.052,'sawtooth',f*.96)}
 let tune=[0,null,12,7,null,3,10,null,0,null,7,null,3,0,null,10][k];if(tune!==null&&(bar!==3||k<12)){let f=root*12*pow(2,(tune+(bar===6?-5:0))/12);tone(t,.164,f,.049,'square',f*.996);tone(t,.122,f*1.492,.038,'square',f*1.481);tone(t+pulse*3,.163,f,.019,'triangle',f*.983);tone(t+.013,.051,f*3.024,.031,'sine',f*2.76)}
 noteIndex++;nextBeat+=pulse}
 sirenOsc.frequency.setTargetAtTime(677+258*sin(t0*4.7)+42*sin(t0*14),t0,.026);sirenAmp.gain.setTargetAtTime(.032+.013*sin(t0*2.9),t0,.04);
 airAmp.gain.setTargetAtTime(.022+.108*abs(lean)+boost*.091+(night?0:.019),t0,.051);engineOsc.frequency.setTargetAtTime(45+.55*(vK%70)+sin(crank)*2.61,t0,.05);engineAmp.gain.setTargetAtTime(.059+.052*boost,t0,.05)
}
function soundGain(){if(!audio)return;master.gain.setTargetAtTime(sound&&!(help||paused)?.582:0,audio.currentTime,.028)}
function audioToggle(){try{audioInit();audio.resume();sound=!sound;soundGain();if(sound){nextBeat=audio.currentTime+.025;tickAudio()}notify(sound?'PHONK   /   132 BPM':'声音已关闭')}catch{notify('此浏览器无法启动 WebAudio')}}
function sfx(n){if(!audio||!sound)return;let t=audio.currentTime+.009;
 if(n==='horn'){for(let j of [0,.193])for(let f of [344,438,518])tone(t+j,j?.51:.19,f,.108,'sawtooth',f*.91)}
 if(n==='roar'){for(let i=0;i<13;i++){let q=t+i*.065,h=1+sin(i*.534)*.421;tone(q,.397,h*67,.153,'sawtooth',27);tone(q,.31,h*108,.10,'triangle',33);noiseHit(q,.427,h*391,1.58,.286,113)}tone(t,.706,1950,.064,'sawtooth',85)}
 if(n==='q'){tone(t,1.236,830,.316,'triangle',31);noiseHit(t,1.362,12000,.65,.347,92);for(let i=0;i<5;i++)tone(t+i*.081,.35,278*pow(1.5,i),.122,'sine',139*pow(1.5,i))}
 if(n==='boost'||n==='swap'){noiseHit(t,.847,197,.745,.326,5700);tone(t,.641,76,.206,'sine',n==='boost'?482:1069)}
 if(n==='shot'){noiseHit(t,.069,3300,1,.228);noiseHit(t+.096,.1,1702,.579,.199)}
 if(n==='cam')tone(t,.107,825,.083,'sine',1250)
}
let rec=null,film=null,framesOut=null,videoChunks=[],recStart=0,recMime='',recStopping=false,photoHUD=false;
function download(blob,name){if(!blob){notify('导出未成功，请重试');return}let a=document.createElement('a');let url=URL.createObjectURL(blob);a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),20000)}
function stamp(){return new Date().toISOString().slice(0,19).replaceAll(/[^0-9]/g,'')}
function record(){
 if(recStopping)return;
 if(rec&&rec.state==='recording'){recStopping=true;rec.stop();return}
 if(!window.MediaRecorder||!cv.captureStream){notify('浏览器不支持录屏，请用 Edge 或 Chrome');return}
 try{audioInit();audio.resume();film=can(W,H);framesOut=film.getContext('2d',{alpha:false});let stream=film.captureStream(60);
 if(audioDest)for(let t of audioDest.stream.getAudioTracks())stream.addTrack(t.clone());
 recMime=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4'].find(x=>MediaRecorder.isTypeSupported(x))||'';
 rec=new MediaRecorder(stream,{...(recMime?{mimeType:recMime}:{}),videoBitsPerSecond:14500000});
 videoChunks=[];rec.ondataavailable=e=>{if(e.data.size)videoChunks.push(e.data)};
 rec.onstop=()=>{let mime=rec.mimeType||recMime;let blob=new Blob(videoChunks,{type:mime});stream.getTracks().forEach(t=>t.stop());if(blob.size){download(blob,'GEMINI-REX-'+stamp()+(mime.includes('mp4')?'.mp4':'.webm'));notify('录像已导出')}else notify('录像没有可用画面');videoChunks=[];film=framesOut=rec=null;recStopping=false};
 rec.onerror=()=>{notify('浏览器编码器出错');recStopping=false};recStart=performance.now();rec.start(800);notify('录制中   /   V 停止并导出')
 }catch(e){notify('录屏启动失败 · '+e.message);rec=null;film=null}}
function capture(){
 if(photo){photo=false;let pic=can(W,H),g=pic.getContext('2d');g.drawImage(cv,0,0);if(photoHUD)g.drawImage(ui,0,0,W,H);
 pic.toBlob(b=>download(b,'GEMINI-REX-'+stamp()+'.png'),'image/png');notify(photoHUD?'HUD 截图已保存':'无 HUD 大片已保存');sfx('shot')}
 if(rec&&rec.state==='recording'&&film){framesOut.drawImage(cv,0,0,film.width,film.height);if(!noui)framesOut.drawImage(ui,0,0,film.width,film.height)}
}

