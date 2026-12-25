#!/usr/bin/env python3
"""Probe downloaded full packages, using the native emulator at 160 MHz.

Usage: probe_catalog.py <probe-binary> <package-directory> <report-jsonl> [--jobs N] [--mhz MHz] [--ms MS]
No audio is exported, no firmware is flashed. A pass is a short boot/input
smoke test, not a full hardware or musical feature validation.
"""
import argparse, concurrent.futures, hashlib, json, pathlib, subprocess, time

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('probe', type=pathlib.Path); p.add_argument('packages', type=pathlib.Path); p.add_argument('report', type=pathlib.Path)
    p.add_argument('--jobs', type=int, default=4); p.add_argument('--mhz', type=int, default=160); p.add_argument('--ms', type=int, default=3500)
    p.add_argument('--interpreter', action='store_true'); p.add_argument('ids', nargs='*')
    a=p.parse_intermixed_args(); cat=json.loads((pathlib.Path(__file__).resolve().parents[2]/'web/firmwares.json').read_text())['firmwares']
    todo=[f for f in cat if (not a.ids or f['id'] in a.ids) and (a.packages/(f['id']+'.fwsc')).is_file()]
    def probe(f):
        file=a.packages/(f['id']+'.fwsc'); sha=hashlib.sha256(file.read_bytes()).hexdigest()
        base={'id':f['id'],'version':f['version'],'sha256':sha,'clockMHz':a.mhz,'requestedMs':a.ms,'jit':not a.interpreter}
        try:
            r=subprocess.run([str(a.probe.resolve()),str(file.resolve()),str(a.mhz),str(a.ms)]+(['--interpreter'] if a.interpreter else []),capture_output=True,text=True,timeout=100)
            if r.returncode:return {**base,'status':'failed','error':r.stderr.strip()[-600:] or f'exit {r.returncode}'}
            v=json.loads(r.stdout.splitlines()[-1]); base.update(v)
            if v['emulatedMs']<a.ms: status='failed'
            elif v['resets']>2: status='needs-manual'
            elif v['pcmFrames']>=44100 and v['audibleSamples']>=128:status='boot-audio'
            elif v['lcdRevision'] and v['lcdVariedPixels']>=64:status='boot-display'
            elif v['pcmFrames']>=44100:status='boot-silent-pcm'
            else:status='needs-manual'
            return {**base,'status':status}
        except subprocess.TimeoutExpired:return {**base,'status':'timeout'}
        except (ValueError,OSError) as exc:return {**base,'status':'probe-error','error':str(exc)}
    with concurrent.futures.ThreadPoolExecutor(max_workers=a.jobs) as pool, a.report.open('w',encoding='utf-8',buffering=1) as log:
        jobs={pool.submit(probe,f): f['id'] for f in todo}
        for n,f in enumerate(concurrent.futures.as_completed(jobs),1):
            r=f.result();log.write(json.dumps(r,ensure_ascii=False)+'\n')
            if n%10==0 or n==len(todo):print(f'{n}/{len(todo)} probes complete',flush=True)
if __name__=='__main__':main()
