// 雲端存檔：只有在 claude.ai 的遊戲連結裡才會動作（每個人自己的私有資料）；一般網址沒有 window.claude，直接跳過
(async()=>{try{
  if(!window.claude||!claude.use)return;
  const db=await claude.use('db'),u=await claude.use('user');if(!db||!u)return;
  const id=await u.id();if(!id)return;
  const doc=db.doc('data/users/'+id+'/progress');let writing=Promise.resolve(),failed=false;
  const snap=await Promise.race([doc.get(),new Promise((_,j)=>setTimeout(()=>j(new Error('timeout')),10000))]);
  if(snap.exists){const d=snap.data(),c=d&&d.json?JSON.parse(d.json):null;
    if(c&&(c.t||0)>(P.t||0)){P=repair(c);normalize();try{localStorage.setItem(SAVE_KEY,JSON.stringify(P));}catch(e){}
      if(TUT&&P.tut){tutStop();hideOver();showPanel('hub');}else if(curPanel==='hub')renderHub();}}
  const note=()=>{$('hSave').textContent=failed?'進度暫時存不到帳號，先存在這台裝置':'進度已存到你的帳號';};
  const old=ON_SAVED;ON_SAVED=()=>{old();if(P.t!==lastT){lastT=P.t;const json=JSON.stringify(P);writing=writing.then(()=>doc.set({json})).then(()=>{failed=false;},()=>{failed=true;}).then(note);}note();};
  let lastT=P.t;note();
}catch(e){}})();
