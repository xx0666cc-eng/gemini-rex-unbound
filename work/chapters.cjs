// MP4 chapter markers are on the exact key-down frames used in take.cjs.
const fs=require("fs");process.chdir(__dirname);
const F=60,markers=[[0,"暴雨港湾 · 四车追击"],[16,"追尾跟拍 · 压弯漂移"],[28,"侧向追焦 · 翘头与咆哮"],[40,"五色残影 · 斯安威斯坦"],[52,"2077 · 霓虹夜城"],[60,"氮气加速 · 穿越光环"],[68,"侧拍 · 双目激光"],[76,"360° 环绕 · 霓虹高架"],[116,"全员同框 · 终极冲刺"],[132,"END"]];
let t=b=>Math.round(b*F*60/132);
let data=';FFMETADATA1\ntitle=GEMINI REX: UNBOUND · 实机演示\ncomment=暴雨港湾与 2077 霓虹夜城 · 原生 WebGL2 游戏画面与 WebAudio 音轨\n';
markers.slice(0,-1).forEach(([b,name],i)=>data+='\n[CHAPTER]\nTIMEBASE=1/60\nSTART='+t(b)+'\nEND='+t(markers[i+1][0])+'\ntitle='+name+'\n');
fs.writeFileSync('game-capture/chapters.ffmeta',data,{flag:'wx'});
console.log(data);
