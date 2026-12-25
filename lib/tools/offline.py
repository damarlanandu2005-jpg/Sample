# makes Open_viewer.html (one file, works by double click). Needs esbuild:  python3 tools/offline.py [path to esbuild]
import re,subprocess,sys,os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'));eb=sys.argv[1] if len(sys.argv)>1 else 'esbuild'
h=open('index.html').read();i=h.index('<script type="module">');j=h.index('</script>',i);open('_e.js','w').write(h[i+22:j])
subprocess.run([eb,'_e.js','--bundle','--format=esm','--minify','--charset=utf8','--outfile=_b.js'],check=True,capture_output=True)
b=open('_b.js').read().replace('</script','<\\/script');h=h[:i]+'<script type="module">'+b+h[j:];h=re.sub(r'<script type="importmap">.*?</script>\n?','',h,flags=re.S)
open('Open_viewer.html','w').write(h);os.remove('_e.js');os.remove('_b.js');print('Open_viewer.html',len(h)//1000,'KB')
