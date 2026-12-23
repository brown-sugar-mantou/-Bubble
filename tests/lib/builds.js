// 測試用：第 c 章玩家「應該有」的機台，以及固定種子亂數
const CAPS=[[6,3],[26,4],[62,5],[115,6]],PCAPS=[[10,2],[48,4],[95,6],[155,8]];
const UNL={p300:6,ammo:14,time:30,bomb:55,bumper:10,flip:22,magnet:70,gem:105,spinner:125};
const HX={1:[180],2:[110,250],3:[60,180,300],4:[45,135,225,315],5:[40,110,180,250,320],6:[30,90,150,210,270,330]};
function pegs(){const out=[];for(let r=0;r<5;r++){const n=r%2?6:7;for(let c=0;c<n;c++)out.push({x:r%2?55+c*50:30+c*50,y:378+r*41});}return out;}
function build(c,stars,opt={}){
  stars=stars==null?20*(c-1)+10:stars;
  const hc=CAPS.filter(x=>stars>=x[0]).reduce((m,x)=>Math.max(m,x[1]),2),pc=PCAPS.filter(x=>stars>=x[0]).reduce((m,x)=>Math.max(m,x[1]),0);
  const un=t=>stars>=(UNL[t]||0);
  const hp=['p300','p100','ammo','time','p300','bomb'].slice(0,hc).map(t=>un(t)?t:'p100');
  const holes=hp.map((t,i)=>({t,x:HX[hc][i],y:615}));
  const pp=['bumper','flip','gem','magnet','bumper','gem','spinner','magnet'].filter(un).slice(0,pc);
  const spots=[[180,419],[105,460],[255,460],[80,378],[280,378],[130,501],[230,501],[180,542]];
  let pg=pegs();const parts=pp.map((t,i)=>{const [x,y]=spots[i];pg=pg.filter(p=>Math.hypot(p.x-x,p.y-y)>30);return {t,x,y,a:t==='flip'?(i%2?0.5:-0.5):0};});
  const lv={},k=opt.kills!=null?opt.kills:c-1,gl=opt.lv!=null?opt.lv:Math.max(1,k+1);
  for(const t of ['p100','p300','gem'])lv[t]=gl;for(const t of ['ammo','time','bumper','magnet'])lv[t]=Math.min(5,1+Math.floor(k/2));for(const t of ['flip','spinner'])lv[t]=Math.min(3,1+Math.floor(k/3));
  return {holes,parts,pegs:pg,lv,kills:k};
}
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
module.exports={build,mulberry32};
