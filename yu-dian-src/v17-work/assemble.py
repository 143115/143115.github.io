#!/usr/bin/env python3
import os, gzip
W=os.path.expanduser("~/workspace/yu-dian")
game=open(f"{W}/v16-work/game.js",encoding="utf-8").read()
import re as _re
seg="\n".join(f"/* ===== {n} ===== */\n"+_re.sub(r"\n```\s*$","",_re.sub(r"^```[a-zA-Z]*\s*\n","",open(f"{W}/v17-work/out/{n}",encoding="utf-8").read().strip())) for n in ["v17a.js","v17b.js","v17c.js","v17d.js","v17e.js"])
# mechanical wiring fix: battery is 0..5 scale, low-battery threshold is <0.5 (model wrote /100)
seg=seg.replace("var bv=(b<=1)?b:(b/100);\n        if(bv<0.5) alpha+=0.02;","if(b<0.5) alpha+=0.02;")
assert "b<0.5" in seg
assert game.rstrip().endswith("bootGame();")
game=game.rstrip()[:-len("bootGame();")]+"/* ===== v17a.js dark canvas overlay ===== */\n"+seg+"\nbootGame();\n"
open(f"{W}/v17-work/game.js","w",encoding="utf-8").write(game)
html=open(f"{W}/v16-work/out/seg1.html",encoding="utf-8").read().strip()
import re
html=re.sub(r"^```[a-zA-Z]*\s*\n","",html); html=re.sub(r"\n```\s*$","",html)
phaser=open(os.path.expanduser("~/workspace/tools/game-frameworks/node_modules/phaser/dist/phaser-arcade-physics.min.js"),encoding="utf-8").read()
assert "</script" not in phaser.lower() and "</script" not in game.lower()
out=html.replace("<!--PHASER_JS-->","<script>\n"+phaser+"\n</script>").replace("<!--GAME_JS-->","<script>\n"+game+"\n</script>")
assert "<!--PHASER_JS-->" not in out and "<!--GAME_JS-->" not in out
dest=os.path.expanduser("~/workspace/your_files/yu-dian/yu-dian-v17.html")
open(dest,"w",encoding="utf-8").write(out)
print(dest,len(out.encode()),"gzip",len(gzip.compress(out.encode())),"game_js",len(game))
