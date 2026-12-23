# 把算好的圖轉成遊戲用的 webp。用法：python3 -I export.py <算圖資料夾> <專案資料夾>
import sys,os
from PIL import Image
d,r=sys.argv[1:3];o=r+'/assets/sliced/';os.makedirs(o+'hud',exist_ok=True)
for a,b,q in [('plate_retro','retro/hud_plate',92),('plate_sea','hud/hud_plate',92)]+[(n,'hud/hud_'+n,90) for n in 'fill_gold fill_green fill_red fill_blue medal_on medal_off lamp_on lamp_off'.split()]+[('market','retro/bg_desktop',86)]:
    f=f'{d}/{a}.png'
    if os.path.exists(f):Image.open(f).save(o+b+'.webp',quality=q,method=6)
for n in 'lantern_on lantern_off fish key candy bingo'.split(): # goals.py 的圖
    f=f'{d}/{n}.png'
    if os.path.exists(f):os.makedirs(o+'goal',exist_ok=True);Image.open(f).resize((192,192),Image.LANCZOS).save(o+'goal/goal_'+n+'.webp',quality=90,method=6)
