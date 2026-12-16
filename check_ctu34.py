import json
import datetime

with open('litters.json') as f:
    raw = f.read()

# Extended JSON revival
def revive(key, value):
    if isinstance(value, dict):
        if '$oid' in value:
            return str(value['$oid'])
        if '$date' in value:
            dv = value['$date']
            if isinstance(dv, dict) and '$numberLong' in dv:
                return datetime.datetime.fromtimestamp(int(dv['$numberLong']) / 1000)
            return dv
        if '$numberInt' in value:
            return int(value['$numberInt'])
        if '$numberDouble' in value:
            return float(value['$numberDouble'])
    return value

data = json.loads(raw, object_hook=revive)

ctu34_id = '6987f87a27ce20c05433aede'

count = 0
planned_count = 0
with_mating = 0
notes_with_dates = 0

for l in data:
    cid = l.get('creatorId', {})
    cid_str = cid.get('$oid', '') if isinstance(cid, dict) else (cid or '')
    if cid_str != ctu34_id:
        continue
    count += 1
    is_planned = l.get('isPlanned', False)
    if is_planned:
        planned_count += 1
    mating_date = l.get('matingDate', '')
    if mating_date:
        with_mating += 1
    notes = l.get('notes', '') or ''
    if mating_date in notes or ('mating' in notes.lower() and len(notes) > 20):
        notes_with_dates += 1
    if count <= 5 or is_planned or mating_date:
        lid = l.get('litter_id_public', '?')
        sire = l.get('sirePrefixName', '')
        dam = l.get('damPrefixName', '')
        print(f"  {lid} {sire}×{dam} isPlanned={is_planned} matingDate={mating_date} notes={notes[:80]}")

print(f'\nTotal CTU34 litters: {count}')
print(f'CTU34 litters with isPlanned=true: {planned_count}')
print(f'CTU34 litters with matingDate set: {with_mating}')
print(f'CTU34 litters with dates in notes: {notes_with_dates}')