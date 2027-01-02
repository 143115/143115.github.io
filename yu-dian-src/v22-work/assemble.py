import os,gzip,re
W=os.path.expanduser("~/workspace/yu-dian")
game=open(f"{W}/v21-work/game.js",encoding="utf-8").read()
# mechanical wiring: old version timers would overwrite V22.2
game=game.replace("G.version='v21'","G.version='v22.2'").replace("D.title='余电 v21 · 只剩5%电量'","D.title='余电 V22.2 · 只剩5%电量'").replace("document.title='余电 v21 · 只剩5%电量'","document.title='余电 V22.2 · 只剩5%电量'")
def seg(n):
    s=open(f"{W}/v22-work/out/{n}",encoding="utf-8").read().strip()
    s=re.sub(r"^```[a-zA-Z]*\s*\n","",s); s=re.sub(r"\n```\s*$","",s)
    return f"/* ===== {n} V22.2 ===== */\n"+s
assert game.rstrip().endswith("bootGame();")
import base64
from PIL import Image
import io
_im=Image.open(os.path.expanduser("~/workspace/user/media_library/image/exec-ce95be21-5009-451b-bab1-55361b858dc7.png")).convert("RGB").crop((540,0,1586,992)).resize((900,853))
_b=io.BytesIO();_im.save(_b,"WEBP",quality=78)
MENU_BG="data:image/webp;base64,"+base64.b64encode(_b.getvalue()).decode()
parts=[seg(n) for n in ["v22a.js","v22b.js","v22c.js","v22d.js","v22e.js","v22f.js","v22g1.js","v22g2.js","v22h.js","v22j1.js","v22i2.js","v22i3.js","v22j2.js","v22k.js","v22l1.js","v22l2a.js","v22l2b.js"]]
game=game.rstrip()[:-len("bootGame();")]+"\n".join(parts)+"\nbootGame();\n"
game=game.replace("__MENU_BG__",MENU_BG)
game=game.replace("window.__fxBurst=function(x,y,o){\no=o||{};","window.__fxBurst=function(x,y,o){\nif(x&&typeof x==='object'){o=x;x=o.x;y=o.y;}o=o||{};if(x==null)x=W/2;if(y==null)y=H/2;")
# mechanical wiring: particles setting boolean -> 低/中/高
game=game.replace("particles:true","particles:'中'").replace("['画面','video.particles','粒子效果','check']","['画面','video.particles','粒子特效',['select',['低','中','高']]]")
open(f"{W}/v22-work/game.js","w",encoding="utf-8").write(game)
html=open(f"{W}/v16-work/out/seg1.html",encoding="utf-8").read().strip()
html=re.sub(r"^```[a-zA-Z]*\s*\n","",html); html=re.sub(r"\n```\s*$","",html)
html=re.sub(r"余电 v[0-9.]+","余电 V22.2",html)
html=html.replace("<title>余电</title>","<title>余电 V22.2 · 只剩5%电量</title>")
phaser=open(os.path.expanduser("~/workspace/tools/game-frameworks/node_modules/phaser/dist/phaser-arcade-physics.min.js"),encoding="utf-8").read()
assert "</script" not in phaser.lower() and "</script" not in game.lower()
out=html.replace("<!--PHASER_JS-->","<script>\n"+phaser+"\n</script>").replace("<!--GAME_JS-->","<script>\n"+game+"\n</script>")
dest=os.path.expanduser("~/workspace/your_files/yu-dian/yu-dian-v22.2.html")
open(dest,"w",encoding="utf-8").write(out)
print(dest,len(out.encode()),"gzip",len(gzip.compress(out.encode())),"game_js",len(game))
