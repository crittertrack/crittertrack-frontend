import json
import glob
import sys

log_files = sorted(glob.glob('logs.*.json'), reverse=True)
print(f"Found {len(log_files)} log files, showing most recent first:")
for lf in log_files[:5]:
    print(f"  {lf}")

# Collect all entries from the most recent log files
all_entries = []
for lf in log_files[:3]:  # just first 3
    with open(lf) as f:
        data = json.load(f)
    all_entries.extend(data)

print(f"\nTotal entries from first 3 files: {len(all_entries)}")
print(f"\nSearching for 'litter' in messages...\n")

count = 0
for entry in all_entries:
    msg = entry.get('message', '')
    if 'litter' in msg.lower():
        count += 1
        ts = entry.get('timestamp', '')
        svc = entry.get('service', '')[:8] if entry.get('service') else ''
        rep = entry.get('replica', '')[:8] if entry.get('replica') else ''
        deployment = entry.get('deployment', '')[:12] if entry.get('deployment') else ''
        print(f"[{ts}] {deployment} / {svc} / {rep}: {msg[:200]}")

if count == 0:
    print("No 'litter' entries found in the first 3 log files.")
    print("Searching for 'Litter' or 'mating'...")
    for entry in all_entries:
        msg = entry.get('message', '')
        if 'Litter' in msg or 'mating' in msg.lower() or 'mated' in msg.lower():
            count += 1
            ts = entry.get('timestamp', '')
            svc = entry.get('service', '')[:8] if entry.get('service') else ''
            rep = entry.get('replica', '')[:8] if entry.get('replica') else ''
            deployment = entry.get('deployment', '')[:12] if entry.get('deployment') else ''
            print(f"[{ts}] {deployment} / {svc} / {rep}: {msg[:200]}")

print(f"\nTotal matching entries: {count}")