// 在 node 裡依序載入規則和模擬的檔案（不碰 DOM）
const fs=require('node:fs'),path=require('node:path');
const ROOT=path.join(__dirname,'..','..');
const NODE_FILES=['src/core/const.js','src/rules/catalog.js','src/rules/stages.js','src/rules/shapes.js','src/rules/endgame.js','src/rules/goals.js','src/rules/badges.js','src/rules/spacing.js','src/save.js',
  'src/sim/marbles.js','src/sim/goals.js','src/sim/bubbles.js','src/sim/pets.js','src/sim/boss.js','src/sim/blueprint.js','src/sim/run.js'];
// 全部接成一個函式來跑，比 vm 隔離環境快約 3 倍，結果一樣（開頭寫 var 的會留到下一次 ev）
function load(files=NODE_FILES,store={}){
  const src=files.map(f=>path.join(ROOT,f)).filter(p=>fs.existsSync(p)).map(p=>fs.readFileSync(p,'utf8')).join('\n;');
  const ls={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}};
  return {store,ev:new Function('localStorage',src+'\n;return s=>eval(s.replace(/^\\s*var /,""));')(ls)};
}
module.exports={NODE_FILES,load};
