from urllib.parse import quote, unquote

import requests
from flask import Flask, Response, jsonify, render_template, request

app = Flask(__name__)

DEFAULT_UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
)


def build_proxies(proxy_url: str, proxy_type: str):
    if not proxy_url:
        return None
    if "://" in proxy_url:
        normalized = proxy_url
    else:
        normalized = f"{proxy_type}://{proxy_url}"
    return {"http": normalized, "https": normalized}


@app.get("/")
def index():
    return render_template("index.html")


@app.get("/proxy")
def proxy():
    target = request.args.get("url", "").strip()
    if not target:
        return jsonify({"error": "Missing url parameter"}), 400

    if not target.startswith(("http://", "https://")):
        target = "https://" + target

    proxy_url = request.args.get("proxy_url", "").strip()
    proxy_type = request.args.get("proxy_type", "http").strip() or "http"

    headers = {
        "User-Agent": request.args.get("ua", DEFAULT_UA),
        "Accept-Language": "en-US,en;q=0.9",
    }

    try:
        resp = requests.get(
            target,
            headers=headers,
            proxies=build_proxies(proxy_url, proxy_type),
            timeout=20,
            allow_redirects=True,
            verify=False,
        )
        excluded = {"content-encoding", "transfer-encoding", "connection", "content-length"}
        response_headers = [(k, v) for k, v in resp.headers.items() if k.lower() not in excluded]
        return Response(resp.content, status=resp.status_code, headers=response_headers)
    except requests.RequestException as exc:
        return jsonify({"error": str(exc)}), 502


@app.get("/search")
def search_redirect():
    q = request.args.get("q", "").strip()
    if not q:
        return jsonify({"error": "Missing query"}), 400

    proxy_url = request.args.get("proxy_url", "")
    proxy_type = request.args.get("proxy_type", "http")
    ddg_url = f"https://duckduckgo.com/?q={quote(q)}"
    proxied = f"/proxy?url={quote(ddg_url)}&proxy_url={quote(proxy_url)}&proxy_type={quote(proxy_type)}"
    return jsonify({"url": proxied})


if __name__ == "__main__":
    requests.packages.urllib3.disable_warnings()  # type: ignore[attr-defined]
    app.run(host="127.0.0.1", port=8080, debug=True)
