//! Headless compatibility probe for full FM-1 firmware packages. Uses the
//! same package boot, CPU/SoC, native JIT and dual-core path as Android.
//! No sound is written out and no physical device is ever accessed.
use fm1_core::{Bus, Cpu};
use fm1_soc::{machine, Board, Soc, RAM_BASE};
use std::time::Instant;
const RAM_SIZE: usize = 1 << 20;
const SCRIPT: &str = "200:pot:830,900:C4,900:m903c64,1500:C4^,1500:m803c00,1900:PLAY,2050:PLAY^,2500:E4,2700:E4^";
fn main() -> Result<(), String> {
    let args: Vec<_> = std::env::args().collect();
    let path = args.get(1).ok_or("usage: fm1-firmware-probe <package.fwsc> [mhz] [ms] [--interpreter]")?;
    let mhz = args.get(2).and_then(|v| v.parse::<u64>().ok()).unwrap_or(160);
    let target = args.get(3).and_then(|v| v.parse::<u64>().ok()).unwrap_or(3500);
    if !(60..=240).contains(&mhz) || !(1000..=20000).contains(&target) {return Err("invalid clock or duration".into());}
    let jit = !args.iter().any(|a| a == "--interpreter");
    let data = std::fs::read(path).map_err(|e| e.to_string())?;
    if data.len()<960 || data.len()>16*1024*1024 {return Err("invalid package size".into());}
    let stock = fm1_soc::stock_from_package(&data, None)?;
    if stock.board != Board::Fm1 {return Err("not an FM-1 board package".into());}
    let mut soc = Soc::new(RAM_SIZE, stock.xip);
    soc.periph.hz = mhz * 1_000_000;
    soc.periph.skip_idle = true;
    let mut cpu = Cpu::new(stock.entry);
    cpu.jit_on = jit;
    cpu.user = true;
    let params = RAM_BASE + 0x7fc00;
    soc.write32(params, params + 0x40);
    cpu.regs[0] = fm1_soc::stock_boot(&mut soc, &stock.flash, params, stock.board);
    fm1_soc::script::queue(&mut soc, SCRIPT);
    let mut cpu1 = None;
    let mut pending_tick = false;
    let start = Instant::now();
    while soc.periph.ms() < target {
        machine::run_dual(&mut cpu1, &mut soc, 20_000, RAM_SIZE, jit,
            |soc, k| machine::run_blocks(&mut cpu, soc, k, &mut pending_tick))?;
        if start.elapsed().as_secs() >= 90 {return Err("probe exceeded 90 s wall time".into());}
    }
    let frames = soc.periph.audio.len()/2;
    let peak = soc.periph.audio.iter().map(|v| i32::from(*v).abs()).max().unwrap_or(0);
    let audible = soc.periph.audio.iter().filter(|v| i32::from(**v).abs() >= 32).count();
    let sumsq = soc.periph.audio.iter().map(|v| f64::from(*v).powi(2)).sum::<f64>();
    let rms = if frames == 0 {0.0} else {(sumsq/(frames*2) as f64).sqrt()/32768.0};
    let lit = soc.lcd.fb.iter().filter(|&&v| v!=0).count();
    let first = soc.lcd.fb.first().copied().unwrap_or(0);
    let varied = soc.lcd.fb.iter().filter(|&&v| v!=first).count();
    let mut hash = 14695981039346656037u64;
    for &s in &soc.periph.audio {for b in s.to_le_bytes() {hash = (hash ^ u64::from(b)).wrapping_mul(1099511628211);}}
    println!("{{\"emulatedMs\":{},\"clockMHz\":{mhz},\"wallSeconds\":{:.4},\"pcmFrames\":{frames},\"audibleSamples\":{audible},\"peakS16\":{peak},\"rms\":{rms:.7},\"lcdLitPixels\":{lit},\"lcdVariedPixels\":{varied},\"lcdRevision\":{},\"resets\":{},\"pcmFnv64\":\"{hash:016x}\",\"jit\":{jit}}}", soc.periph.ms(),start.elapsed().as_secs_f64(),soc.lcd.revision,soc.resets);
    Ok(())
}
