(function(){
  try{
    if (G._v18e) return;
    G._v18e = true;

    var v18e_resume = function(){
      try{ G.paused = false; }catch(e){}
      try{
        if (G.scene && G.scene.physics && G.scene.physics.world &&
            typeof G.scene.physics.world.resume === 'function'){
          G.scene.physics.world.resume();
        }
      }catch(e){}
      try{
        if (G.scene && G.scene.tweens && typeof G.scene.tweens.resumeAll === 'function'){
          G.scene.tweens.resumeAll();
        }
      }catch(e){}
      try{
        if (G.scene && G.scene.time){ G.scene.time.paused = false; }
      }catch(e){}
    };

    try{
      setInterval(function(){
        try{
          if (G.state && ['talent','wardrobe','win','dead'].indexOf(G.state) !== -1 &&
              G.scene && G.scene.player &&
              typeof G.scene.updateDarkness === 'function'){
            G.scene.updateDarkness();
            G.darkOverlayTick = (G.darkOverlayTick || 0) + 1;
          }
        }catch(e){}
      }, 120);
    }catch(e){}

    try{
      if (typeof startLevel === 'function'){
        var v18e_startLevel = startLevel;
        startLevel = function(){
          var v18e_ret;
          try{
            v18e_ret = v18e_startLevel.apply(this, arguments);
          }catch(e){
            throw e;
          }
          try{ v18e_resume(); }catch(e){}
          try{
            setTimeout(function(){
              try{ v18e_resume(); }catch(e){}
            }, 50);
          }catch(e){}
          return v18e_ret;
        };
        try{ window.startLevel = startLevel; }catch(e){}
      }
    }catch(e){}

  }catch(e){}
})();