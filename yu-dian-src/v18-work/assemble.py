import os,gzip,re
W=os.path.expanduser("~/workspace/yu-dian")
game=open(f"{W}/v17-work/game.js",encoding="utf-8").read()
seg="\n".join(f"/* ===== {n} ===== */\n"+re.sub(r"\n```\s*$","",re.sub(r"^```[a-zA-Z]*\s*\n","",open(f"{W}/v18-work/out/{n}",encoding="utf-8").read().strip())) for n in ["v18a.js","v18b.js","v18c.js","v18d.js","v18e.js"])
assert game.rstrip().endswith("bootGame();")
game=game.rstrip()[:-len("bootGame();")]+seg+"\nbootGame();\n"
open(f"{W}/v18-work/game.js","w",encoding="utf-8").write(game)
html=open(f"{W}/v16-work/out/seg1.html",encoding="utf-8").read().strip()
html=re.sub(r"^```[a-zA-Z]*\s*\n","",html); html=re.sub(r"\n```\s*$","",html)
phaser=open(os.path.expanduser("~/workspace/tools/game-frameworks/node_modules/phaser/dist/phaser-arcade-physics.min.js"),encoding="utf-8").read()
assert "</script" not in phaser.lower() and "</script" not in game.lower()
out=html.replace("<!--PHASER_JS-->","<script>\n"+phaser+"\n</script>").replace("<!--GAME_JS-->","<script>\n"+game+"\n</script>")
assert "<!--PHASER_JS-->" not in out and "<!--GAME_JS-->" not in out
dest=os.path.expanduser("~/workspace/your_files/yu-dian/yu-dian-v18.html")
open(dest,"w",encoding="utf-8").write(out)
print(dest,len(out.encode()),"gzip",len(gzip.compress(out.encode())),"game_js",len(game))
