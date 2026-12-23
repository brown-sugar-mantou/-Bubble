// 泡泡關卡形狀：每一排一個字串。a/b/c＝三組顏色（開局隨機對應紅藍黃）、點＝空格
// 偶數排 11 格、奇數排 10 格；字數只有一半（6／5）的那排會左右對稱展開。每顆都要連到最上排，不然第一次消除就掉光
const SHAPES={
  pyramid:{name:'金字塔',z:.13,g:['aaaaaa','.bbbb','..cccc','..aaa','...bbb','...cc','....aa']},
  arch:{name:'拱門',z:.08,g:['aaabbb','aabbb','aabb..','ccb..','cca...','ca...']},
  stripes:{name:'糖果條紋',z:.15,g:['aabbcc','aabbc','aabbcc','aabbc','.abb.c']},
  heart:{name:'愛心',z:0,g:['.aaa.b','aacca','accccb','.accc','..accb','...aa','.....a']},
  towers:{name:'雙塔',z:.05,g:['aaabb.','aabb.','aabb..','ccbb.','ccaa..','.caa.']},
  rainbow:{name:'彩虹',z:.22,g:['.aaaaa','aabbb','abbccc','abcc.','abc...','abc..']},
  stairs:{name:'階梯',z:.22,g:['aaaabbbbccc','aaaabbbbc.','ccccaaab...','cccaaa....','bbbcc......','bbb.......']},
  diamond:{name:'鑽石',z:.13,g:['...aaa','...aa','..abbb','.abbc','..abbb','...aa','....aa']},
  waves:{name:'波浪',z:.13,g:['aaabbb','ccaab','ccaabb','.bbb.','..bb..','..b..']},
  hourglass:{name:'沙漏',z:0,g:['aaaaaa','.bbbb','..cccc','...cc','..aaaa','.bbbb']},
  target:{name:'靶心',z:.05,g:['abbbbb','abccc','abcaaa','abcaa','.abccc','..abb']},
  lantern:{name:'三串燈籠',z:.07,g:['aab.cc','abb.c','aab.cc','abb.c','.ab..c','.a...']},
  slant:{name:'糖果斜紋',z:.2,g:['aaabbbcccaa','aabbbcccaa','aabbbcccaab','abbbcccaa.','.bbbcccaa..']},
  butterfly:{name:'蝴蝶',z:.05,g:['aaa..b','aaa.b','caaabb','ccaab','.ccc.b','.cc..']},
  cave:{name:'藏寶洞',z:.05,g:['aaabbb','aabbb','ab....','ac...','acc...','bbccc']},
  cross:{name:'大叉叉',z:.05,g:['aab...','.aab.','..aacc','..acc','..bbcc','.bbc.','bbb...']},
  fish:{name:'小魚',z:.26,g:['..aaaaa....','..aabba..c','.aabbbba.cc','aacbbbacc.','.aabbbba.cc','..aabba..c']},
  teeth:{name:'鋸齒',z:.22,g:['aabbcc','abbcc','abbcca','aa.cc','aa..cc','a...c']},
  chandelier:{name:'吊燈',z:.1,g:['...bbb','...bb','..bbcc','aaacc','aabbcc','.a.b.']},
  checker:{name:'格子',z:.05,g:['aaabbb','aaabb','bbbccc','bbbcc','aaabbb','.a.b.']}};
const SHAPE_ORDER=Object.keys(SHAPES);
let SHAPE_ON=true; // 測試舊規則時關掉，用滿排隨機
// 展開成一格一格：[排, 格, 組]
function shapeCells(id,flip){const out=[];SHAPES[id].g.forEach((s,r)=>{const n=r%2?10:11;
  if(s.length<n)s=r%2?s+[...s].reverse().join(''):s+[...s].reverse().join('').slice(1);
  if(flip)s=[...s].reverse().join('');[...s].forEach((g,c)=>{if(g!=='.')out.push([r,c,g]);});});return out;}
// 每一關固定一種形狀：前 20 個一般關各出現一次，之後每輪換順序；深淵、每日用編號決定。Boss 關不用形狀
function shapeOf(n){if(!SHAPE_ON||(!DAILY&&isBoss(n)))return null;const L=SHAPE_ORDER.length;
  if(DAILY)return SHAPE_ORDER[hashN(DAILY.key*7)%L];if(n>100)return SHAPE_ORDER[hashN(n*23)%L];
  const i=n-1-Math.floor((n-1)/10),lap=Math.floor(i/L);return SHAPE_ORDER[(i%L*[1,3,7,9,11][lap%5]+lap*5+(HARD?6:0))%L];}
// z＝雜色比例：有多少泡泡換成隨機顏色，越高越難配對。用機器人校準過，讓每種形狀的分數和以前的滿排差不多
let SHAPE_NOISE=null;
const shapeNoise=(id,n)=>SHAPE_NOISE!=null?SHAPE_NOISE:n<=10&&!HARD&&!DAILY?0:SHAPES[id].z; // 第 1 章不混雜色
