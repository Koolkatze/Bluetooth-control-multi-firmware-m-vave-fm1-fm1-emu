#include <stdint.h>
#include <stdio.h>
#include <assert.h>
#include <string.h>
#define TO_USB 1u
#define BH_CONTROLLER 3u
static uint32_t bh_top_signature, bh_key_signature, bh_intro_state;
static uint32_t clock_ms;
static int usb = 1;
static uint16_t cv_px[256], lcd[240*240];
static uint32_t last_ack, acks, blits;
static uint32_t plat_ms(void) {return clock_ms;}
static int plat_usb_midi_connected(void) {return usb;}
static uint16_t swap16(uint16_t c) {return (uint16_t)((c>>8)|(c<<8));}
static void lcd_fill(uint32_t x,uint32_t y,uint32_t w,uint32_t h,uint16_t c){
    assert(x==0 && y==0 && w==240 && h==240);
    for(uint32_t i=0;i<w*h;i++)lcd[i]=c;
}
static void cv_begin(uint32_t w,uint32_t h,uint16_t c){
    assert(w==16&&h==16); for(unsigned i=0;i<256;i++)cv_px[i]=c;
}
static void cv_blit(uint32_t x,uint32_t y){
    assert(x<=224&&y<=224); blits++;
    for(unsigned row=0;row<16;row++)for(unsigned col=0;col<16;col++)
        lcd[(y+row)*240+x+col]=swap16(cv_px[row*16+col]);
}
static uint32_t pkt3(uint32_t st,uint32_t cc,uint32_t val){
    assert(st==0xbf&&cc==103); return val;
}
static void plat_midi_send(uint32_t p,uint32_t to){assert(to==TO_USB);last_ack=p;acks++;}
#include "../tools/blackhole_mirror.inc"
int main(int argc,char **argv){
    assert(argc==2);FILE *f=fopen(argv[1],"rb");assert(f);
    unsigned char frame[642], raw[642];
    for(unsigned step=0;step<5;step++){
        int hi=fgetc(f),lo=fgetc(f); assert(hi>=0&&lo>=0);
        unsigned len=(unsigned)(hi*256+lo);assert(len<=sizeof frame);
        assert(fread(frame,1,len,f)==len);
        clock_ms+=10; assert(app_sysex(frame+1,len-2)==1); assert(last_ack==frame[5]);assert(acks==step+1);
        if(step==0) assert(bh_mirror_visible() && bh_intro_state==BH_CONTROLLER);
        if(step==1) {
            assert(blits==1);
            for(unsigned y=0;y<16;y++)for(unsigned x=0;x<16;x++)
                assert(lcd[y*240+x]==(uint16_t)(((y*16+x)*257u)^0xabcdu));
            memcpy(raw,frame,len);
            unsigned old=acks;
            assert(app_sysex(raw+1,len-3)==1);assert(acks==old&&blits==1); // truncated ignored
            raw[6]=127;raw[7]=127;
            assert(app_sysex(raw+1,len-2)==1);assert(acks==old&&blits==1); // invalid tile ignored
        }
        if(step==2) {
            assert(blits==2);
            for(unsigned y=224;y<240;y++)for(unsigned x=224;x<240;x++)assert(lcd[y*240+x]==0xf800);
        }
        if(step==4)assert(!bh_mirror_visible());
    }
    unsigned char start[]={0x7d,0x42,0x48,1,7};
    assert(app_sysex(start,sizeof start)); assert(bh_mirror_visible());
    clock_ms+=3001;assert(!bh_mirror_visible());
    assert(app_sysex(start,sizeof start));usb=0;assert(!bh_mirror_visible());
    fclose(f); puts("Blackhole C decoder: cross-language RGB565, bounds, ACKs and disconnect passed");return 0;
}
