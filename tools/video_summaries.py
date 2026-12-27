#!/usr/bin/env python3
"""data/guides/video_summaries.yml: what each video of the guide pages teaches (the support bot reads it).

python3 tools/video_summaries.py          add a draft for every guide-page video that has no entry yet
python3 tools/video_summaries.py --check  only list the problems (missing, drafts, wrong article or pair)

tools/youtube_sections.py (make youtube, and the youtube-sync workflow) adds the drafts by itself: the first
lines and the chapters of the video's description on YouTube. Then a person writes the entry and removes `draft`.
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
    out += [f'  fa: {q(e.get("fa", ""))}', f'  en: {q(e.get("en", ""))}']
    if e.get('asks'): out += ['  asks:'] + [f'    - {q(a)}' for a in e['asks']]
    if e.get('chapters'): out += ['  chapters:'] + [f'    {q(t)}: {q(n)}' for t, n in e['chapters'].items()]
    return '\n'.join(out) + '\n'


def add_drafts():
    have, titles = load('video_summaries.yml'), load('videos.yml')
    new = [v for v in guide_videos() if v not in have]
    if not new: return []
    desc = descriptions()
    with open(FILE, 'a', encoding='utf-8') as f:
        for v in new:
            text = desc.get(v, ''); lang = 'fa' if re.search('[؀-ۿ]', titles.get(v, '')) else 'en'
            f.write('\n' + entry(v, {'offer': 'yes', 'lang': lang, 'draft': True, 'chapters': chapters(text),
                                     lang: first_lines(text) or titles.get(v, '')}))
    return new


def problems():
    have, on, out = load('video_summaries.yml'), guide_videos(), []
    out += [f'no entry: {v}' for v in on if v not in have]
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
    p = problems(); print('\n'.join(p) or 'video summaries: ok')
