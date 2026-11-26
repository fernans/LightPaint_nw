#include "AppWindow.h"

#include <stdio.h>
#include <stdlib.h>

#include <AR/gsub.h>
#include <AR/video.h>
#include <AR/param.h>

#define MIN(a,b) ((a<b)?a:b)
#define MAX(a,b) ((a>b)?a:b)
#define CLAMP(a,b,c) ((a<b)?b:((a>c)?c:a))

//C:\Archivos de programa\fltk-1.1.10\include
//C:\Archivos de programa\fltk-1.1.10\lib

/**************************************************  GENERAL ********************************************/

AppWindow::AppWindow(const char* label=0) :
Fl_Window(320,180,label),
slLevel(65,35,245,20),
lbLevel(10,35,50,20,"Level"),
slMultiplier(65, 60, 245, 20),
lbMultiplier(10, 60, 50, 20, "Multipl"),
slDecay(65,85,245,20),
lbDecay(10,85,50,20,"Decay"),
exit_button(260,10,50,20,"exit"),
fullscreen_button(120,10,80,20,"fullscreen"),
clear_button(10,10,50,20,"clear"),
showCamera_checkbutton(150,108,80,20,"showCam"),
slContrast(65,130,245,20),
lbContrast(10,130,50,20,"Contrast"),
slBright(65,155,245,20),
lbBright(10,155,50,20,"Bright")

    /*
    intinput(10,10,100,20),
    copy_button(110,10,100,20,"copy to slider"),
    slider(10,35,300,20),
    down_button(50,60,50,20,"down"),
    up_button(150,60,50,20,"up"),
    //*/
{
    demoMode=false;
    #ifdef DEMO_MODE
        demoMode=true;
    #endif
    demoX=0; demoY=0;
    demoTiempo=25*5;
    demoContador=0;
    demoW=22; demoH=7;
    unsigned char patron[]={0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,
                            0,1,1,1,0,0,1,1,1,1,0,1,0,0,0,1,0,0,1,1,0,0,
                            0,1,0,0,1,0,1,0,0,0,0,1,1,0,1,1,0,1,0,0,1,0,
                            0,1,0,0,1,0,1,1,1,0,0,1,0,1,0,1,0,1,0,0,1,0,
                            0,1,0,0,1,0,1,0,0,0,0,1,0,0,0,1,0,1,0,0,1,0,
                            0,1,1,1,0,0,1,1,1,1,0,1,0,0,0,1,0,0,1,1,0,0,
                            0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0
                            };
    demoImg=new unsigned char[sizeof(patron)];
    memcpy(demoImg, patron, sizeof(patron));


    std::cout << "inicio..." << std::endl;
    InitFLTK();
    //std::cout << "tras fltk" << std::endl;
    InitShiva();
    //std::cout << "tras shiva" << std::endl;
    InitAR();
    //std::cout << "tras ar" << std::endl;
    Fl::add_timeout(1.0, callback, this);
    S3DClient_InstallCurrentUserEventHook( "aiMain", "onSwapShowCam", shivaSwapShowCam, this );
    S3DClient_InstallCurrentUserEventHook( "aiMain", "onClear", shivaClear, this );
    S3DClient_InstallCurrentUserEventHook( "aiMain", "onExit", shivaExit, this );
    S3DClient_InstallCurrentUserEventHook( "aiMain", "onReady", shivaReady, this);
}

AppWindow::~AppWindow() {
    EndShiva();
    EndAR();
}

/************************* ShivaHooks ***************************/
void AppWindow::shivaSwapShowCam( unsigned char _iArgumentCount, const void *_pArguments, void *_pUserData ) {
    AppWindow* _THIS=(AppWindow*)_pUserData;
    _THIS->showcam=!_THIS->showcam;
    _THIS->showCamera_checkbutton.value((_THIS->showcam)?true:false);
}

void AppWindow::shivaClear( unsigned char _iArgumentCount, const void *_pArguments, void *_pUserData ) {
    AppWindow* _THIS=(AppWindow*)_pUserData;
    _THIS->clear_callbak(NULL, _pUserData);
}

void AppWindow::shivaExit( unsigned char _iArgumentCount, const void *_pArguments, void *_pUserData ) {
    AppWindow* _THIS=(AppWindow*)_pUserData;
    S3DClient_SetFullscreen(false);
    //_THIS->fullscreen_callback(NULL, _pUserData);
}

void AppWindow::shivaReady( unsigned char _iArgumentCount, const void *_pArguments, void *_pUserData ) {
    AppWindow* _THIS=(AppWindow*)_pUserData;
    // Shiva está listo...
    // informarle del tamaño de camara (para que ajuste la escala y posicion de la textura)
    S3DX::AIVariable valores[2];
    valores[0].SetNumberValue(_THIS->xsize);
    valores[1].SetNumberValue(_THIS->ysize);
    S3DClient_SendEventToCurrentUser("aiMain","onSetSize",2,valores);

}


/***********************************************  FLTK  **********************************************/
void AppWindow::InitFLTK() {
        /*
    copy_button.callback(copy_callback,this);
    down_button.callback(down_callback,this);
    up_button.callback(up_callback,this);
    slider.callback(slider_callback,this);
    slider.type(FL_HOR_FILL_SLIDER);
    slider.range(-10,10);
    slider.step(1);
    slider.value(0);
    //*/

    level=200;
    slLevel.type(FL_HOR_FILL_SLIDER);
    slLevel.range(0,255);
    slLevel.step(1);
    slLevel.value(level);

    decay=1;
    decayAcum=0;
    slDecay.type(FL_HOR_FILL_SLIDER);
    slDecay.range(0,2);
    slDecay.step(0.1);
    slDecay.value(decay);

    multiplier=1;
    slMultiplier.type(FL_HOR_FILL_SLIDER);
    slMultiplier.range(1,10);
    slMultiplier.step(0.1);
    slMultiplier.value(multiplier);

    bright=0;
    slBright.type(FL_HOR_FILL_SLIDER);
    slBright.range(-255,255);
    slBright.step(1);
    slBright.value(bright);

    contrast=1;
    slContrast.type(FL_HOR_FILL_SLIDER);
    slContrast.range(-10,10);
    slContrast.step(0.1);
    slContrast.value(0);

    showcam=false;
    showCamera_checkbutton.value(0);

    slLevel.callback(slLevel_callback,this);
    slDecay.callback(slDecay_callback,this);
    clear_button.callback(clear_callbak,this);
    fullscreen_button.callback(fullscreen_callback,this);
    showCamera_checkbutton.callback(showcam_callback,this);
    exit_button.callback(exit_callback,this);
    slMultiplier.callback(slMultiplier_callback,this);
    slBright.callback(slBright_callback,this);
    slContrast.callback(slContrast_callback,this);
    end();
}

/***********************************************  SHIVA **********************************************/

void AppWindow::InitShiva() {
    if ( S3DClient_LoadDLL ( ) ) {
        if (S3DClient_Init ( "." )) {
            S3DClient_SetFullscreen( true ) ;
            S3DClient_SetClientType( S3DClient_Type_StandAlone ) ;
            //S3DClient_InstallCurrentUserEventHook( "TEST_SDK", "onMouseMove", MyMouseMoveCallback, NULL );
            //S3DClient_LoadPack( NULL, NULL, NULL );
            //S3DClient_LoadPack( "file://S3DStartup.stk","file://main.stk", NULL); // "file://TEST_SDK.stk", NULL);
            S3DClient_LoadPack( "file://main.stk",NULL, NULL); // "file://TEST_SDK.stk", NULL);
            std::cout << "Shiva DLL instalada\n";
            S3DClient_SetGraphicContainer( NULL, 0,0, 640,480);
            S3DClient_SetInputContainer( NULL, 0,0, 640,480);
        } else std::cout << "Error shivaINIT\n";
    } else std::cout << "Error shivaDLL\n";
}

void AppWindow::EndShiva() {
    // -SHIVA- desinstalar DLL
    S3DClient_Shutdown  ( ) ;
    S3DClient_FreeDLL   ( ) ;
}

void AppWindow::PaintShiva()
{
    try {
        //std::cout << "(";
        //std::cout <<
        S3DClient_RunOneFrame();
        //std::cout << ")" << std::endl;
    } catch(int e) {std::cout<<"e"<<std::endl;}
}



/***********************************************  AR TOOLKIT **********************************************/


void AppWindow::InitAR()
{
    //////////////////////////////////// config
    char vconf[] = "Data/Fer_camera.xml"; //"Data\\WDM_camera_flipV.xml";
    ///////////////////////////////////////////////

    /* open the video path */
    if( arVideoOpen( vconf ) < 0 ) exit(0);
    /* find the size of the window */
    if( arVideoInqSize(&xsize, &ysize) < 0 ) exit(0);
    printf("Image size (x,y) = (%d,%d)\n", xsize, ysize);

    //crear imagen de buffer
    buffer=(ARUint8*)malloc(xsize*ysize*4);
    clearBuf();

    arVideoCapStart();
}

void AppWindow::clearBuf() {
    memset(buffer,0,xsize*ysize*4);
}

void AppWindow::UpdateAR() {
    ARUint8         *dataPtr;

    /* grab a vide frame */
    if( (dataPtr = (ARUint8 *)arVideoGetImage()) == NULL ) {
        arUtilSleep(2);
        return;
    }

    ////////// TENEMOS IMAGEN

    decayAcum+=decay;
    //procesar imagen... sumando a buffer
    int r,g,b,a,l;
    ARUint8* tbuf=buffer;
    ARUint8* timg=dataPtr;
    for (int y=0;y<ysize;y++)
        for (int x=0;x<xsize;x++)
            for (int c=0;c<4;c++) {
                if (c!=3) {
                    //imagen entrante
                    l=*timg;
                    //buffer
                    b=*tbuf;
                    //subir si supera el umbral (level)
                    if (l>level) {
                        l-=level;
                        b+=(int)(l*multiplier);
                    }
                    //caida por decay
                    if (decay>=1) {
                        b-=(int)decay;
                    } else {
                        if (decayAcum>=1) b-=1;
                    }
                    //guardara resultado
                    *tbuf=CLAMP(b,0,255);
                }
                //avanzar punteros
                tbuf++; timg++;
            }
    while (decayAcum>=1) decayAcum-=1;
    //*
    // ----------------- MANDAR IMAGEN A SHIVA -------------------
    unsigned int h;
    ARUint8  *img=buffer;
    ARUint8  *cam=dataPtr;
    h=S3DClient_GetPixelMapHandle("pmFondo");
    if (h>0) {
        //std::cout << "antes de LockPixelMap"<< std::endl;
        S3DClient_LockPixelMap(h);
        for (int y=0;y<ysize;y++)
            for (int x=(xsize-1);x>=0;x--) {
                a=255;
                b=img[0];
                g=img[1];
                r=img[2];

                if (showcam) {
                    b+=(int)(cam[0]*contrast+bright);
                    g+=(int)(cam[1]*contrast+bright);
                    r+=(int)(cam[2]*contrast+bright);
                }
                b=CLAMP(b,0,255);
                g=CLAMP(g,0,255);
                r=CLAMP(r,0,255);

                S3DClient_SetPixelMapPixel(h,x,y,r,g,b,a);
                img+=4;
                cam+=4;
            }

        // DEMO
        if (demoMode) pintarDemo(h);
        S3DClient_UnlockPixelMap(h);
        //std::cout << "tras LockPixelMap"<< std::endl;
    }

    /////////// IR PIDIENDO SIGUIENTE FRAME
    arVideoCapNext();
}

void AppWindow::EndAR()
{
    arVideoCapStop();
    arVideoClose();
}

void AppWindow::pintarDemo(unsigned int h) {
    if (demoContador==0) {
        demoContador=demoTiempo;
        demoX=(xsize*rand()/RAND_MAX);
        demoY=(ysize*rand()/RAND_MAX);
    }
    unsigned char val;
    int ps=6;
    for (int y=0;y<demoH;y++)
        for (int x=0;x<demoW;x++) {
            val=demoImg[(demoH-1-y)*demoW+x]*255;
            for (int px=0;px<ps;px++)
                for (int py=0;py<ps;py++)
                    if (((x*ps)+px+demoX)<xsize) S3DClient_SetPixelMapPixel(h,(x*ps)+px+demoX,(y*ps)+py+demoY,val,val,val,255);
        }
    demoContador--;
}


