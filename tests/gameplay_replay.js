// 遊戲行為重播快照（重構前後比對用，需要 Playwright）
// 用固定亂數種子、手動驅動 update/draw 玩一般關與 Boss 關，輸出最終狀態 JSON。
// 用法：
//   python3 -m http.server 8771            # 在專案根目錄啟動
//   node tests/gameplay_replay.js before.json   # 改程式前
//   node tests/gameplay_replay.js after.json    # 改程式後
//   cmp before.json after.json             # 相同代表遊戲行為沒有改變
const out=process.argv[2];
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:800}}); const errs=[];
  p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.addInitScript(()=>{ let s=12345; Math.random=()=>{ s=(s*16807)%2147483647; return (s-1)/2147483646; };
    window.__raf=[]; window.requestAnimationFrame=(cb)=>{ window.__raf.push(cb); return window.__raf.length; };
    let t=0; performance.now=()=>t; Date.now=()=>1.7e12+t; window.__adv=(ms)=>{t+=ms;}; });
  const hook = body => body.replace('this.canvas = canvas;','this.canvas = canvas; window.__eng = this;');
  await p.route(/src\/(game\.js|game\/engine\.js)$/, async r=>{ const res=await r.fetch(); r.fulfill({response:res, body: hook(await res.text())}); });
  await p.goto('http://localhost:8771/index.html'); await p.waitForFunction(()=>window.__eng,null,{timeout:60000});
  const snap = await p.evaluate(()=>{
    const e=window.__eng; const frames=(n)=>{ for(let i=0;i<n;i++){ window.__adv(1000/60); e.update(1/60); if(i%10===0) e.draw(); } };
    const runStage=(id, shots)=>{ e.startStage(id); frames(30); const log=[];
      for(let k=0;k<shots && e.state==='playing';k++){
        e.aimAngle = -Math.PI/2 + Math.sin(k*1.7)*1.1;
        if(k%5===3) e.swapBubble();
        if(e.petSkillCharge>=100) e.triggerPetSkill();
        e.fireBubble(); frames(90);
        log.push([e.score, e.save.coins, Math.round(e.fever*100), e.combo, e.shotsLeft].join(','));
      }
      for(let i=0;i<120 && e.state==='playing';i++){ if(e.shotsLeft>0) e.shotsLeft=0, e.checkStageEnd(); frames(60); }
      return { state:e.state, score:e.score, coins:e.save.coins, stars:e.save.stageStars, fever:e.fever, maxCombo:e.maxCombo, rescue:[e.rescueSaved,e.rescueTotal],
        boss: e.boss && {hp:e.boss.hp, shield:e.boss.shield}, grid:e.grid.map(r=>r.map(c=>c?c.type[0]+c.hp:'.').join('')).join('/'), balls:e.pinball.sim.balls.length, simTime:+e.pinball.sim.time.toFixed(4), log };
    };
    const s1=runStage(1, 30); const s2=runStage(3, 30); e.save.unlockedStage=10; const s3=runStage(10, 40);
    return { protoMethods:Object.getOwnPropertyNames(Object.getPrototypeOf(e)).sort(), s1, s2, s3 };
  });
  snap.errors=errs; fs.writeFileSync(out, JSON.stringify(snap,null,1));
  console.log('寫入', out, '| 方法數', snap.protoMethods.length, '| 關1', snap.s1.state, snap.s1.score, '| 關3', snap.s2.state, snap.s2.score, '| Boss', snap.s3.state, JSON.stringify(snap.s3.boss), '| 錯誤', errs.length);
  await b.close(); })();
