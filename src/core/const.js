// 常數和小工具
// ===== 常數（邏輯座標 360×720）=====
const W=360,H=720,R=16,D=R*2,ROWH=R*Math.sqrt(3),TOP=72,DEAD=318;
const COLORS=['red','blue','yellow'];
const MR=9,G=980,REST=0.55;
// 彈珠速度（可在測試區切換）：g=重力倍率、rest=撞釘反彈、peg=撞釘後整體減速、gap=泡泡變彈珠的間隔、hold=彈珠成形停留秒數、vmax=最高速
const SPEEDS={orig:{name:'原本',g:1,rest:.55,peg:1,gap:.18,hold:0,vmax:9999},slow:{name:'慢一點',g:.72,rest:.45,peg:.9,gap:.35,hold:.3,vmax:620},slower:{name:'更慢',g:.55,rest:.4,peg:.85,gap:.5,hold:.45,vmax:500}};
const SPD=()=>SPEEDS[(typeof P!=='undefined'&&P&&P.spd)||'slow']||SPEEDS.slow;
const CANNON={x:180,y:676};
const HR=MR*2;            // 洞口半徑 = 彈珠直徑
const PEG_R=8,PEG_CAP=36;
const ZONE={top:326,bottom:650}; // 可擺放範圍：泡泡區（最低到 DEAD）以下、砲台以上
const PIN_TOP=360;                // 彈珠台原本的上緣：Boss 活動範圍、舊藍圖換算用
const hashN=n=>{let x=Math.imul(n^0x9e3779b9,2654435761)>>>0;x^=x>>>15;x=Math.imul(x,2246822519)>>>0;x^=x>>>13;return x>>>0;};
const clone=o=>JSON.parse(JSON.stringify(o));
// 遊戲發生的事（射擊、撞釘、進洞…）：畫面和聲音自己來接；模擬跑關時不發
let ON_EV=null;const emit=(...a)=>{if(ON_EV&&!SIM)ON_EV(...a);};
