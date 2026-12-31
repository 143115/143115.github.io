#!/usr/bin/env python3
"""Mechanical assembly: seg1 HTML + phaser lib + game JS segments. Strips code fences only."""
import os, re, gzip

W = os.path.expanduser("~/workspace/yu-dian/v16-work")
OUT = os.path.expanduser("~/workspace/yu-dian/v16-work/out")

def read(name):
    p = os.path.join(OUT, name)
    s = open(p, encoding="utf-8").read() if os.path.exists(p) else ""
    s = s.strip()
    s = re.sub(r"^```[a-zA-Z]*\s*\n", "", s)
    s = re.sub(r"\n```\s*$", "", s)
    return s.strip()

html = read("seg1.html")
# fix segments in order: fx2 (tencent), fx1 (aliyun), seg2..seg5, optional fix segments appended
parts = []
for name in ["seg2a.js","seg2b.js","seg2c.js","seg2d.js","seg-fx1.js","seg-fx2.js","seg3a.js","seg3b.js","seg3c.js","seg4a.js","seg4b.js","seg4c.js","seg4d.js","seg5a.js","seg5b.js","seg5c.js","segfix1.js","segfix2a.js","segfix2b.js","segfix2c.js","segfix1b.js"]:
    code = read(name)
    print(name, len(code))
    parts.append(f"/* ===== {name} ===== */\n" + code)
game_js = "\n".join(parts)
game_js = game_js.replace("'use strict';", "/* sloppy: block function hoisting for makeTextures */", 1)
game_js = game_js.replace("bootGame();", "/* boot deferred */")
# mechanical wiring fixes: drop broken bare-global assignments in segfix1 (fix1b declarations are correct)
lines=game_js.split("\n")
out=[];skip=False
for ln in lines:
    if ln.startswith("bindDOM=function()"):
        skip=True; continue
    if skip:
        if ln.startswith("var _cn="):
            skip=False
        else:
            continue
    if ln.startswith(("applyMods=function()","toggleLight=function()","cycleFocus=function(","doDeath=function()","finishWin=function()")):
        continue
    out.append(ln)
game_js="\n".join(out)
game_js=game_js.replace("this.cdP","G.cdP").replace("this.cdB","G.cdB")
game_js=game_js.replace("Math.hypot(e.sprite.x-s.px,e.sprite.y-s.py)","Math.hypot(e.sprite.x-G.px,e.sprite.y-G.py)")
game_js=game_js.replace("this.doDeath()","doDeath()")
game_js=game_js.replace("#tutDots .dot.on{background:#3ef;box-shadow:0 0 8px #3ef}","#tutDots .dot.on{background:#3ef;box-shadow:0 0 8px #3ef}#tutorial{z-index:45}")
game_js=game_js.replace(".children.each(",".getChildren().forEach(")
game_js=game_js.replace("G.BATT_MAX","BATT_MAX")
game_js=game_js.replace("if(T.phase==='idle'){T.t-=dt;if(T.t<=0)","if(T.phase==='idle'){T.next-=dt;if(T.next<=0)")
game_js=game_js.replace("s.active=true;floatText(this,s.x,s.y,'充电'","s.active=true;G.respawn={x:s.x,y:s.y};floatText(this,s.x,s.y,'保存点已激活'")
game_js=game_js.replace("s.acc=(s.acc||0)+.25*dt;","s.acc=(s.acc||0)+.25*dt;G.charging=true;")
game_js=game_js.replace("BATT_MAX5","BATT_MAX")
game_js=game_js.replace("const d=G.diff,sv=","G.charging=false;const d=G.diff,sv=")
import re as _re
game_js=_re.sub(r"\.setTintFill\(([^)]+)\)",r".setTint(\1)",game_js)
for name in ["v16a.js","v16b.js","v16c.js","v16c2.js","v16d.js","v16d2.js","v16e.js"]:
    code = read(name)
    print(name, len(code))
    if code:
        game_js += "\n/* ===== " + name + " ===== */\n" + code + "\n"
game_js += "\nbootGame();\n"
open(os.path.join(W, "game.js"), "w", encoding="utf-8").write(game_js)

phaser = open(os.path.expanduser(
    "~/workspace/tools/game-frameworks/node_modules/phaser/dist/phaser-arcade-physics.min.js"),
    encoding="utf-8").read()
# guard against </script> inside lib (shouldn't exist)
assert "</script" not in phaser.lower(), "phaser contains closing script"
assert "</script" not in game_js.lower(), "game js contains closing script"

out = html.replace("<!--PHASER_JS-->", "<script>\n" + phaser + "\n</script>")
out = out.replace("<!--GAME_JS-->", "<script>\n" + game_js + "\n</script>")
assert "<!--PHASER_JS-->" not in out and "<!--GAME_JS-->" not in out
dest = os.path.expanduser("~/workspace/your_files/yu-dian/yu-dian-v16.html")
open(dest, "w", encoding="utf-8").write(out)
print("dest", dest, "bytes", len(out.encode()), "gzip", len(gzip.compress(out.encode())))
print("game_js chars", len(game_js), "lines", game_js.count("\n") + 1)
