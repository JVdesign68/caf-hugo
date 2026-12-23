from playwright.sync_api import sync_playwright
import http.server,threading,base64
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',8125),Q).serve_forever,daemon=True).start()
V={'plan':'w=2000&h=900&fov=14&x=0&y=1100&z=-18&tx=0&tz=-18.5&f0=3000&f1=4000&k=.9','large':'w=2400&h=1200&fov=24&x=-85&y=235&z=300&tx=0&tz=-34&f0=400&f1=680&k=1.3&tl=1','mobile':'w=1080&h=1300&fov=25&x=-65&y=290&z=320&tx=-4&tz=-28&f0=470&f1=740&k=1.05'}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for n,v in V.items():
        g=b.new_page();g.on('console',lambda m:m.type=='error' and print(m.text));g.on('pageerror',lambda e:print(e))
        g.goto('http://127.0.0.1:8125/i.html?'+v);g.wait_for_function("document.title=='ok'",timeout=200000)
        open(n+'.png','wb').write(base64.b64decode(g.evaluate("document.getElementById('c').toDataURL('image/png').split(',')[1]")));g.close()
