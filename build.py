import re
css=open('css/style.css').read()
js=''.join(open(f'js/{f}.js').read()+'\n' for f in ['data','battle','sprites','ui','battleui','main'])
js=js.replace("don't","don’t")
js=re.sub(r"(?<=[A-Za-z}])'s(?=[ .,!])","’s",js)
css=css.replace("body{margin:0;background:#1a1c2c;","body{margin:0;background:var(--page);")
tokens=":root{--page:#1a1c2c;color-scheme:light dark;box-sizing:border-box}\n@media(prefers-color-scheme:dark){:root:not([data-theme=light]){--page:#0c0d16}}\n:root[data-theme=dark]{--page:#0c0d16}\nhtml{scroll-padding-top:env(safe-area-inset-top,0px)}\n"
html=f'''<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Halden Chip Battle</title>
<meta name="description" content="A pixel-art chip battle game. Win the customer’s order by balancing speed, efficiency, accuracy and cost.">
<meta name="theme-color" content="#4a2f17"><meta name="apple-mobile-web-app-capable" content="yes">
<meta name="claude:search" content="A Pokémon-style retro pixel-art battle game with a Stardew Valley-inspired look. Play a Halden Microsystems rep, pick a customer’s order, choose a chip and battle a rival with real chip upgrades and limited credits. Your chip visibly evolves with each upgrade. Teaches that the fastest chip is not always the best.">
<link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap" rel="stylesheet">
<style>{tokens}{css}</style></head>
<body><div id="bar"><button id="snd" type="button">SOUND ON</button></div><div id="game"></div><noscript>This game needs JavaScript.</noscript>
<script>{js}</script></body></html>'''
open('halden-chip-battle.html','w').write(html)
