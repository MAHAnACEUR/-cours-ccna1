from pathlib import Path
import subprocess, shutil, html
root = Path(__file__).resolve().parents[1]
out = root / 'dist'
out.mkdir(exist_ok=True)
shutil.copytree(root/'assets',out/'assets',dirs_exist_ok=True)
pages = [root/'index.md', root/'parcours.md', *sorted((root/'cours').glob('*.md'))]
nav = ''.join(f'<a href="{p.stem}.html">{html.escape(p.read_text(encoding="utf-8").splitlines()[0].lstrip("# "))}</a>' for p in pages)
template = (root/'templates/page.html').read_text(encoding='utf-8')
for p in pages:
    body = subprocess.check_output(['pandoc','-f','markdown-markdown_in_html_blocks','-t','html5','--highlight-style=pygments',str(p)], text=True)
    if p.stem.startswith('m') and p.stem[1:].isdigit():
        body = body.replace('</h1>', '</h1><div id="theorie"></div>' + template.split('<!-- MODULE_CARDS_START -->')[1].split('<!-- MODULE_CARDS_END -->')[0], 1)
    title = html.escape(p.read_text(encoding='utf-8').splitlines()[0].lstrip('# '))
    (out/(p.stem+'.html')).write_text(template.split('<!-- MODULE_CARDS_START -->')[0].replace('@@TITLE@@',title).replace('@@NAV@@',nav).replace('@@BODY@@',body),encoding='utf-8')
(out/'.nojekyll').touch()
