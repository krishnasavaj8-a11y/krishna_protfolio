# Road ni bey baju ni frames ma kya post dekhay te aa script banave che.
# Vaparvu: image `assets/frames/` ma muko (01-naam.jpg, 02-naam.jpg ... kram mujab, jetli joie tetli, darek baju vari vari),
# pachi  python3 tools/make-frames.py  chalavo. Aa js/frames-data.js banavshe.
import base64,io,os,json,re
from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
out=[]
for f in sorted(os.listdir('assets/frames')):
    if not f.lower().endswith(('.jpg','.jpeg','.png','.webp')): continue
    im=Image.open('assets/frames/'+f).convert('RGB'); im.thumbnail((420,520)); b=io.BytesIO(); im.save(b,'JPEG',quality=74,optimize=True)
    title=re.sub(r'^\d+-','',os.path.splitext(f)[0]).replace('-',' ').title()
    out.append({'title':title,'src':'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()})
open('js/frames-data.js','w').write('// Auto-generated: tools/make-frames.py. Road ni baju ni frames na post.\nconst FRAME_IMAGES = '+json.dumps(out)+';\n')
print(len(out),'frames',os.path.getsize('js/frames-data.js')//1024,'KB')
