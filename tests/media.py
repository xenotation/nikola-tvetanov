"""Enforce the same limit for direct Git commits as for editor uploads."""
from pathlib import Path

for path in Path('static/images').rglob('*'):
    if path.is_file() and path.stat().st_size > 1_500_000:
        raise SystemExit(f'{path} exceeds 1.5 MB. Resize or compress the file.')
