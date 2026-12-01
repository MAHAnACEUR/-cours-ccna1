from pathlib import Path
import subprocess, shutil, html
root = Path(__file__).resolve().parents[1]
out = root / 'dist'
out.mkdir(exist_ok=True)
shutil.copytree(root/'assets',out/'assets',dirs_exist_ok=True)
pages = [root/'index.md', *sorted((root/'cours').glob('*.md'))]
nav = ''.join(f'<a href="{p.stem}.html">{html.escape(p.read_text(encoding="utf-8").splitlines()[0].lstrip("# "))}</a>' for p in pages)
template = (root/'templates/page.html').read_text(encoding='utf-8')
for p in pages:
    body = subprocess.check_output(['pandoc','-f','markdown','-t','html5','--highlight-style=pygments',str(p)], text=True)
    title = html.escape(p.read_text(encoding='utf-8').splitlines()[0].lstrip('# '))
    (out/(p.stem+'.html')).write_text(template.replace('@@TITLE@@',title).replace('@@NAV@@',nav).replace('@@BODY@@',body),encoding='utf-8')
(out/'.nojekyll').touch()
