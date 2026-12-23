// Playwright 測試共用：自己開網頁伺服器、同時跑幾個情境、收集頁面錯誤
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');const {chromium,devices}=require('playwright');
const ROOT=path.join(__dirname,'..','..');
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json'};
const PHONE=devices['iPhone 13'],DESK={viewport:{width:1280,height:800}},SMALL={viewport:{width:390,height:844}};
function serve(){return new Promise(r=>{const s=http.createServer((q,a)=>{const f=path.join(ROOT,decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/\/$/,'/index.html'));
  if(!f.startsWith(ROOT)){a.writeHead(403);return a.end();}
  fs.readFile(f,(e,d)=>{if(e){a.writeHead(404);return a.end();}a.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});a.end(d);});}).listen(0,'127.0.0.1',()=>r(s));});}
// scenes：[名稱, 裝置, async(pg, url)=>…]；init：開頁前要塞的腳本；home:true 停在歡迎頁，不先按「開始遊戲」
async function run(scenes,width=3){
  const s=await serve(),base='http://127.0.0.1:'+s.address().port+'/',b=await chromium.launch(),only=process.argv[2];let bad=0,q=scenes.filter(x=>!only||x[0].includes(only));const total=q.length;q=q.slice();
  await Promise.all([...Array(width)].map(async()=>{for(let x;(x=q.shift());){const [name,dev,fn,o={}]=x,ctx=await b.newContext(dev),pg=await ctx.newPage(),errs=[],t0=Date.now();
    pg.setDefaultTimeout(+process.env.T||15000);pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
    pg.on('response',r=>{if(r.status()>=400)errs.push(r.status()+' '+r.url());});
    try{if(o.init)await pg.addInitScript(o.init);await pg.goto(base+(o.query||''));await pg.waitForFunction(()=>window.__proto);if(!o.home)await pg.click('#hGo');await fn(pg);if(errs.length)throw new Error('頁面錯誤：'+errs.join('；'));console.log('ok  ',name,((Date.now()-t0)/1000).toFixed(0)+'s');}
    catch(e){bad++;console.log('FAIL',name,String(e.message).split('\n').slice(0,3).join(' ')+(errs.length?' ['+errs.join('；')+']':''));if(process.env.SHOT)await pg.screenshot({path:process.env.SHOT+'/fail_'+bad+'.png'}).catch(()=>{});}
    await ctx.close();}}));
  await b.close();s.close();console.log((total-bad)+'/'+total+' 情境通過');process.exitCode=bad||!total?1:0;}
const G=(pg,f,a)=>pg.evaluate(f,a);
module.exports={run,serve,G,PHONE,DESK,SMALL};
