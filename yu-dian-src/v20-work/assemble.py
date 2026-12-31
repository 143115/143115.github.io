import os,gzip,re
W=os.path.expanduser("~/workspace/yu-dian")
game=open(f"{W}/v19-work/game.js",encoding="utf-8").read()
# mechanical wiring edits (documented): emergency pin removal, restart only uses>0, flash hint
edits=[
 ("if(G.battery>0.1||G.battery<0.1)G.battery=0.1;","/*v20: emergency battery not pinned*/"),
 ("hint('电量不足（需>25%）')","hint('电量不足（需>0.25%）')"),
]
for a,b in edits:
    assert a in game, a
    game=game.replace(a,b)
# v19d save selection: skip exhausted saves for emergency restart
old="for(var i=0;i<sv.length;i++){if(!sv[i])continue;var d=dist(G.px,G.py,sv[i].x,sv[i].y);if(d<bd){bd=d;best=sv[i]}}"
assert old in game
game=game.replace(old,"for(var i=0;i<sv.length;i++){if(!sv[i]||!(sv[i].uses>0))continue;var d=dist(G.px,G.py,sv[i].x,sv[i].y);if(d<bd){bd=d;best=sv[i]}}")
game=game.replace("G.version='v19'","G.version='v20'")
def seg(n):
    s=open(f"{W}/v20-work/out/{n}",encoding="utf-8").read().strip()
    s=re.sub(r"^```[a-zA-Z]*\s*\n","",s); s=re.sub(r"\n```\s*$","",s)
    if n=="v20b1.js":
        old="if (S.lastFlashCd != null) G.flashCd = S.lastFlashCd;"
        assert old in s
        s=s.replace(old,"if (S.lastFlashCd != null) { G.flashCd = Math.max(G.flashCd||0, S.lastFlashCd); S.lastFlashCd = G.flashCd; }")
    return f"/* ===== {n} ===== */\n"+s
assert game.rstrip().endswith("bootGame();")
parts=[seg(n) for n in ["v20a.js","v20b1.js","v20b2.js","v20c.js","v20d.js","v20e1.js","v20e2.js","v20f1.js","v20f2.js","v20g.js","v20h.js","v20i.js","v20j.js"]]
game=game.rstrip()[:-len("bootGame();")]+"\n".join(parts)+"\nbootGame();\n"
open(f"{W}/v20-work/game.js","w",encoding="utf-8").write(game)
html=open(f"{W}/v16-work/out/seg1.html",encoding="utf-8").read().strip()
html=re.sub(r"^```[a-zA-Z]*\s*\n","",html); html=re.sub(r"\n```\s*$","",html)
html=html.replace("余电 v19","余电 v20").replace("余电 v16","余电 v20").replace("余电 v18","余电 v20")
phaser=open(os.path.expanduser("~/workspace/tools/game-frameworks/node_modules/phaser/dist/phaser-arcade-physics.min.js"),encoding="utf-8").read()
assert "</script" not in phaser.lower() and "</script" not in game.lower()
out=html.replace("<!--PHASER_JS-->","<script>\n"+phaser+"\n</script>").replace("<!--GAME_JS-->","<script>\n"+game+"\n</script>")
dest=os.path.expanduser("~/workspace/your_files/yu-dian/yu-dian-v20.html")
open(dest,"w",encoding="utf-8").write(out)
print(dest,len(out.encode()),"gzip",len(gzip.compress(out.encode())),"game_js",len(game))
