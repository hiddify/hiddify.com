"""Texts that a page does not carry itself, made at build time in the language of the page.

- description: a page without `description` in its front matter gets the start of its first
  paragraph. Before this, every such page told Google the site_description, in English.
- Persian names for the category and archive pages of the blog (menu and page title). Only the
  name changes; the address still comes from the English category of the posts.
"""
import html as htmllib
import re

BLOG_CATEGORIES = {"Manager": "هیدیفای‌منیجر", "App": "اپ هیدیفای", "Anniversary": "سالگرد",
                   "Hello": "خبر", "Project": "پروژه"}  # the same names as in overrides/partials/post.html
DIGITS = str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹")
LIMIT = 160


def first_paragraph(html):
    # notes, tables, tabs, figures and code are not the introduction of a page
    html = re.sub(r"(?s)<(script|style|pre|table|details|figure|svg)\b.*?</\1>", "", html)
    html = re.sub(r'(?s)<div class="admonition.*?</div>', "", html)
    for body in re.findall(r"(?s)<p>(.*?)</p>", html):
        if "hi-back" in body:
            continue
        text = htmllib.unescape(re.sub(r"<[^>]+>", "", body))
        text = re.sub(r"\s+", " ", text).strip()
        if len(text) >= 40:
            return text
    return ""


def shorten(text):
    if len(text) <= LIMIT:
        return text
    return text[:LIMIT].rsplit(" ", 1)[0].rstrip(" ،,؛;:.(") + "…"


def on_page_content(html, page, **kwargs):
    if not page.meta.get("description"):
        text = first_paragraph(html)
        if text:
            page.meta["description"] = shorten(text)
    return html


def persian_name(name):
    return BLOG_CATEGORIES.get(name.strip(), name.strip().translate(DIGITS))


def on_post_page(output, page, config, **kwargs):
    """Only the shown names change here: the templates and blog.js need the English ones."""
    if str(config.theme["language"]) != "fa":
        return output
    url = page.url or ""
    # links of the menu
    output = re.sub(
        r'(<a href="[^"]*(?:category/[a-z]+|archive/\d{4}|\.)/?" class="md-nav__link[^"]*">\s*<span class="md-ellipsis">)([^<]*)',
        lambda m: m.group(1) + persian_name(m.group(2)), output)
    if re.search(r"blog/(category|archive)/", url):
        output = re.sub(r"(<title>)([^<]*?)( - )", lambda m: m.group(1) + persian_name(m.group(2)) + m.group(3), output, count=1)
        output = re.sub(r"(<h1[^>]*>)([^<]*)", lambda m: m.group(1) + persian_name(m.group(2)), output, count=1)
        # the current page in the menu
        output = re.sub(r'(<span class="md-ellipsis">)(\s*(?:' + "|".join(BLOG_CATEGORIES) + r"|20\d\d)\s*)(?=<)",
                        lambda m: m.group(1) + persian_name(m.group(2)), output)
    return re.sub(r"\d+(?= دقیقه زمان خواندن)", lambda m: m.group(0).translate(DIGITS), output)
