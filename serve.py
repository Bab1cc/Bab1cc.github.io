"""Local preview server for the portfolio.

Usage (from this folder):
    python serve.py          -> http://localhost:8080
    python serve.py 9000     -> http://localhost:9000

It is Python's built-in web server with browser caching turned off, so every
refresh shows your latest edits. It is only for previewing on your computer;
GitHub Pages does not use it.
"""
import http.server
import sys


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    with http.server.ThreadingHTTPServer(("127.0.0.1", port), NoCacheHandler) as server:
        print(f"Portfolio preview running at http://localhost:{port}  (press Ctrl+C to stop)")
        server.serve_forever()
