#!/usr/bin/env python3
"""Merge exact-package native smoke probes into a versioned compatibility report."""
import argparse, collections, hashlib, json, pathlib
ROOT=pathlib.Path(__file__).resolve().parents[2]
SCORE={'boot-audio':5,'boot-display':4,'boot-silent-pcm':3,'needs-manual':2,'probe-error':1,'timeout':1,'failed':0}
def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('--base',action='append',type=pathlib.Path,required=True);p.add_argument('--retry',action='append',type=pathlib.Path,default=[]);p.add_argument('--output',type=pathlib.Path,default=ROOT/'docs/firmware-compatibility.json');p.add_argument('--date',required=True);p.add_argument('--engine-commit',required=True);p.add_argument('--fallback-frost',action='store_true'); a=p.parse_args()
 cat=json.loads((ROOT/'web/firmwares.json').read_text()); rows=collections.defaultdict(list)
 for file in a.base+a.retry:
  for line in file.read_text().splitlines():
   v=json.loads(line);rows[v['id']].append(v)
 out=[]
 for f in cat['firmwares']:
  url=f.get('package') or f.get('installer') or None
  if a.fallback_frost and f['id']=='frost1' and f['version']=='0.6-beta':url='https://github.com/DoctorHobel/frost-1/releases/download/v0.6-beta/FROST-1-0.6-beta.fwsc'
  e={'id':f['id'],'name':f['name'],'version':f['version'],'packageUrl':url}
  tested=[x for x in rows[f['id']] if x['version']==f['version']]
  if tested:
   # Prefer sound over display, then the lower clock; do not combine different package hashes.
   primary=tested[0]['sha256'];tested=[x for x in tested if x['sha256']==primary]
   best=max(tested,key=lambda x:(SCORE.get(x['status'],-1),-x['clockMHz']))
   e.update(status=best['status'],sha256=primary,clockMHz=best['clockMHz'],probes=tested)
  else:e['status']='source-only' if f.get('byo') else 'download-error'
  out.append(e)
 counts=dict(collections.Counter(e['status'] for e in out)); report={'date':a.date,'engineCommit':a.engine_commit,'architecture':'native x86_64 JIT, full .fwsc boot path equivalent to Android; no audio playback or hardware attached','method':'3.5 emulated seconds at 160 MHz with key, MIDI, PLAY and master input; incomplete results retried for 4.5 seconds at 240 MHz. Best observed result at lowest clock. Short smoke only; not full real-time/device certification.','counts':counts,'entries':out}
 # Keep one entry per line so the checked-in report is compact and diffable.
 meta={k:v for k,v in report.items() if k!='entries'}; prefix=json.dumps(meta,indent=2,ensure_ascii=False).rstrip()[:-1].rstrip()
 a.output.write_text(prefix+',\n  \"entries\": [\n'+',\n'.join('    '+json.dumps(e,ensure_ascii=False,separators=(',',':')) for e in out)+'\n  ]\n}\n');print(counts)
if __name__=='__main__':main()
