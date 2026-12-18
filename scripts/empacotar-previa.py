"""Agrupa os frames de dist-previa em 4 pacotes JSON por conjunto (1 a cada 8, 4, 2 e o resto)."""
import base64, glob, json, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'dist-previa'))
os.makedirs('pacotes', exist_ok=True)
MANTER = {149}  # usados na versão estática
for nome in ('desktop', 'celular-960'):
    fs = sorted(glob.glob(f'frames/{nome}/*.webp')); grupos = [[], [], [], []]
    for i, f in enumerate(fs):
        k = 0 if i >= len(fs)*.87 or i % 8 == 0 or i == len(fs)-1 else 1 if i % 4 == 0 else 2 if i % 2 == 0 else 3
        grupos[k].append([i, base64.b64encode(open(f, 'rb').read()).decode()])
        if (nome == 'celular-960' and i != len(fs)-1) or (nome == 'desktop' and i not in MANTER): os.remove(f)
    for k, g in enumerate(grupos):
        with open(f'pacotes/{nome}-{k}.json', 'w') as s: s.write('[\n' + ',\n'.join(map(json.dumps, g)) + '\n]')
