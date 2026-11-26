// Needs jQuery
// USE : FCanvas.init(targetWidth, targetHeight, continousWrap=true);

/* INCLUDE WITH jQuery
$.getScript('js/fcanvas.js', function() {
        FCanvas.init(1920, 1080);
});
//*/


var FCanvas = FCanvas || {};
FCanvas.modes={
    showAll: "SHOW_ALL",
    coverAll: "COVER_ALL",
    exactFit: "EXAT_FIT",
    noScale: "NO_SCALE"
}
FCanvas._targetWidth=1024;
FCanvas._targetHeight=768;
FCanvas._wWidth=0;
FCanvas._wHeight=0;
FCanvas._wrapper=undefined;
FCanvas._mode=FCanvas.modes.showAll;
FCanvas.resize=function(evt) { 
        if (FCanvas._wrapper==undefined) return;
        if (($(window).width()==FCanvas._wWidth) && ($(window).height()==FCanvas._wHeight)) return;
        FCanvas._wWidth=$(window).width();
        FCanvas._wHeight=$(window).height();
        FCanvas._wrapper.width(FCanvas._targetWidth);
        FCanvas._wrapper.height(FCanvas._targetHeight);
        var scalex=$(window).width()/FCanvas._targetWidth;
        var scaley=$(window).height()/FCanvas._targetHeight;
        var final_scalex=1, final_scaley=1;
        if (FCanvas._mode==FCanvas.modes.showAll) {
            final_scalex=final_scaley=Math.min(scalex,scaley);
        } else if (FCanvas._mode==FCanvas.modes.coverAll) {
            final_scalex=final_scaley=Math.max(scalex,scaley);
        } else if (FCanvas._mode==FCanvas.modes.exactFit) {
            final_scalex=scalex;
            final_scaley=scaley;
        }; // else final_scalex=final_scaley=1; // no scale
        FCanvas._wrapper.css({'-webkit-transform': 'scale(' + final_scalex + ',' + final_scaley + ')'});
        FCanvas._wrapper.offset({
            left: ($(window).width()-FCanvas._targetWidth*final_scalex)/2,
            top: ($(window).height()-FCanvas._targetHeight*final_scaley)/2
        });
    };
FCanvas.init=function(targetWidth,targetHeight,continuos,mode) {
    FCanvas._wrapper = $("body").wrapInner("<div/>");//.css({"background":"green"});
    if (targetWidth!=undefined) FCanvas._targetWidth=targetWidth;
    if (targetHeight!=undefined) FCanvas._targetHeight=targetHeight;
    if (continuos==undefined || continuos==true) $(window).resize(FCanvas.resize);
    if (mode!=undefined) FCanvas._mode=mode;
    FCanvas.resize();
};
