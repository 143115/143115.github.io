(function () {
  try {
    if (typeof GameScene === 'undefined' || !GameScene || !GameScene.prototype) { return; }
    var proto = GameScene.prototype;
    var _origUpdateDarkness = proto.updateDarkness;
    proto.updateDarkness = function () {
      try {
        var rt = this && this.darkRT;
        if (rt && rt.visible !== false && typeof rt.setVisible === 'function') {
          rt.setVisible(false);
        }
      } catch (e) {}
      try {
        if (typeof _origUpdateDarkness === 'function') {
          return _origUpdateDarkness.apply(this, arguments);
        }
      } catch (e) {}
      return undefined;
    };
  } catch (e) {}
})();