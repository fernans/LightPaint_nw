// Mixing jQuery and Node.js code in the same file? Yes please!
//*
var dataPath=process.execPath;
dataPath=dataPath.substr(0,dataPath.lastIndexOf("\\"));
dataPath=dataPath.substr(0,dataPath.lastIndexOf("\\")+1)+"data\\";
console.log(dataPath);
//*/

// var config = require(dataPath+"config");
//var fs=require("fs");

/*
// FORCE show devtools to debug
var gui = require("nw.gui");
var win = gui.Window.get();
win.showDevTools();
//*/


var stageWidth=1280;
var stageHeight=960;

var videoWidth=1280;
var videoHeight=720;

var mirror=false;

var config=null;
var debug=false;

$(function() { 
    // FIRST: load config file
    var fs=require("fs");
    fs.readFile(dataPath+"config.json", 'utf8', function (err,data) {
        if (err) {
            return console.log(err);
        } else {
            data=JSON.parse(data);
            if (data) {
                config=data;
                console.log("config loaded")
                if (data.debug) {
                    debug=true;
                    // show devtools to debug
                    var gui = require("nw.gui");
                    var win = gui.Window.get();
                    win.showDevTools();
                }
                
                if (data.stageWidth!=undefined) stageWidth=data.stageWidth;
                if (data.stageHeight!=undefined) stageHeight=data.stageHeight;
                if (data.videoWidth!=undefined) videoWidth=data.videoWidth;
                if (data.videoHeight!=undefined) videoHeight=data.videoHeight;
                
                if (data.umbral!=undefined) umbral=data.umbral;
                if (data.decay!=undefined) decay=data.decay;
                if (data.multiplier!=undefined) multiplier=data.multiplier;
                if (data.showCamera!=undefined) showCamera=data.showCamera;
                
                if (data.mirror!=undefined) mirror=data.mirror;
                
                if (data.porCanal!=undefined) porCanal=data.porCanal;
                
                // aplicar width & height a la clase fullscreen
                $(".fullscreen").each(function(){
                    this.style.width=stageWidth+"px";
                    this.style.height=stageHeight+"px";
                });
                // aplicar mirror (a camara y canvas)
                if (mirror) $("#camara, #canvas").addClass("mirror");
            }
            preInit();
        }
    });
});

 
function preInit() {
    FCanvas.init(stageWidth, stageHeight, false, FCanvas.modes.exactFit);
    // 1920x1080 //pc:cub 1600x900
    init();    
};

// ---------------------------------------------

function saveConfig() {
    config.stageWidth=stageWidth;
    config.stageHeight=stageHeight;
    config.videoWidth=videoWidth;
    config.videoHeight=videoHeight;
    config.umbral=umbral;
    config.decay=decay;
    config.multiplier=multiplier;
    config.showCamera=($(cameraElement).is(':visible'));
    config.debug=debug;
    config.mirror=($(cameraElement).hasClass('mirror'));
    config.porCanal=porCanal;
    
    var fs=require("fs");
    fs.writeFile(dataPath+"config.json", JSON.stringify(config,null,4), 'utf8', function(){console.log("config saved");});
}

// ---------------------------------------------

var camStream=null;
var controlWindow=null;
var mainWindow=null;

var showCamera=false;
var cameraElement=null;

var cameraCanvas=null;
var cameraCanvasCtx=null;

var targetCanvas=null;
var targetCanvasCtx=null;
var targetData=null;

var qrmode=false;
var qrcode="";

var fps=0;
var fpsCount=0;


function init() {
    // share access to this window/nodejs/environment
    mainWindow=window;
    global.mainWindow=window;
    
    // iniciar camara
    navigator.getUserMedia = navigator.getUserMedia || navigator.webkitGetUserMedia || navigator.mozGetUserMedia || navigator.msGetUserMedia || navigator.oGetUserMedia;
    if (navigator.getUserMedia) {
        navigator.getUserMedia({
                                    video: {
                                        mandatory: {
                                          minWidth: videoWidth,
                                          minHeight: videoHeight
                                        }
                                    }
                                }, function(stream) {
            camStream=stream;
            cameraElement=$("#camara")[0];
            cameraElement.src=window.URL.createObjectURL(camStream);
            cameraElement.addEventListener("timeupdate",cameraLive);
            cameraElement.autoplay="true";
            
            targetCanvas=$("#canvas").get(0);
            targetCanvasCtx=targetCanvas.getContext("2d");
            
        },function(){console.log("no camara")});
    }
    
    if (!showCamera) $("#camara").hide();
    $("#ayuda img").hide();
    $("#flash").hide();
    
    $(document).keypress(keypress);
    $(document).keydown(keydown);
    
    setInterval(fpsDetect, 1000);
    
    updateInfo();
}

// --------------------------------------------- keydown
function keypress(e) {
    var char=String.fromCharCode(e.which);
    //console.log(e.which+" "+char);
    if (qrmode) {
        if (char=="@") {
            qrmode=false;
            //archivo=qrcode;
            // buscar parte final (delimitada por ?)
            var n=qrcode.lastIndexOf("/");
            if (n!=-1) {
                archivo = qrcode.substring(n+1);
                if (global.controlWindow) global.controlWindow._archivo[0].value=archivo;
                capturar();
            }
        } else {
            qrcode+=char;
        }
    } else {
        if (char=="@") {
            qrmode=true;
            qrcode="";
        }
    }
}

function keydown(e) {
    var char=String.fromCharCode(e.which);
    console.log(e.which+" "+char);
    if (qrmode) {
        // ignorar teclado
    } else {
        if(e.which>=48 && e.which<=57 && !e.ctrlKey && !e.altKey && !e.shiftKey) {
            // number pressed
            var guideToShow=e.which-48;
            mostrarGuia(guideToShow);
        }

        if (char.toLocaleLowerCase()=="c") {
            if (e.ctrlKey) {
                // abrir (cerrar) ventana de control
                if (controlWindow==null ||controlWindow.closed) {
                    var gui = require('nw.gui');
                    controlWindow = gui.Window.open ('control.html', {
                      position: 'center',
                      width: 550,
                      height: 400,
                      frame: true,
                      toolbar: false,
                      focus: true
                    });
                    // controlWindow=window.open("control.html","Light Paint Control","width:200, height:200");
                } else {
                    controlWindow.close(true);
                    controlWindow=null;
                }
            } else {
                // mostrar/ocultar vista de camara
                $(cameraElement).toggle();
                // actualizar en ControlPanel
                if (global.controlWindow) {
                    global.controlWindow._camera[0].checked=($(cameraElement).is(':visible'));
                    global.controlWindow._camera.button("refresh");
                }
            }
        }
        
        /*
        if (e.which==38) {//up
            var ref=$(".capa.letra").first();
            var alt=ref.css("top");
            alt=parseFloat(alt)-1;
            $(".capa.letra").css("top",alt+"%");
            updateInfo();
        }
        if (e.which==40) {//down
            var ref=$(".capa.letra").first();
            var alt=ref.css("top");
            alt=parseFloat(alt)+1;
            $(".capa.letra").css("top",alt+"%");
            updateInfo();
        }
        if (e.which==39) {//right
            var ref=$(".capa.letra").first();
            var tam=100*ref.width()/ref.parent().width();
            tam+=10;
            $(".capa.letra").width(tam+"%").height(tam+"%");
            updateInfo();
        }
        if (e.which==37) {//left
            var ref=$(".capa.letra").first();
            var tam=100*ref.width()/ref.parent().width();
            tam-=10;
            $(".capa.letra").width(tam+"%").height(tam+"%");
            updateInfo();
        }
        //*/
        
        if (char.toLocaleLowerCase()=="m") toggleMirror();

        if (e.which==8) {
            // borrar para borrar canvas
            vaciarImagen();
        }

        if (e.which==13) {
            capturar();
        }

        //if (e.altKey) console.log("ALT");
        //if (e.ctrlKey) console.log("CTRL");
        //if (e.shiftKey) console.log("SHIFT");

        if (e.which==27) {  // ESC = salir
            if (controlWindow) controlWindow.close();
            saveConfig();
            window.close();
        }
    }

}


function updateInfo() {
    var ref=$(".capa.letra").first();
    var tam=100*ref.width()/ref.parent().width();
    var alt=parseFloat(ref.css("top"));
    $("#coordenadas").html("Tamaño: "+tam+"%</br>Altura: "+alt+"%");
}

function vaciarImagen() {
    if (targetData!=null) {
        for (var i=0;i<targetData.data.length;i++) targetData.data[i]=0;
    }
}

var guiaMostrada=0;
function mostrarGuia(cual) {
    $("#ayuda img").hide();
    if (cual>0) $("#ayuda img:eq("+(cual-1)+")").show();
    guiaMostrada=cual;
}

function toggleMirror(set) {
    if (set!=undefined) {
        if (set) $("#camara, #canvas").addClass("mirror");
            else $("#camara, #canvas").removeClass("mirror");
    } else $("#camara, #canvas").toggleClass("mirror");
    // actualizar en ControlPanel
    if (global.controlWindow) {
        global.controlWindow._mirror[0].checked=($(cameraElement).hasClass('mirror'));
        global.controlWindow._mirror.button("refresh");
    }
}


function fpsDetect() {
    fps=fpsCount;
    fpsCount=0;
    if (global.controlWindow) {
        global.controlWindow._fps.text(fps);
    }
}


// --------------------------------------------- camera process

function cameraLive() {
    cameraElement.removeEventListener("timeupdate",cameraLive);
    
            // aplicar tamaño al canvas, para que coincida con camara
            //$("#canvas").width(cameraElement.videoWidth);
    
    procesar();
}


var umbral=64;
var decay=1;
var decayAcum=0;
var multiplier=1;
var porCanal=false;
function procesar() {
    if (cameraCanvas==null) {
            cameraCanvas= document.createElement("canvas");
            cameraCanvas.width=cameraElement.videoWidth;
            cameraCanvas.height=cameraElement.videoHeight;
            cameraCanvasCtx=cameraCanvas.getContext("2d");
        console.log("cameraCanvas: "+cameraCanvas.width+" x "+cameraCanvas.height);
        
            targetCanvas.width=cameraCanvas.width;
            targetCanvas.height=cameraCanvas.height;
        console.log("targetCanvas: "+targetCanvas.width+" x "+targetCanvas.height);
    }

    if (targetData==null) {
        targetData = targetCanvasCtx.getImageData(0,0, targetCanvas.width, targetCanvas.height);
    }
    
    if (cameraElement!=null && cameraCanvas!=null && cameraCanvasCtx!=null && targetCanvasCtx!=null && targetData!=null) {
        // copy cameraElement frame into cameraCanvas
 cameraCanvasCtx.drawImage(cameraElement,0,0,cameraElement.videoWidth,cameraElement.videoHeight,0,0,cameraCanvas.width, cameraCanvas.height);
        var cameraData = cameraCanvasCtx.getImageData(0,0, cameraCanvas.width, cameraCanvas.height);
        
        // get data for canvas (composite)
        // (already on targetData)
        
        // loop and process
        //console.log("procesando...");
        decayAcum+=decay;
        for (var y=0;y<targetCanvas.height;y++) {
            for (var x=0;x<targetCanvas.width;x++) {
                var index=((y*targetCanvas.width)+x)*4;
                var camLevel=(cameraData.data[index]+cameraData.data[index+1]+cameraData.data[index+2])/3;
                var alfa=0;
                for (var offset=0;offset<3;offset++) {
                    var canvasLevel=targetData.data[index+offset];
                    
                    if (porCanal) camLevel=cameraData.data[index+offset];
                    
                    if (camLevel>umbral) {  // si supera el umbral
                        canvasLevel+=((cameraData.data[index+offset]-umbral)*multiplier);
                    }
                    if (decay>1) {
                        canvasLevel-=decay;
                    } else {
                        if (decayAcum>=1) canvasLevel--;
                    }
                    targetData.data[index+offset]=canvasLevel;
                    alfa+=canvasLevel;
                }
                targetData.data[index+3]=255;   //(alfa/3);
            }
        }
        while (decayAcum>=1) decayAcum-=1;
        
        // set data back to canvas
        targetCanvasCtx.putImageData(targetData,0,0);
    }
    // procesar segun FrameRate del sistema (a lo mas que se pueda) (se para si se oculta la ventana)
    fpsCount++;
    window.requestAnimationFrame(procesar);
}

// --------------------------------------------- image capture
var archivo="demo.jpg";
function capturar() {
    console.log("capturando como: "+archivo);
    // via capture screen
    
    //win.capturePage(function(base64string){
        // do something with the base64string
    var gui = require('nw.gui');
    var win = gui.Window.get();
    
    var camaraPreVisible=$(cameraElement).is(':visible');
    $(cameraElement).hide();
    //$("#ayuda").hide();
    
    setTimeout(function(){
        win.capturePage(function(buf){
            var now = new Date();
            var timestamp=""+pad(now.getFullYear())+pad(now.getMonth()+1)+pad(now.getDate());
            timestamp+=""+pad(now.getHours())+pad(now.getMinutes())+pad(now.getSeconds());
            var letras=["e","e","n","d","e","s","a"];

            var fs=require("fs");
            try {
                fs.mkdir(dataPath+"output"); // asegurarse carpeta destino
            } catch(e) {
                // do nothing
            };
            fs.writeFile(dataPath+"output/"+timestamp+"_"+archivo+"_"+letras[guiaMostrada]+".png", buf);
            console.log("imagen guardada");
            $("#ayuda").show();
            if (camaraPreVisible) $(cameraElement).show();
        }, { format : 'png', datatype : 'buffer'} );
        
        // flash effect
        $("#flash").fadeIn(50).fadeOut(400);
    },100);
}

function pad(valor, digits) {
    if (!valor) return valor;
    valor=""+valor;
    if (!digits) digits=2;
    while (valor.length<digits) valor="0"+valor;
    return valor;
}

