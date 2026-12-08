import re, sys, base64, pathlib
out = pathlib.Path(sys.argv[1]); dst = pathlib.Path(sys.argv[2])
html = (out/'index.html').read_text()
def rd(p): return (out/p.lstrip('/')).read_bytes()
def css_inline(m):
    css = rd(m.group(1)).decode()
    def font(fm):
        u = fm.group(1)
        if u.startswith('data:'): return fm.group(0)
        p = u if u.startswith('/') else '/_next/static/media/'+u.split('/')[-1]
        return 'url(data:font/woff2;base64,%s)' % base64.b64encode(rd(p)).decode()
    css = re.sub(r'url\(([^)]+\.woff2)\)', font, css)
    CSS[m.group(1)] = css
    return ''
CSS = {}
html = re.sub(r'<link rel="stylesheet" href="([^"]+)"[^>]*/>', css_inline, html)
for path, css in CSS.items():
    html = html.replace(path, 'data:text/css,')
html = re.sub(r'<link rel="preload"[^>]*/>', '', html)
html = re.sub(r'<link rel="(icon|manifest)"[^>]*/>', '', html)
def js(m):
    if 'noModule' in m.group(0): return ''
    code = rd(m.group(1)).decode().replace('</script', '<\\/script')
    return '<script>%s</script>' % code
html = re.sub(r'<script src="([^"]+)"[^>]*></script>', js, html)
html = re.sub(r'/_next/static/media/[^"\\]+\.woff2', 'data:font/woff2,', html)
import json
allcss = '\n'.join(CSS.values())
keeper = '<script>(function(){var c=%s;function ensure(){if(!document.getElementById("inl-css")){var s=document.createElement("style");s.id="inl-css";s.textContent=c;document.head.appendChild(s)}}ensure();new MutationObserver(ensure).observe(document.documentElement,{childList:true,subtree:true})})()</script>' % json.dumps(allcss).replace('</','<\\/')
html = html.replace('<head>', '<head>' + keeper, 1)
dst.write_text(html)
print(len(html), 'remaining /_next refs:', len(re.findall(r'/_next/', html)))
