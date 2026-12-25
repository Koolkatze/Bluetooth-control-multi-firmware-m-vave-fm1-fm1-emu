package com.koolkatze.fm1offline;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/** Simulated USB-MIDI device, no flash. Test lost/late packets, retries and final phase. */
public final class Fm1OtaTransferTest {
    static void check(boolean ok, String what) { if (!ok) throw new AssertionError(what); }
    static final class Fake implements Fm1OtaTransfer.Link, Fm1OtaTransfer.Clock {
        long now; boolean connected = true; boolean spam;
        ArrayDeque<byte[]> frames = new ArrayDeque<>();
        List<byte[]> replies = new ArrayList<>();
        long delayUntil;
        public long now(){ return now; }
        public void pause(long millis){ now += millis; }
        public boolean connected(){ return connected; }
        public void send(byte[] data){ replies.add(data); }
        public byte[] read(long ms) {
            if (now < delayUntil) { now += ms; return null; }
            if (!frames.isEmpty()) return frames.removeFirst();
            now += ms;
            if (spam) return new byte[]{(byte)0xf0,0x01,(byte)0xf7};
            return null;
        }
    }
    static byte[] request(long address, int len, int flags) {
        byte[] raw = new byte[8];
        raw[0] = (byte)flags;
        for (int i=0;i<4;i++) raw[1+i]=(byte)(address >>> (i*8));
        for (int i=0;i<3;i++) raw[5+i]=(byte)(len >>> (i*8));
        return Fm1OtaProtocol.frame(0x30, raw);
    }
    public static void main(String[] args) throws Exception {
        byte[] image = new byte[1024];
        for (int i=0;i<image.length;i++) image[i]=(byte)(i*11+19);
        Fake link=new Fake();
        link.delayUntil=15_500;
        link.frames.add(request(0,512,3));
        link.frames.add(request(0,512,3)); // lost reply: device asks for identical bytes
        link.frames.add(request(512,512,5));
        link.frames.add(request(Fm1OtaProtocol.FINISH_CHECK,8,7));
        Fm1OtaTransfer.Stats stats=Fm1OtaTransfer.serve(link,image,Fm1OtaProtocol.FINISH_CHECK,22_000,link,null);
        check(stats.served==3&&stats.repeated==1,"late and repeated requests");
        check(Arrays.equals(link.replies.get(0),link.replies.get(1)),"repeat is idempotent");
        byte[] end=Fm1OtaProtocol.decode(link.replies.get(3));
        check(end[6]==0&&new String(end,14,7,java.nio.charset.StandardCharsets.US_ASCII).equals("success"),"finish uses flag zero");
        check(Arrays.equals(Arrays.copyOfRange(Fm1OtaProtocol.decode(link.replies.get(2)),14,526),Arrays.copyOfRange(image,512,1024)),"second block exact");
        Fake spam=new Fake(); spam.spam=true;
        try { Fm1OtaTransfer.serve(spam,image,Fm1OtaProtocol.FINISH_CHECK,22000,spam,null);throw new AssertionError("invalid traffic hid idle timeout"); }
        catch(Fm1OtaTransfer.InterruptedTransfer good){check(good.stats.served==0&&good.stats.ignored>0,"invalid traffic counted");}
        Fake disconnected=new Fake(); disconnected.connected=false;
        try { Fm1OtaTransfer.serve(disconnected,image,Fm1OtaProtocol.FINISH_WRITE,180000,disconnected,null);throw new AssertionError("disconnect ignored"); }
        catch(Fm1OtaTransfer.InterruptedTransfer good){check(disconnected.now<1000,"disconnection aborts promptly");}
        for(long address:new long[]{1023,Fm1OtaProtocol.FINISH_WRITE}){
            Fake wrong=new Fake(); wrong.frames.add(request(address,512,0));
            try{Fm1OtaTransfer.serve(wrong,image,Fm1OtaProtocol.FINISH_CHECK,22000,wrong,null);throw new AssertionError("invalid phase/bounds accepted");}
            catch(Fm1OtaTransfer.InterruptedTransfer good){check(wrong.replies.isEmpty(),"no reply to wrong phase or out of bounds");}
        }
        Fake write=new Fake();
        write.frames.add(request(0,512,0));
        write.frames.add(request(Fm1OtaProtocol.FINISH_WRITE,8,1));
        check(Fm1OtaTransfer.serve(write,image,Fm1OtaProtocol.FINISH_WRITE,180000,write,null).served==1,"direct loader write");
        System.out.println("OTA transfer: late/repeated blocks, exact bytes, final flags, bounds, disconnect and invalid traffic passed");
    }
}
