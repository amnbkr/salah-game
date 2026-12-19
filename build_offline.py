"""Build an offline, self-contained HTML game from the editable website."""
from pathlib import Path
import re,json,mimetypes,base64,sys
root=Path(__file__).resolve().parent
out=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else root.parent/'Road-to-Anfield-v37.html'
assets={}
for f in sorted(root.rglob('*')):
 if 'art-source' in f.relative_to(root).parts:continue
 if not f.is_file() or f.suffix.lower() not in {'.jpg','.jpeg','.png','.webp','.svg','.mp3','.mp4','.woff2','.woff'}:continue
 key=f.relative_to(root).as_posix()
 mime=mimetypes.guess_type(f.name)[0] or 'application/octet-stream'
 assets[key]='data:'+mime+';base64,'+base64.b64encode(f.read_bytes()).decode()
html=(root/'index.html').read_text()
def css_replace(m):
 css=(root/m.group(1)).read_text()
 css=re.sub(r'url\(([\'"]?)([^\'")]+)\1\)',lambda q:'url("'+assets[q.group(2)]+'")' if q.group(2) in assets else q.group(0),css)
 return '<style>\n'+css+'\n</style>'
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',css_replace,html)
html=re.sub(r'(?<![\w-])(src|poster)="([^"]+)"',lambda m:m.group(1)+'="'+assets[m.group(2)]+'"' if m.group(2) in assets and m.group(1)!='data-src' else m.group(0),html)
main=re.findall(r'<script type="module" src="([^"]+)"></script>',html)
html=re.sub(r'<script type="module" src="[^"]+"></script>','',html)
mods={}
def mod(name):
 if name in mods:return
 s=(root/name).read_text()
 mods[name]=''
 def imp(m):
  dep=m.group(2);mod(dep)
  return 'const {'+m.group(1)+'}=__load('+json.dumps(dep)+');'
 s=re.sub(r"^import\s*\{([^}]+)\}\s*from\s*['\"]\./([^'\"]+)['\"];?",imp,s,flags=re.M)
 def dynamic(m):
  dep=m.group(1);mod(dep);return 'Promise.resolve(__load('+json.dumps(dep)+'))'
 s=re.sub(r"import\(['\"]\./([^'\"]+)['\"]\)",dynamic,s)
 names=re.findall(r'\bexport\s+(?:const|let|var|function|class)\s+([\w$]+)',s)
 s=re.sub(r'\bexport\s+(?=(?:const|let|var|function|class)\b)','',s)
 def explicit(m):
  names.extend(n.strip() for n in m.group(1).split(','));return ''
 s=re.sub(r'\bexport\s*\{([^}]+)\}\s*;?',explicit,s)
 mods[name]='__factories['+json.dumps(name)+']=()=>{\n'+s+'\nreturn {'+','.join(names)+'};\n};'
for name in main:mod(name)
script='''<script>
const __assets='''+json.dumps(assets,separators=(',',':'))+''';
globalThis.roadAsset=s=>__assets[s]||s;
const __factories={},__cache={};
function __load(name){if(!__cache[name])__cache[name]=__factories[name]();return __cache[name]}
'''+ '\n'.join(mods.values())+'\n'+ '\n'.join('__load('+json.dumps(n)+');' for n in main)+'\n</script>'
# Prevent script termination inside bundled data or strings.
script=script[:-9].replace('</script','<\\/script')+'</script>'
out.parent.mkdir(parents=True,exist_ok=True)
out.write_text(html.replace('</body>',script+'\n</body>'))
print(out, out.stat().st_size,'bytes;',len(mods),'modules;',len(assets),'assets')
