// Turns an iPhone photo (HEIC) into plain pixels for browsers that can't show it. libheif-js 1.23.7, unchanged (LGPL, see LICENSE).
importScripts('libheif.js');
var ready = Promise.resolve(typeof libheif === 'function' ? libheif() : libheif);
onmessage = function (event) {
  var id = event.data.id;
  ready.then(function (lib) {
    var image = new lib.HeifDecoder().decode(new Uint8Array(event.data.bytes))[0];
    if (!image) throw new Error('no image');
    var width = image.get_width(), height = image.get_height();
    image.display({ data: new Uint8ClampedArray(width * height * 4), width: width, height: height }, function (shown) {
      if (!shown) { postMessage({ id: id }); return; }
      postMessage({ id: id, width: width, height: height, pixels: shown.data.buffer }, [shown.data.buffer]);
    });
  }).catch(function () { postMessage({ id: id }); });
};
