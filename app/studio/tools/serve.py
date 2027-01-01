# preview server: python tools/serve.py PORT FOLDER (the stock one queues only 5 connections and drops modules)
import sys, functools
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
class S(ThreadingHTTPServer): request_queue_size = 256
class H(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.mjs': 'text/javascript', '.woff2': 'font/woff2'}
    def log_message(self, *a): pass
    def end_headers(self): self.send_header('Cache-Control', 'no-cache'); super().end_headers()
S(('127.0.0.1', int(sys.argv[1])), functools.partial(H, directory=sys.argv[2])).serve_forever()
