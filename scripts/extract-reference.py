#!/usr/bin/env python3
"""Re-extracts content/reference/*.json from handoff/handoff.json."""
import json
d=json.load(open('handoff/handoff.json'))
cur=d['curriculum']
slim=[{k:v for k,v in x.items() if k!='blueprint'} for x in d['destinations']]
out={"schemaVersion":"1.0.0","source":"handoff/handoff.json (extracted; edit the handoff, then re-run scripts/extract-reference.py)",
"chapters":cur['chapters'],"stages":cur['stages'],"grammarPoints":cur['grammarPoints'],"destinations":slim,
"levels":d['jlpt_mapping']['levels'],"unlockRule":d['gamification']['unlockRule'],"adaptiveDifficulty":d['gamification']['adaptiveDifficulty'],
"professional":d['professional_japanese']}
json.dump(out,open('content/reference/curriculum.json','w'),ensure_ascii=False,indent=1)
json.dump({"schemaVersion":"1.0.0","blueprints":{x['id']:x['blueprint'] for x in d['destinations']}},open('content/reference/blueprints.json','w'),ensure_ascii=False,indent=1)
