"""Package source and assets, excluding dependencies, caches and generated QA output."""
import argparse
import hashlib
from pathlib import Path
import zipfile

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--output', type=Path, default=root.parent / 'module-2-app-handoff.zip')
args = parser.parse_args()
output = args.output.resolve()
baselines = {'module1-live-metrics.json', 'module1-card-metrics.json', 'module1-hashes.json', 'shared-source-hashes.json', 'asset-manifest.json', 'handoff-verification.json'}
skip = {'node_modules', 'dist', '.vite', '.git', '__pycache__'}
with zipfile.ZipFile(output, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=6) as archive:
    for file in sorted(root.rglob('*')):
        rel = file.relative_to(root)
        if any(part in skip for part in rel.parts) or file.is_symlink() or not file.is_file():
            continue
        if file.name == '.DS_Store' or file.suffix == '.pyc' or file.resolve() == output:
            continue
        if rel.parts[0] == 'reference' and (len(rel.parts) != 2 or file.name not in baselines):
            continue
        if rel.as_posix() == 'tools/prepare.py':
            continue  # Historical one-off import script; requires original authoring folders.
        archive.write(file, Path('module-2-app') / rel)
with zipfile.ZipFile(output) as archive:
    assert archive.testzip() is None, 'Archive integrity check failed'
digest = hashlib.sha256(output.read_bytes()).hexdigest()
output.with_suffix('.zip.sha256').write_text(f'{digest}  {output.name}\n')
print(f'Created {output} ({output.stat().st_size / 1024 / 1024:.1f} MB); archive integrity passed.')
