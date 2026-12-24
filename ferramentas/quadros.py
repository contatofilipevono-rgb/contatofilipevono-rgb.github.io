# Converte os renders (PNG) em quadros do site. Uso: python quadros.py <pasta dos PNG> <pasta estatico/img/limas>
import glob, os, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image
E, S = sys.argv[1:3]
NOITE = np.array([6, 21, 46]) / 255

def cena(j):
    a, b, tam, q = j
    x = np.asarray(Image.open(a).convert('RGB')).astype('f4') / 255
    x = NOITE + x * (1 - NOITE)                                  # o preto do render vira o azul-noite da pagina
    i = Image.fromarray((x.clip(0, 1) * 255).round().astype('uint8'))
    if i.size != tam: i = i.resize(tam, 1)
    i.save(b, quality=q, method=6)
    return os.path.getsize(b)

if __name__ == '__main__':
    fs = {os.path.basename(f): f for f in glob.glob(E + '/**/*.png', recursive=True)}
    js = []
    for c, d, tam, n in (('anima', 'cena-d', (1600, 900), 96), ('animam', 'cena-m', (720, 1080), 96)):
        os.makedirs(f'{S}/{d}', exist_ok=True)
        falta = [k for k in range(n) if f'{c}-{k:02d}.png' not in fs]
        if falta: print(c, 'faltam', falta)
        js += [(fs[f'{c}-{k:02d}.png'], f'{S}/{d}/{k:02d}.webp', tam, 74) for k in range(n) if k not in falta]
    if 'mesa-00.png' in fs: js.append((fs['mesa-00.png'], f'{S}/cena.webp', (2040, 1020), 90))
    with Pool(2) as p: t = p.map(cena, js, chunksize=4)
    print(len(t), 'cenas', sum(t) // 1024, 'KB')
    for l in ('15.08', '15.03', '20.04', '25.04'):
        if f'{l}-23.png' not in fs: print(l, 'falta'); continue
        q = [Image.open(fs[f'{l}-{k:02d}.png']).convert('RGBA').resize((150, 1200), 1) for k in range(24)]
        n = l.replace('.', '-')
        q[-1].save(f'{S}/{n}.webp', quality=90, method=6)
        t = Image.new('RGBA', (3600, 1200))
        for k, i in enumerate(q): t.paste(i, (k * 150, 0))
        t.save(f'{S}/giro-{n}.webp', quality=80, method=6)
        print(n, os.path.getsize(f'{S}/giro-{n}.webp') // 1024, 'KB')
