"""Build the Videos page of each chapter (chN/videos/).
Run from the repo root:  python3 -I _src/build_videos.py
Subchapter names come from _src/hub_chapters.js. The videos themselves are listed in js/videos.js (no rebuild needed)."""
import html, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parent.parent
js = (ROOT / '_src/hub_chapters.js').read_text()
T = (ROOT / '_src/templates/videos.html').read_text()
esc = lambda s: html.escape(html.unescape(s), quote=True)

def slot(vid, anchor, tag, title, link=''):
    return (f'<article class="card slot" id="{anchor}" data-v="{vid}" data-title="{esc(tag + " " + title)}">\n'
            f' <div class="top"><span class="tag">{esc(tag)}</span><h2>{esc(title)}</h2></div>\n'
            f' <div class="vids"></div>\n <div class="row">{link}</div>\n</article>')

def page(out, **kw):
    s = T
    for k, v in kw.items():
        s = s.replace('{{' + k + '}}', v)
    assert '{{' not in s, 'unfilled placeholder'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(s)
    print(out.relative_to(ROOT), len(s))

tc = dict((c, (a, b)) for c, a, b in re.findall(r"(ch\d):\['(#\w+)','(#\w+)'\]", js))
for m in re.finditer(r"\{code:'(ch\d)',label:'([^']+)',title:'([^']+)'.*?subs:\[(.*?)\]\],", js, re.S):
    code, label, title, subs = m.groups()
    items = re.findall(r"\['(s\d+)','([\d.]+) ([^']+)'", subs)
    assert items, code
    page(ROOT / code / 'videos/index.html', UP='../../', BACK=f'../../#{code}', TOPIC=code, C=tc[code][0], S=tc[code][1],
         TITLE=esc(f'Videos · {title}'), KICK=esc(f'PHD125 · {label} · Videos'), H1=esc(title),
         SUB='One short video for each subchapter. Watch, pause and replay as often as you like.',
         SLOTS='\n'.join(slot(n, sid, n, name, link=f'<a href="../slides/#{sid}">Open the {n} slides</a>') for sid, n, name in items))
