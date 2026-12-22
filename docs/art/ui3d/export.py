# 把算好的 PNG 轉成遊戲用的 webp。用法：python3 -I export.py <算圖資料夾> <專案資料夾>
import sys
from PIL import Image
d,r=sys.argv[1:3];o=r+'/assets/sliced/'
def put(src,dst,w=None,q=88):
    i=Image.open(f'{d}/{src}.png')
    if w and i.width>w:i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS)
    i.save(o+dst+'.webp',quality=q,method=6)
def trim(n):
    i=Image.open(f'{d}/ui/{n}.png');i.crop(i.getbbox()).save(f'{d}/ui/{n}.png')
trim('logo')
put('ui/logo','ui/kit/logo',1000)
for n in 'b_red b_teal b_ivory b_stone panel title bar chip slot close pause nOpen nCur nLock'.split():put('ui/'+n,'ui/kit/'+n)
for n in 'wind check cross flame calendar map'.split():put('ui/icon_'+n,'ui/icons/icon_'+n,132)
for i in range(11):put(f'map/m{i}','map/map_%02d'%i,q=80)
put('home_bg','scene/home_bg',q=82)
