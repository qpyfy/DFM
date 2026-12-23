# -*- coding: utf-8 -*-
"""
SMT DFM ERP 插件平台 — 轻量热更新 & 局域网分发服务器
用途：
- 对外提供 src/ 目录（manifest.json、core/、modules/），支持 CORS 与禁缓存，供油猴/Chrome扩展一键热更新
- 提供 /install/*.user.js 一键油猴安装链接（同事在浏览器打开该链接即可弹出 Tampermonkey 安装页）
"""
import argparse
import functools
import http.server
import socket
import socketserver
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC_DIR = ROOT / "src"
TM_DIR = ROOT / "tampermonkey"


def get_lan_ip() -> str:
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"


class HotUpdateHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript; charset=utf-8",
        ".json": "application/json; charset=utf-8",
        ".css": "text/css; charset=utf-8",
    }

    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "*")
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def translate_path(self, path: str) -> str:
        clean = path.split("?", 1)[0]
        if clean.startswith("/install/"):
            name = clean[len("/install/"):].lstrip("/")
            return str((TM_DIR / name).resolve())
        return super().translate_path(path)


class ThreadedServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def main():
    parser = argparse.ArgumentParser(description="SMT DFM 插件平台热更新服务器")
    parser.add_argument("--host", default="0.0.0.0", help="监听地址，默认 0.0.0.0（局域网可访问）")
    parser.add_argument("--port", type=int, default=18900, help="监听端口，默认 18900")
    args = parser.parse_args()

    handler = functools.partial(HotUpdateHandler, directory=str(SRC_DIR))
    httpd = ThreadedServer((args.host, args.port), handler)
    lan_ip = get_lan_ip()

    print("=" * 68)
    print("  SMT DFM ERP 插件平台 — 热更新与一键分发服务已启动")
    print("=" * 68)
    print(f"  热更新根地址（填进插件设置）: http://{lan_ip}:{args.port}")
    print(f"  Manifest 清单校验地址       : http://{lan_ip}:{args.port}/manifest.json")
    print("-" * 68)
    print("  油猴一键安装链接（发给同事点击即可弹出安装）：")
    print(f"    [开箱即用独立版] http://{lan_ip}:{args.port}/install/smt-dfm-platform-standalone.user.js")
    print(f"    [轻壳热更新版]   http://{lan_ip}:{args.port}/install/smt-dfm-platform-loader.user.js")
    print("=" * 68)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n服务已停止。")


if __name__ == "__main__":
    main()
