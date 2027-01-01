#!/usr/bin/env python3
"""data/guides/video_summaries.yml: what each video of the guide pages teaches (the support bot reads it, and
tools/guide_page.py shows it on the video cards).

python3 tools/video_summaries.py          update the file: a draft for every guide-page video that has no entry yet,
                                          the description for a draft that got only its title (the feed was down), and
                                          offer "last" for a video of an earlier major version (as its badge on the site)
python3 tools/video_summaries.py --check  only list the problems (missing, drafts, wrong article or pair)

The youtube-sync workflow runs it after `make youtube`. A draft is the first lines and the chapters of the video's
description on YouTube. Then a person writes the entry and removes `draft`.
"""
import json, os, re, sys, urllib.request
import xml.etree.ElementTree as ET
import yaml
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data', 'guides')
FILE = os.path.join(DATA, 'video_summaries.yml')


def load(name):
    return yaml.safe_load(open(os.path.join(DATA, name), encoding='utf-8')) or {}


def guide_videos():
    """{video id: page} of every video on the app and manager guide pages."""
    out = {}
    for page in ('app', 'manager'):
        d = load(page + '.yml')
        lists = [ids for c in d['categories'] for ids in (c.get('videos') or {}).values()]
        for ids in lists + [(d.get('legacy') or {}).get('videos')]:
            for v in ids or []:
                out.setdefault(v, page)
    return out


def descriptions():
    """{video id: description} of the channel's latest uploads, from its RSS feed ({} when the feed is down)."""
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import yt_channel
    ns = dict(yt_channel.NS, media='http://search.yahoo.com/mrss/')
    try:
        root = ET.fromstring(yt_channel._feed(tries=5, wait=15))
    except Exception:
        return {}
    return {e.find('yt:videoId', ns).text: (e.findtext('media:group/media:description', '', ns) or '')
            for e in root.findall('a:entry', ns)}


def chapters(text):
    out = {}
    for t, name in re.findall(r'(?m)^\s*\(?((?:\d+:)?\d{1,2}:\d{2})\)?\s*[-–|]?\s*(\S.*)$', text):
        out[re.sub(r'^0(?=\d)', '', t)] = name.strip()
    return out if len(out) > 1 else {}


def first_lines(text, limit=400):
    """The start of a description, up to the links, hashtags or chapters."""
    lines = []
    for l in text.splitlines():
        if re.search(r'https?://|^\s*#|^\s*\(?\d{1,2}:\d{2}', l):
            if lines: break
            continue
        if l.strip(): lines.append(l.strip())
        if sum(map(len, lines)) > limit: break
    return ' '.join(lines)[:limit]


def entry(vid, e):
    """One entry as text (the file keeps its comments, so it is not written by yaml.dump)."""
    q = lambda s: json.dumps(s, ensure_ascii=False)
    out = [f'{q(vid)}:', f'  offer: {q(e["offer"])}', f'  lang: {e["lang"]}']
    if e.get('draft'): out.append('  draft: true')
    if e.get('pair'): out.append(f'  pair: {q(e["pair"])}')
    if e.get('article'): out.append(f'  article: {q(e["article"])}')
    out += [f'  {k}: {q(e[k])}' for k in ('card_fa', 'card_en') if e.get(k)]
    out += [f'  fa: {q(e.get("fa", ""))}', f'  en: {q(e.get("en", ""))}']
    if e.get('asks'): out += ['  asks:'] + [f'    - {q(a)}' for a in e['asks']]
    if e.get('chapters'): out += ['  chapters:'] + [f'    {q(t)}: {q(n)}' for t, n in e['chapters'].items()]
    return '\n'.join(out) + '\n'


def add_drafts():
    have, titles = load('video_summaries.yml'), load('videos.yml')
    new = [v for v in guide_videos() if v not in have]
    if not new: return []
    if len(new) > 20:                       # an empty or broken file, not 20 new videos: don't fill it with drafts
        sys.exit(f'{len(new)} videos without an entry: is {os.path.relpath(FILE, ROOT)} whole?')
    desc = descriptions()
    with open(FILE, 'a', encoding='utf-8') as f:
        for v in new:
            text = desc.get(v, ''); lang = 'fa' if re.search('[؀-ۿ]', titles.get(v, '')) else 'en'
            f.write('\n' + entry(v, {'offer': 'yes', 'lang': lang, 'draft': True, 'chapters': chapters(text),
                                     lang: first_lines(text) or titles.get(v, '')}))
    return new


def replace(vid, new):
    """Put the text `new` in the place of the entry of vid."""
    s = open(FILE, encoding='utf-8').read()
    pat = re.compile(r'(?m)^"' + re.escape(vid) + r'":\n(?:[ ]+.*\n?)+')
    s, n = pat.subn(lambda m: new, s)
    assert n == 1, vid
    open(FILE, 'w', encoding='utf-8').write(s)


def fill_drafts():
    """Drafts that have only the title: take the description now, if YouTube's feed still lists the video."""
    have, titles = load('video_summaries.yml'), load('videos.yml')
    bare = [v for v, e in have.items() if e.get('draft') and not e.get('chapters')
            and e.get(e['lang'], '') in ('', titles.get(v, ''))]
    desc, done = descriptions() if bare else {}, []
    for v in bare:
        text = first_lines(desc.get(v, ''))
        if text:
            replace(v, entry(v, {**have[v], have[v]['lang']: text, 'chapters': chapters(desc[v])}))
            done.append(v)
    return done


def retire():
    """A new major version of the app or the manager: its older videos are no longer the first to suggest."""
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import guide_page
    guide_page.VERSIONS = load('versions.yml')
    have, meta, done = load('video_summaries.yml'), load('video_meta.yml'), []
    for v, e in have.items():
        m = meta.get(v) or {}
        if e['offer'] == 'yes' and m.get('product') and m.get('ver') and guide_page.outdated(m['product'], m.get('still') or m['ver']):
            replace(v, entry(v, {**e, 'offer': 'last'}))
            done.append(v)
    return done


def problems():
    have, on, out = load('video_summaries.yml'), guide_videos(), []
    out += [f'no entry: {v}' for v in on if v not in have]
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import yt_channel
    out += [f'a Short, take it off the guide page: {v}' for v in on if yt_channel.is_short(v)]
    for v, e in have.items():
        if v not in on: out.append(f'not on a guide page: {v}')
        if e.get('draft'): out.append(f'draft, write it: {v}')
        if e['offer'] not in ('yes', 'last', 'no'): out.append(f'wrong offer: {v}')
        if e.get('pair') and e['pair'] not in have: out.append(f'wrong pair: {v}')
        a = e.get('article')
        if a and not os.path.exists(os.path.join(ROOT, 'docs', a + '.md')): out.append(f'no such article: {v} {a}')
    return out


if __name__ == '__main__':
    if '--check' not in sys.argv:
        for v in add_drafts(): print('draft added:', v)
        for v in fill_drafts(): print('draft filled:', v)
        for v in retire(): print('earlier version now:', v)
    p = problems(); print('\n'.join(p) or 'video summaries: ok')
