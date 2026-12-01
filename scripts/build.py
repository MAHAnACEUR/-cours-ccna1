from pathlib import Path
import subprocess, shutil, html, re
root = Path(__file__).resolve().parents[1]
out = root / 'dist'
out.mkdir(exist_ok=True)
shutil.copytree(root/'assets',out/'assets',dirs_exist_ok=True)
pages = [root/'index.md', root/'parcours.md', *sorted((root/'cours').glob('*.md'))]
nav = ''.join(f'<a href="{p.stem}.html">{html.escape(p.read_text(encoding="utf-8").splitlines()[0].lstrip("# "))}</a>' for p in pages)
template = (root/'templates/page.html').read_text(encoding='utf-8')
for p in pages:
    source = p.read_text(encoding='utf-8')
    blocks = []
    def reserve(m):
        blocks.append(m.group(0))
        return '\n\nCCNAGRIDTOKEN'+str(len(blocks)-1)+'END\n\n'
    prepared = re.sub(r'<div class="(?:learning-grid|module-grid|section-directory)">.*?</div>', reserve, source, flags=re.S)
    body = subprocess.check_output(['pandoc','-f','markdown-markdown_in_html_blocks','-t','html5','--highlight-style=pygments',], input=prepared, text=True)
    for i, block in enumerate(blocks):
        token = f'<p>CCNAGRIDTOKEN{i}END</p>'
        if token not in body:
            raise RuntimeError(f'Missing grid in {p}')
        body = body.replace(token, block, 1)
    if p.stem.startswith('m') and p.stem[1:].isdigit():
        body = body.replace('</h1>', '</h1><div id="theorie"></div>' + template.split('<!-- MODULE_CARDS_START -->')[1].split('<!-- MODULE_CARDS_END -->')[0], 1)
    title = html.escape(p.read_text(encoding='utf-8').splitlines()[0].lstrip('# '))
    (out/(p.stem+'.html')).write_text(template.split('<!-- MODULE_CARDS_START -->')[0].replace('@@TITLE@@',title).replace('@@NAV@@',nav).replace('@@BODY@@',body),encoding='utf-8')
(out/'.nojekyll').touch()
