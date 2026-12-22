"""Run this after changing any .css or .js file:  python3 stamp-versions.py

It adds a short fingerprint of each file to the links in the pages, like flow.css?v=1a2b3c4d.
When a file changes, its link changes too, so returning visitors get the new file straight away
instead of an old saved copy mixed with the new page."""
import glob, hashlib, os, re

def link(m):
    path = m[2]
    if not os.path.exists(path):
        return m[0]
    return '%s"%s?v=%s"' % (m[1], path, hashlib.sha256(open(path, 'rb').read()).hexdigest()[:8])

for page in sorted(glob.glob('*.html')):
    with open(page, encoding='utf-8', newline='') as f:
        old = f.read()
    new = re.sub(r'((?:href|src)=)"([\w-]+\.(?:css|js))(?:\?v=\w+)?"', link, old)
    if new != old:
        with open(page, 'w', encoding='utf-8', newline='') as f:
            f.write(new)
        print('updated', page)
