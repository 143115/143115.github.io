import os,gzip,re
W=os.path.expanduser("~/workspace/yu-dian")
game=open(f"{W}/v20-work/game.js",encoding="utf-8").read()
# mechanical wiring edits (documented): lockdown reward cap/flash, lab attr names, heat cap, version
edits=[
 ("G.battery=Math.min(1,(G.battery||0)+0.8);","G.battery=Math.min(5,(G.battery||0)+0.8);"),
 ("if(typeof setBanner==='function')setBanner('🔓 封锁解除！电池 +80%');\n  if(typeof flashBurst==='function')flashBurst();",
  "if(typeof setBanner==='function')setBanner('🔓 封锁解除！电量 +0.8%');"),
 ("G.mods.atkMult=(G.mods.atkMult||1)*1.3;","G.mods.atk=(G.mods.atk||1)*1.3;G.mods.atkMult=1.3;"),
 ("G.mods.lightRangeMult=(G.mods.lightRangeMult||1)*1.4;","G.mods.lightRange=(G.mods.lightRange||1)*1.4;G.mods.lightRangeMult=1.4;"),
 ("G.mods.speedMult=(G.mods.speedMult||1)*1.2;","G.mods.speed=(G.mods.speed||1)*1.2;G.mods.speedMult=1.2;G._labSpeedApplied=true;"),
 ("if(G.labDebuff==='heat'){G.heat=Math.min(1,(G.heat||0)+0.06*dt);}",
  "if(G.labDebuff==='heat'){G.heat=Math.min(100,(G.heat||0)+2.5*dt);}"),
 ("G.version='v20'","G.version='v21'"),
 ("D.title='余电 v20 · 只剩5%电量'","D.title='余电 v21 · 只剩5%电量'"),
 ("if(G.level==5&&!b)spawnBossNow();","if(G.level==5&&!b&&!G.bossDefeated)spawnBossNow();"),
 ("var pick=list[Math.floor(Math.random()*list.length)];",
  "var pool=list.filter(function(e){return e.type!=='boss'&&findRoom(e.x,e.y)!==exitRoom;});if(!pool.length)return false;var pick=pool[Math.floor(Math.random()*pool.length)];"),
 ("if(G.state!=='play'||G.tutorial||G.level!==5||G.bossAlive||!G.enemies||!G.enemies.length)return;",
  "if(G.state!=='play'||G.tutorial||G.level!==5||G.bossAlive||G.bossDefeated||!G.enemies||!G.enemies.length)return;"),
 ("G.mods.atk=bA*(m.atk||1);G.mods.lightRange=bL*(m.light||1);",
  "G.mods.atk=bA*(m.atk||1)*((G.labBuff&&G.labBuff.buff==='atk')?1.3:1);G.mods.lightRange=bL*(m.light||1)*((G.labBuff&&G.labBuff.buff==='light')?1.4:1);"),
]
for a,b in edits:
    assert a in game, a
    game=game.replace(a,b)
def seg(n):
    s=open(f"{W}/v21-work/out/{n}",encoding="utf-8").read().strip()
    s=re.sub(r"^```[a-zA-Z]*\s*\n","",s); s=re.sub(r"\n```\s*$","",s)
    if n=="v21a.js":
        # wiring: lightRange multiplier + boss timing on game clock
        a="rng=[430,340,260][f]||430"
        assert a in s; s=s.replace(a,"rng=([430,340,260][f]||430)*((G.mods&&G.mods.lightRange)||1)")
        a="now=performance.now()"
        assert a in s; s=s.replace(a,"now=(G.v21Clock||0)*1000")
        a="ref.litT=lit?(ref.litT||0)+dt:Math.max(0,(ref.litT||0)-2*dt);"
        assert a in s; s=s.replace(a,"ref.shadowBlocked=!!(G.lightOn&&!los);ref.litT=lit?(ref.litT||0)+dt:(ref.shadowBlocked?0:Math.max(0,(ref.litT||0)-2*dt));")
        a="now>=(G.bossVulnUntil||0)"
        assert a in s; s=s.replace(a,"now>=(G.bossVulnUntil||0)*1000")
    if n=="v21a.js":
        a="window.__v21={enemyFix:true};if(G)G.v21={enemyFix:true};"
        assert a in s; s=s.replace(a,"window.__v21={enemyFix:true,enemyAI:fn};if(G)G.v21={enemyFix:true,enemyAI:fn};")
    if n=="v21c.js":
        # wiring: model shadowed G with GameScene; restore global G references
        s=s.replace("var G=window.GameScene;","var GS=window.GameScene;var G=window.G;")
        s=s.replace("G=sc.constructor;","GS=sc.constructor;")
        s=s.replace("if(G)window.GameScene=G;","if(GS)window.GameScene=GS;")
        s=s.replace("if(fn&&G&&G.prototype){if(G.prototype.enemyAI!==fn)G.prototype.enemyAI=fn;",
                    "if(fn&&GS&&GS.prototype){if(GS.prototype.enemyAI!==fn)GS.prototype.enemyAI=fn;")
    if n=="v21b1.js":
        a="if(ref===G.boss)"
        assert a in s; s=s.replace(a,"if(ref&&ref.type==='boss')")
        a="Math.hypot(G.boss.x-G.px,G.boss.y-G.py)<320"
        assert a in s; s=s.replace(a,"Math.hypot((G.boss.sprite?G.boss.sprite.x:G.boss.x)-G.px,(G.boss.sprite?G.boss.sprite.y:G.boss.y)-G.py)<320")
    if n=="v21b2.js":
        # wiring: labApply must only apply the rolled buff, not all three
        a="G.mods.atk=(1+0.15*(tl.shadow||0))*((pm&&pm.atk)||1)*1.3;G.mods.atkMult=1.3;"
        assert a in s; s=s.replace(a,"if(G.labBuff.buff==='atk'){G.mods.atk=(1+0.15*(tl.shadow||0))*((pm&&pm.atk)||1)*1.3;G.mods.atkMult=1.3;}")
        a="G.mods.lightRange=(1+0.15*(tl.flash||0))*((pm&&pm.light)||1)*1.4;G.mods.lightRangeMult=1.4;"
        assert a in s; s=s.replace(a,"if(G.labBuff.buff==='light'){G.mods.lightRange=(1+0.15*(tl.flash||0))*((pm&&pm.light)||1)*1.4;G.mods.lightRangeMult=1.4;}")
        a="G.mods.speedMult=1.2;if(!G._labSpeedApplied)"
        assert a in s; s=s.replace(a,"if(G.labBuff.buff==='speed'){G.mods.speedMult=1.2;}if(G.labBuff.buff==='speed'&&!G._labSpeedApplied)")
    return f"/* ===== {n} ===== */\n"+s
assert game.rstrip().endswith("bootGame();")
parts=[seg(n) for n in ["v21a.js","v21b1.js","v21b2.js","v21c.js"]]
game=game.rstrip()[:-len("bootGame();")]+"\n".join(parts)+"\nbootGame();\n"
open(f"{W}/v21-work/game.js","w",encoding="utf-8").write(game)
html=open(f"{W}/v16-work/out/seg1.html",encoding="utf-8").read().strip()
html=re.sub(r"^```[a-zA-Z]*\s*\n","",html); html=re.sub(r"\n```\s*$","",html)
for v in ["v19","v16","v18","v20"]:
    html=html.replace(f"余电 {v}","余电 v21")
phaser=open(os.path.expanduser("~/workspace/tools/game-frameworks/node_modules/phaser/dist/phaser-arcade-physics.min.js"),encoding="utf-8").read()
assert "</script" not in phaser.lower() and "</script" not in game.lower()
out=html.replace("<!--PHASER_JS-->","<script>\n"+phaser+"\n</script>").replace("<!--GAME_JS-->","<script>\n"+game+"\n</script>")
dest=os.path.expanduser("~/workspace/your_files/yu-dian/yu-dian-v21.html")
open(dest,"w",encoding="utf-8").write(out)
print(dest,len(out.encode()),"gzip",len(gzip.compress(out.encode())),"game_js",len(game))
