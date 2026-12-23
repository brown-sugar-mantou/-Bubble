// 特別關：每章第 4、8 關不比分數，改比「彈珠做到什麼」。Boss、每日挑戰、深淵都不用
const GOALS={ // desc＝開局提示一行字；how＝準備頁的說明
  lantern:{icon:'🏮',name:'點燈籠',unit:'盞',desc:'彈珠撞到燈籠，燈籠就會亮',how:'釘子變成燈籠，彈珠撞到就點亮'},
  bingo:{icon:'🎯',name:'賓果',unit:'條',desc:'彈珠進洞就點亮，連成一線就中',how:'彈珠進洞就點亮，連成一線就中。消左邊的泡泡，彈珠就從左邊掉'},
  candy:{icon:'🍡',name:'糖葫蘆',unit:'串',desc:'照紅、黃、藍的順序，讓彈珠進洞',how:'消什麼顏色的泡泡，就掉什麼顏色的彈珠；照紅、黃、藍進洞。金彈珠可以當任何顏色'},
  fish:{icon:'🐟',name:'撈金魚',unit:'隻',desc:'彈珠碰到金魚，就撈到一隻',how:'三隻金魚游來游去，彈珠碰到就撈到，過一下又會游出來'},
  key:{icon:'🗝',name:'找鑰匙',unit:'把',desc:'讓鑰匙掉下來，再掉進洞裡',how:'消掉撐著鑰匙的泡泡，它就會掉下來；沒進洞會回到泡泡裡'}};
const GOAL_AT={4:'lantern',8:'bingo',14:'candy',18:'lantern',24:'fish',28:'bingo',34:'key',38:'candy',44:'lantern',48:'fish',54:'bingo',58:'key',64:'candy',68:'lantern',74:'fish',78:'bingo',84:'key',88:'candy',94:'lantern',98:'fish'};
const goalOf=n=>DAILY||n>100?null:GOAL_AT[n]||null;
// 三顆星各要多少：[一般, 困難]。點燈籠是釘子的比例，其他是數量；用機器人校準（tests/balance_goals.js）
const LN=[.75,.9,1],GOAL_NEED={
  4:[LN,LN],18:[LN,LN],44:[LN,LN],68:[LN,LN],94:[LN,LN],
  8:[[1,3,6],[3,5,8]],28:[[1,3,6],[3,5,8]],54:[[2,4,8],[3,5,8]],78:[[1,3,6],[3,5,8]],
  14:[[1,2,4],[2,4,6]],38:[[1,2,3],[2,4,6]],64:[[1,3,5],[2,4,6]],88:[[2,4,6],[3,5,7]],
  24:[[7,15,24],[12,20,30]],48:[[8,18,28],[18,28,38]],74:[[10,20,28],[18,28,38]],98:[[12,24,32],[18,28,38]],
  34:[[1,2,3],[2,4,5]],58:[[1,2,4],[2,4,6]],84:[[2,3,5],[3,5,6]]};
const goalNeed=n=>GOAL_NEED[n][HARD?1:0];
const lanternHits=n=>(n>40?2:1)+(HARD?1:0); // 一盞要撞幾下才全亮
const LANTERN_MIN=28; // 釘子太少就沒得玩，所以燈籠關有最少釘子數
// 賓果關用固定機台：3×3 個洞，等級照玩家的一般洞
const bingoBp=()=>({holes:[420,500,580].flatMap(y=>[90,180,270].map(x=>({t:'p100',x,y}))),pegs:[372,460,540].flatMap(y=>[45,135,225,315].map(x=>({x,y}))).concat([90,180,270].map(x=>({x,y:345}))),parts:[]});
const BINGO=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]],CANDY=['red','yellow','blue'];
const goalHow=n=>{const id=goalOf(n),h=id==='lantern'?lanternHits(n):1;return GOALS[id].how+(h>1?'，每盞要撞 '+h+' 次才會全亮':'');};
const goalLines=n=>goalNeed(n).map(v=>goalOf(n)==='lantern'?(v===1?'全亮':Math.round(v*100)+'%'):v+' '+GOALS[goalOf(n)].unit);
