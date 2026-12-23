# 字型瘦身：只留遊戲用得到的字。改了文案就重跑一次：python3 tools/build_fonts.py <node_modules 路徑>
# 來源：npm @fontsource/huninn、@fontsource/fredoka（都是 SIL OFL 1.1）；需要 pip install fonttools brotli
import sys,glob,subprocess,shutil,os
r=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));nm=sys.argv[1]+'/@fontsource/'
ch=set(map(chr,range(32,127)))|set('　・×／：，。！？「」（）、～–…＋－')
for f in glob.glob(r+'/src/**/*.js',recursive=True)+[r+'/index.html']:ch|=set(open(f,encoding='utf-8').read())
t=''.join(sorted(c for c in ch if c>=' ' and ord(c)<0x1F000))
o=r+'/assets/fonts/';os.makedirs(o,exist_ok=True);tmp=o+'_t.txt';open(tmp,'w',encoding='utf-8').write(t)
subprocess.run([sys.executable,'-m','fontTools.subset',nm+'huninn/files/huninn-chinese-traditional-400-normal.woff2','--text-file='+tmp,'--flavor=woff2','--output-file='+o+'huninn-sub.woff2'],check=True);os.remove(tmp)
shutil.copy(nm+'fredoka/files/fredoka-latin-600-normal.woff2',o+'fredoka.woff2')
shutil.copy(nm+'huninn/LICENSE',o+'OFL-huninn.txt');shutil.copy(nm+'fredoka/LICENSE',o+'OFL-fredoka.txt')
