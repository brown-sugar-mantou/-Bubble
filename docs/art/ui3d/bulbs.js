// 燈泡串：沿垂下的電線放暖色燈泡，附光暈
function bulbs(g,pts,n,r,seed=0){g.lineCap='round';for(const [x0,y0,x1,y1,sag] of pts){const at=t=>[x0+(x1-x0)*t,y0+(y1-y0)*t+sag*4*t*(1-t)];g.strokeStyle='#120a06';g.lineWidth=r*.28;g.beginPath();for(let i=0;i<=40;i++)g.lineTo(...at(i/40));g.stroke();
 for(let i=0;i<n;i++){const [x,y]=at((i+.5)/n),c=[['#fff3c8','#ffb43a'],['#ffe0c8','#ff6a3a'],['#fff3c8','#ffb43a'],['#e2ffe6','#57c98a']][(i+seed)%4];
  g.globalCompositeOperation='screen';let q=g.createRadialGradient(x,y+r*1.6,0,x,y+r*1.6,r*7);q.addColorStop(0,c[1]+'99');q.addColorStop(.3,c[1]+'33');q.addColorStop(1,c[1]+'00');g.fillStyle=q;g.fillRect(x-r*7,y-r*6,r*14,r*15);g.globalCompositeOperation='source-over';
  g.fillStyle='#2a1a10';g.fillRect(x-r*.42,y-r*.1,r*.84,r*.8);g.fillStyle='#b98a3a';g.fillRect(x-r*.42,y+r*.45,r*.84,r*.22);
  q=g.createRadialGradient(x-r*.25,y+r*1.35,0,x,y+r*1.6,r*1.1);q.addColorStop(0,'#fffdf2');q.addColorStop(.45,c[0]);q.addColorStop(1,c[1]);g.fillStyle=q;g.beginPath();g.ellipse(x,y+r*1.6,r*.88,r*1.08,0,0,7);g.fill();}}}
