"""Serve this checkout on loopback and open the learning dashboard."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.request import urlopen
import webbrowser

URL = 'http://127.0.0.1:8174/'
DOCS = Path(__file__).resolve().parent / 'docs'


def main():
    handler = partial(SimpleHTTPRequestHandler, directory=str(DOCS))
    try:
        httpd = ThreadingHTTPServer(('127.0.0.1', 8174), handler)
    except OSError:
        with urlopen(URL, timeout=3) as response:
            if response.read(65536) != (DOCS / 'index.html').read_bytes():
                raise SystemExit('端口 8174 被其他服务占用。')
        webbrowser.open(URL)
        return

    with httpd:
        print(f'北洋练习室 {URL}  按 Ctrl+C 停止服务。')
        webbrowser.open(URL)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == '__main__':
    main()
