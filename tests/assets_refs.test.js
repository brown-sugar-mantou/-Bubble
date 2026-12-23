// 程式裡提到的檔案都要存在；舊程式和舊素材不能留著
const assert=require('node:assert'),fs=require('node:fs'),path=require('node:path');const ROOT=path.join(__dirname,'..');process.chdir(ROOT);
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]);
const t=(n,f)=>{try{f();console.log('ok  ',n);}catch(e){console.log('FAIL',n,e.message);process.exitCode=1;}};
const files=['index.html','manifest.webmanifest',...walk('src').filter(f=>/\.(js|css)$/.test(f))];
t('提到的檔案都存在',()=>{const miss=[];for(const f of files)for(const m of fs.readFileSync(f,'utf8').matchAll(/(?:assets|src|vendor)\/[\w\-/.]+\.(?:webp|png|js|css)/g))if(!fs.existsSync(m[0]))miss.push(f+' → '+m[0]);assert.deepEqual(miss,[]);});
t('遊戲圖片都存在',()=>{const s=fs.readFileSync('src/render/draw.js','utf8'),f=new Function(s.match(/const BOSS_ART=[\s\S]*?const artUrl=.*;\n/)[0]+';const a=Object.values(ART).flat().map(artUrl);skin="sea";return [...new Set(a.concat(Object.values(ART).flat().map(artUrl)))]')();assert.ok(f.length>40);
  for(const p of f.concat([...fs.readFileSync('src/ui/icons.js','utf8').matchAll(/icon_\w+/g)].map(m=>'assets/sliced/ui/icons/'+m[0]+'.webp')))assert.ok(fs.existsSync(p),p);});
t('首頁載入的程式就是全部程式',()=>{const h=fs.readFileSync('index.html','utf8'),on=[...h.matchAll(/<script src="([^"?]+)/g)].map(m=>m[1]).sort();
  assert.deepEqual(walk('src').filter(f=>f.endsWith('.js')&&f!=='src/audio.js').sort(),on);}); // audio.js 留給之後的音效階段
t('舊程式和舊素材已刪除',()=>{for(const p of ['src/game','src/pinball','src/vendor','src/data.js','src/layout.js','src/assets.js','assets/backgrounds','assets/maps','assets/sliced/bosses','assets/sliced/ui/modals','assets/sliced/ui/core_dark','assets/sliced/ui/core_light'])assert.ok(!fs.existsSync(p),p+' 還在');});
t('App 名稱',()=>{assert.equal(JSON.parse(fs.readFileSync('manifest.webmanifest','utf8')).name,'Jia Bubble');assert.match(fs.readFileSync('index.html','utf8'),/<title>Jia Bubble<\/title>/);});
t('字型裡有遊戲用到的每個字',()=>{const need=new Set(files.filter(f=>/\.(js|html)$/.test(f)).flatMap(f=>[...fs.readFileSync(f,'utf8').replace(/\/\/.*$/gm,'').replace(/<!--.*?-->/g,'')]).filter(c=>/[\u4e00-\u9fff]/.test(c)));
  const py="import sys;from fontTools.ttLib import TTFont;print(''.join(map(chr,TTFont('assets/fonts/huninn-sub.woff2').getBestCmap())))";let have;try{have=require('node:child_process').execFileSync('python3',['-c',py],{encoding:'utf8',env:{...process.env,PYTHONIOENCODING:'utf8'}});}catch(e){console.log('略過：沒有 fonttools');return;}
  assert.deepEqual([...need].filter(c=>!have.includes(c)),[],'改了文案要重跑 tools/build_fonts.py');});
t('地圖底圖和關卡座標一致',()=>{const a=fs.readFileSync('src/ui/map.js','utf8'),b=fs.readFileSync('docs/art/ui3d/render_map.html','utf8');assert.ok(fs.readFileSync('docs/art/ui3d/render_retro_map.html','utf8').includes(b.match(/XY=(\[\[.*?\]\]);/)[1]));assert.equal(a.match(/NODE_XY=(\[\[.*?\]\]);/)[1],b.match(/XY=(\[\[.*?\]\]);/)[1]);
  const [,h,top,bot]=a.match(/CH_H=(\d+),MAP_TOP=(\d+),MAP_BOT=(\d+)/);assert.match(b,new RegExp('CH='+h+',N=10,TOP='+top+',BOT='+bot));for(let i=0;i<11;i++)for(const d of ['map','retro'])assert.ok(fs.existsSync('assets/sliced/'+d+'/map_'+String(i).padStart(2,'0')+'.webp'));});
t('網址後面的內容代碼是最新的（防止混到舊快取）',()=>{const h=f=>require('node:crypto').createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0,8),H=fs.readFileSync('index.html','utf8'),L=[...H.matchAll(/(?:src|href)="(src\/[^"?]+)(?:\?v=(\w+))?"/g)];assert.ok(L.length>15);
  for(const m of L)assert.equal(m[2],h(m[1]),m[1]+'：請跑 python3 tools/stamp.py');assert.equal(fs.readFileSync('src/auth.js','utf8').match(/bridge\.js\?v=(\w+)/)[1],h('vendor/firebase/bridge.js'));});
