#!/usr/bin/env python3
"""Assemble index.html from partials/*.html (sorted by filename)."""
import glob
parts = sorted(glob.glob('partials/*.html'))
open('index.html', 'w').write('\n'.join(open(p).read() for p in parts))
print('built index.html from', len(parts), 'partials')
