#!/bin/bash
# records all releases again with the current fingerprint builder, in four parts side by side, and compares with the old entries
cd "$(dirname "$0")/../.." || exit 1; rm -rf /tmp/rr; mkdir /tmp/rr; cp tools/puzzle-review-baselines.json /tmp/rr/old.json
python3 - <<'P'
import json
r=[x['commit'] for x in json.load(open('/tmp/rr/old.json'))['releases']]
for i in range(4): open(f'/tmp/rr/{i}','w').write(' '.join(r[i::4]))
P
for i in 0 1 2 3; do mkdir -p /tmp/rr/w$i; git worktree add -q --detach /tmp/rr/w$i/repo HEAD 2>/dev/null; cp tools/puzzle-review-build.cjs tools/puzzle-review-baselines.json /tmp/rr/w$i/repo/tools/; ln -sfn $PWD/tools/node_modules /tmp/rr/w$i/repo/tools/node_modules; (cd /tmp/rr/w$i/repo && node tools/puzzle-review-build.cjs $(cat /tmp/rr/$i) > /tmp/rr/log$i 2>&1; r=$?; echo "part $i $r"; [ $r = 0 ] || touch /tmp/rr/failed ) & done; wait
if [ -e /tmp/rr/failed ]; then echo "a part failed, nothing compared (a shallow clone needs: git fetch --unshallow):"; grep -h "Error:" /tmp/rr/log?; for i in 0 1 2 3; do git worktree remove --force /tmp/rr/w$i/repo; done; exit 1; fi
python3 - <<'P'
import json
old=json.load(open('/tmp/rr/old.json'));new={};gen=set()
for i in range(4):
    d=json.load(open(f'/tmp/rr/w{i}/repo/tools/puzzle-review-baselines.json'));gen.add(d['generatorSha256'])
    for r in d['releases']: new[r['commit']]=r
diff=[r['commit'][:8] for r in old['releases'] if new.get(r['commit'])!=r]
print('releases',len(new),'different',diff,'builder',gen)
if not diff and len(gen)==1:
    old['generatorSha256']=gen.pop();old['releases']=[new[r['commit']] for r in old['releases']]
    open('tools/puzzle-review-baselines.json','w').write(json.dumps(old,indent=2,ensure_ascii=False)+'\n');print('written')
P
for i in 0 1 2 3; do git worktree remove --force /tmp/rr/w$i/repo; done
