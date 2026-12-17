"""Extrai e otimiza a sequência da montagem do bolo.
Uso: python3 scripts/extrair-frames.py video.mp4   (requer ffmpeg e Pillow)"""
import subprocess, sys, tempfile, glob, os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
video = sys.argv[1]
raiz = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'frames')
# nome: (quantidade, recorte central em px da fonte, altura final, qualidade)
CONJUNTOS = {'desktop': (150, 1920, 900, 68), 'celular-960': (104, 1200, 864, 50)}
with tempfile.TemporaryDirectory() as t:
    subprocess.run(['ffmpeg','-v','error','-i',video,'-fps_mode','passthrough','-q:v','1','-qmin','1',f'{t}/%04d.jpg'], check=True)
    fontes = sorted(glob.glob(f'{t}/*.jpg'))
    for nome,(n,larg,alt,q) in CONJUNTOS.items():
        d = os.path.join(raiz, nome); os.makedirs(d, exist_ok=True)
        for f in glob.glob(d+'/*.webp'): os.remove(f)
        def faz(i):
            im = Image.open(fontes[round(i*(len(fontes)-1)/(n-1))]).convert('RGB')
            x = (im.width-larg)//2
            im = im.crop((x,0,x+larg,im.height)).resize((round(larg*alt/im.height),alt), Image.LANCZOS)
            im.save(f'{d}/{i:03d}.webp', quality=q, method=6)
        with ThreadPoolExecutor(2) as ex: list(ex.map(faz, range(n)))
        tot = sum(os.path.getsize(f) for f in glob.glob(d+'/*.webp'))
        print(nome, n, 'frames', round(tot/1e6,2), 'MB')
