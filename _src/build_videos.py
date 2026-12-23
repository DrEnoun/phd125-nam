"""Build the Videos page of each chapter (chN/videos/) and the Practical Lab page (practicals/).
Run from the repo root:  python3 -I _src/build_videos.py
Subchapter names come from _src/hub_chapters.js. The videos themselves are listed in js/videos.js (no rebuild needed)."""
import html, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parent.parent
js = (ROOT / '_src/hub_chapters.js').read_text()
T = (ROOT / '_src/templates/videos.html').read_text()
esc = lambda s: html.escape(html.unescape(s), quote=True)

# Titles follow the PHD125 lab manual.
PRACTICALS = [
    ('P1', 'Practical 1', 'Molecular Modelling of Organic Compounds', 'Build molecules with the model kit and see their real 3D shapes.'),
    ('P2', 'Practical 2', 'Qualitative Organic Functional Group Analysis', 'Six simple tests to find the functional group in each unlabeled sample.'),
    ('P3', 'Practical 3', 'Enzyme Activity', 'See how pH and temperature change the way amylase works.'),
    ('P4', 'Practical 4', 'Thin Layer Chromatography (TLC)', 'Compare spots on a TLC plate to find the painkillers in an unknown mixture.'),
]

def slot(vid, anchor, tag, title, blurb='', link=''):
    return (f'<article class="card slot" id="{anchor}" data-v="{vid}" data-title="{esc(tag + " " + title)}">\n'
            f' <div class="top"><span class="tag">{esc(tag)}</span><h2>{esc(title)}</h2></div>\n'
            + (f' <p class="b">{esc(blurb)}</p>\n' if blurb else '')
            + f' <div class="frame"></div>\n <div class="row">{link}</div>\n</article>')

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
page(ROOT / 'practicals/index.html', UP='../', BACK='../', TOPIC='practicals', C='#0D7F74', S='#DDF3F0',
     TITLE='Practical Lab', KICK='PHD125 · Practical Lab', H1='Practical Lab',
     SUB='Watch the video before you come to the lab. You will know every step before you touch a test tube!',
     SLOTS='\n'.join(slot(v, v.lower(), tag, title, blurb) for v, tag, title, blurb in PRACTICALS))
