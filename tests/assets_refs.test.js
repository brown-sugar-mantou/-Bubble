// 程式裡提到的檔案都要存在；舊程式和舊素材不能留著
const assert=require('node:assert'),fs=require('node:fs'),path=require('node:path');const ROOT=path.join(__dirname,'..');process.chdir(ROOT);
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]);
const t=(n,f)=>{try{f();console.log('ok  ',n);}catch(e){console.log('FAIL',n,e.message);process.exitCode=1;}};
const files=['index.html','manifest.webmanifest',...walk('src').filter(f=>/\.(js|css)$/.test(f))];
t('提到的檔案都存在',()=>{const miss=[];for(const f of files)for(const m of fs.readFileSync(f,'utf8').matchAll(/(?:assets|src)\/[\w\-/.]+\.(?:webp|png|js|css)/g))if(!fs.existsSync(m[0]))miss.push(f+' → '+m[0]);assert.deepEqual(miss,[]);});
t('遊戲圖片都存在',()=>{const s=fs.readFileSync('src/render/draw.js','utf8'),f=new Function(s.match(/const BOSS_ART=[\s\S]*?const artUrl=.*;\n/)[0]+';return Object.values(ART).flat().map(artUrl)')();assert.ok(f.length>40);
  for(const p of f.concat([...fs.readFileSync('src/ui/icons.js','utf8').matchAll(/icon_\w+/g)].map(m=>'assets/sliced/ui/icons/'+m[0]+'.webp')))assert.ok(fs.existsSync(p),p);});
t('首頁載入的程式就是全部程式',()=>{const h=fs.readFileSync('index.html','utf8'),on=[...h.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]).sort();
  assert.deepEqual(walk('src').filter(f=>f.endsWith('.js')&&f!=='src/audio.js').sort(),on);}); // audio.js 留給之後的音效階段
t('舊程式和舊素材已刪除',()=>{for(const p of ['src/game','src/pinball','src/vendor','src/data.js','src/layout.js','src/assets.js','assets/backgrounds','assets/maps','assets/sliced/bosses','assets/sliced/ui/modals','assets/sliced/ui/core_dark','assets/sliced/ui/core_light'])assert.ok(!fs.existsSync(p),p+' 還在');});
t('App 名稱',()=>{assert.equal(JSON.parse(fs.readFileSync('manifest.webmanifest','utf8')).name,'泡泡彈珠合體');assert.match(fs.readFileSync('index.html','utf8'),/<title>泡泡彈珠合體<\/title>/);});
