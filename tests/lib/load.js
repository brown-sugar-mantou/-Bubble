// 在 node 裡依序載入規則和模擬的檔案（不碰 DOM），共用同一個全域環境
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.join(__dirname,'..','..');
const NODE_FILES=['src/core/const.js','src/rules/catalog.js','src/rules/stages.js','src/rules/endgame.js','src/save.js',
  'src/sim/marbles.js','src/sim/bubbles.js','src/sim/boss.js','src/sim/blueprint.js','src/sim/run.js'];
function load(files=NODE_FILES,store={}){
  const ctx=vm.createContext({console,localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}});
  for(const f of files){const p=path.join(ROOT,f);if(fs.existsSync(p))vm.runInContext(fs.readFileSync(p,'utf8'),ctx,{filename:f});}
  return {ctx,store,ev:s=>vm.runInContext(s,ctx)};
}
module.exports={NODE_FILES,load};
