const path=require('path'),fs=require('fs'),cp=require('child_process');
process.chdir(__dirname);
let {meta,count,events,trace}=JSON.parse(fs.readFileSync('game-capture/Unbound.json','utf8'));
let sweep=trace.filter(q=>q[1]===3&&q[0]>2112);
console.log('frames',count,'stats',meta);
console.log('Stable orbit degrees',(sweep.at(-1)[11]-sweep[0][11])*180/Math.PI);
console.log('world/cam samples',Array.from(new Set(trace.map(q=>[q[2],q[1]].join('-')))));
console.log(events.map(([f,k,m,w,v,ch])=>[+(f/60).toFixed(2),k,m,w?'neon':'bay',v,ch].join(' ')).join('\n'));
if(!process.argv[2])process.exit(0);
let file=path.resolve(process.argv[2]);let get=(fm,args)=>cp.execFileSync(fm,args,{maxBuffer:24000000,encoding:'utf8'});
let report=JSON.parse(get('ffprobe',['-v','error','-show_streams','-show_chapters','-show_format','-of','json',file]));
console.log(report.streams.map(s=>[s.codec_name,s.profile,s.duration,s.width,s.height,s.r_frame_rate,s.nb_frames,s.sample_rate,s.channels]));console.log(report.chapters.map(c=>[c.start_time,c.tags.title]));
let pts=get('ffprobe',['-v','error','-select_streams','v:0','-show_entries','packet=pts,duration','-of','csv=p=0',file]).trim().split(/\r?\n/).map(line=>line.split(',').map(Number));
if(pts.length!==3600||pts.some(([p,d],i)=>p!==i*1000||d!==1000)||report.chapters.length!==9)throw Error('Unexpected frame timing');
if(!report.streams.slice(0,2).every(s=>Number(s.duration)===60))throw Error('duration');console.log('PTS and duration verified');
let times=[.85,3.05,4.88,6.13,8.85,10.58,14.6,16.78,20.15,24.6,25.9,29.18,32.6,33.47,35.7,37.86,39.19,41.24,43.91,45.73,48.32,50.52,54.02,56.18];
let sel=times.map(t=>'eq(n,'+Math.round(t*60)+')').join('+');
get('ffmpeg',['-nostdin','-v','error','-i',file,'-vf',"select='"+sel+"',scale=422:-2:flags=lanczos,tile=4x6:padding=4:margin=4:color=0x101621",'-frames:v','1','-q:v','2','-n','game-capture/verification.jpg']);

