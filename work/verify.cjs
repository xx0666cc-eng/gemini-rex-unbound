const {chromium}=require(process.env.LOCALAPPDATA+'/npm-cache/_npx/31e32ef8478fbf80/node_modules/playwright');
const {pathToFileURL}=require('url'),path=require('path');process.chdir(__dirname);
(async()=>{let b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling']});try{
let p=await b.newPage({viewport:{width:+process.env.W||1440,height:+process.env.H||810},acceptDownloads:true});p.on('pageerror',e=>console.log('ERROR',e.stack));let count=0;p.on('console',m=>{if(count++<10)console.log(m.type(),m.text().slice(0,500))});p.on('request',r=>{if(!r.url().startsWith('file:'))console.log('WEB?',r.url().slice(0,100))});
await p.goto(pathToFileURL(path.resolve('../outputs/GEMINI-REX-UNBOUND.html')).href,{waitUntil:'load',timeout:60000});console.log(await p.evaluate(()=>[document.querySelector('#err').textContent,gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),gl.getError(),typeof triangles==='number'?triangles:null,hdr,msaa]));
let snap=async n=>{await p.screenshot({path:'output/playwright/'+n+'.jpg',quality:95,timeout:60000});console.log('saved',n)};
if(process.argv[2])await (new (async()=>{}).constructor('p','snap',require('fs').readFileSync(process.argv[2],'utf8')))(p,snap);
}finally{await b.close()}})().catch(e=>{console.log(e);process.exitCode=1});
