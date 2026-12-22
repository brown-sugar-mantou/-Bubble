# 在程式和樣式的網址後面加上內容代碼（?v=…）：檔案一改，網址就變，瀏覽器不會拿舊快取混著用。改完程式、提交前跑：python3 tools/stamp.py
import re,hashlib,os
r=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
h=lambda f:hashlib.sha256(open(r+f,'rb').read()).hexdigest()[:8]
def sub(f,rx,base=''):
    t=open(r+f,encoding='utf-8').read();n=re.sub(rx,lambda m:m[1]+'?v='+h(base+m[1]),t)
    if n!=t:open(r+f,'w',encoding='utf-8').write(n)
sub('src/auth.js',r'(vendor/firebase/bridge\.js)(?:\?v=\w+)?(?=\')')
sub('index.html',r'((?:src/[\w/]+\.(?:js|css)|manifest\.webmanifest|assets/sliced/bubbles/bubble_rainbow\.png))(?:\?v=\w+)?(?=")')
