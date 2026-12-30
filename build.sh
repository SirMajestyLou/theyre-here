#!/bin/bash
# Joins src/ into the single playable index.html
cd "$(dirname "$0")"
python3 - <<'P'
import glob, os, base64
head = open('src/00_head.html').read()
css = open('src/style.css').read()
def font(n):
    return base64.b64encode(open('src/fonts/' + n, 'rb').read()).decode()
for n in ('pixelify', 'barlow500', 'barlow700'):
    css = css.replace('/*FONT:' + n + '*/', font(n + '.woff2'))
head = head.replace('/*ICON*/', base64.b64encode(open('art/icon-180.png', 'rb').read()).decode())   # icon and cover are drawn by tools/art.mjs
head = head.replace('/*CSS*/', css)
js = ''.join(open(f).read() + '\n' for f in sorted(glob.glob('src/*.js')))
open('index.html', 'w').write(head + js + open('src/99_tail.html').read())
print('built index.html', round((len(head) + len(js)) / 1024), 'KB')
P
