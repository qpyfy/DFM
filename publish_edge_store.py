# -*- coding: utf-8 -*-
"""
SMT DFM ERP — Microsoft Edge Add-ons Store One-Click Update & Publish Tool (Publish API v1.1)

One command to bump version -> build -> MV3 audit -> upload ZIP -> submit to Microsoft Edge Store!
Once approved, every worker's Edge browser auto-updates silently in the background.

Usage:
  1) First-time setup (save your Partner Center Client ID & API Key locally; gitignored):
       python publish_edge_store.py --init
  2) One-click bump patch version + build + upload + publish:
       python publish_edge_store.py --bump patch --notes "新增右键撤回标注"
  3) Upload current version to draft only (without submitting for review):
       python publish_edge_store.py --draft-only
  4) Dry-run build & audit only (no network upload):
       python publish_edge_store.py --dry-run
"""
import argparse
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
MANIFEST_PATH = ROOT / "src" / "manifest.json"
CRED_PATH = ROOT / ".edge_api_credentials.json"
OUT_SUB = ROOT / "dist" / "edge-store-submission"

DEFAULT_PRODUCT_ID = "b9f4b6bb-817f-49b0-a5a5-6fc7bd82eb4b"
DEFAULT_CRX_ID = "mjkdglmalfcnnghnliddaidgdnfahkcd"
API_BASE = "https://api.addons.microsoftedge.microsoft.com"

DEFAULT_CERT_NOTES = (
    "Internal enterprise SMT manufacturing helper for JLC intranet ERP (https://nw.jlcerp.com/*, Hidden visibility). "
    "All modules are statically bundled (zero remote code execution, zero eval/Function, storage permission only). "
    "Update changelog: "
)


def bump_semver(ver: str, kind: str) -> str:
    m = re.fullmatch(r"(\d+)\.(\d+)\.(\d+)", ver.strip())
    if not m:
        raise ValueError(f"Unsupported semver version: {ver}")
    major, minor, patch = int(m.group(1)), int(m.group(2)), int(m.group(3))
    if kind == "major":
        return f"{major + 1}.0.0"
    if kind == "minor":
        return f"{major}.{minor + 1}.0"
    return f"{major}.{minor}.{patch + 1}"


def update_manifest_version(new_ver: str):
    data = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    old_ver = str(data.get("platformVersion", "2.2.4"))
    data["platformVersion"] = new_ver
    if isinstance(data.get("core"), dict):
        data["core"]["version"] = new_ver
    MANIFEST_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[publish] Bumped version: v{old_ver} -> v{new_ver}")


def run_builds(crx_id: str) -> str:
    for script, extra in (("build.py", []), ("build_edge_store.py", ["--ext-id", crx_id])):
        cmd = [sys.executable, str(ROOT / script)] + extra
        print(f"[publish] Running: {' '.join(cmd)}")
        res = subprocess.run(cmd, cwd=str(ROOT))
        if res.returncode != 0:
            raise SystemExit(f"Build step failed: {script}")
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    return str(manifest.get("platformVersion", "2.2.4"))


def load_credentials() -> dict:
    creds = {
        "productId": DEFAULT_PRODUCT_ID,
        "crxId": DEFAULT_CRX_ID,
        "clientId": "",
        "apiKey": "",
    }
    if CRED_PATH.exists():
        try:
            saved = json.loads(CRED_PATH.read_text(encoding="utf-8"))
            if isinstance(saved, dict):
                for k in creds:
                    if saved.get(k):
                        creds[k] = str(saved[k]).strip()
        except Exception as exc:
            print(f"[publish] Warning: failed reading {CRED_PATH.name}: {exc}")
    # Environment variables take precedence for CI/CD
    if os.environ.get("EDGE_PRODUCT_ID"):
        creds["productId"] = os.environ["EDGE_PRODUCT_ID"].strip()
    if os.environ.get("EDGE_CRX_ID"):
        creds["crxId"] = os.environ["EDGE_CRX_ID"].strip()
    if os.environ.get("EDGE_CLIENT_ID"):
        creds["clientId"] = os.environ["EDGE_CLIENT_ID"].strip()
    if os.environ.get("EDGE_API_KEY"):
        creds["apiKey"] = os.environ["EDGE_API_KEY"].strip()
    return creds


def init_credentials_interactive():
    creds = load_credentials()
    print("=== Microsoft Edge Publish API v1.1 一次性凭据配置 ===")
    print("获取位置：Microsoft Partner Center -> 左侧「发布 API (Publish API)」-> 点击「启用 API」-> 生成并复制 Client ID 与 API Key")
    print(f"凭据将仅保存在本地 {CRED_PATH}（已加入 .gitignore，不会提交到 Git）\n")

    pid = input(f"Product ID [默认 {creds['productId']}]: ").strip() or creds["productId"]
    cid = input(f"Client ID [{creds['clientId'] or '必填'}]: ").strip() or creds["clientId"]
    key = input(f"API Key [{'已配置，回车保持' if creds['apiKey'] else '必填'}]: ").strip() or creds["apiKey"]

    if not cid or not key:
        raise SystemExit("Client ID 和 API Key 均不能为空，请重新运行 --init 配置。")

    creds["productId"] = pid
    creds["clientId"] = cid
    creds["apiKey"] = key
    CRED_PATH.write_text(json.dumps(creds, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"\n[OK] 凭据已保存至 {CRED_PATH}！后续更新只需运行：")
    print('     python publish_edge_store.py --bump patch --notes "本次更新说明"')


def api_request(method: str, path: str, creds: dict, body: bytes = None, content_type: str = None):
    url = f"{API_BASE}{path}"
    headers = {
        "Authorization": f"ApiKey {creds['apiKey']}",
        "X-ClientID": creds["clientId"],
    }
    if content_type:
        headers["Content-Type"] = content_type
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            status = resp.status
            loc = resp.headers.get("Location", "")
            raw = resp.read().decode("utf-8", errors="replace")
            return status, loc, raw
    except urllib.error.HTTPError as err:
        err_body = err.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"HTTP {err.code} {method} {url}\n{err_body}") from err


def extract_operation_id(location: str) -> str:
    loc = (location or "").strip()
    if not loc:
        return ""
    # Location may be either a bare operation UUID or a full URL ending with /operations/{opId}
    return loc.rstrip("/").split("/")[-1]


def poll_operation(poll_path: str, creds: dict, label: str, max_wait_sec: int = 180) -> dict:
    t0 = time.time()
    while time.time() - t0 < max_wait_sec:
        status, _, raw = api_request("GET", poll_path, creds)
        try:
            payload = json.loads(raw) if raw.strip() else {}
        except Exception:
            payload = {"raw": raw}
        state = str(payload.get("status", "")).strip()
        print(f"[publish] {label}: HTTP {status}, status={state or 'Checking'} ...")
        if state.lower() == "succeeded":
            return payload
        if state.lower() == "failed":
            raise RuntimeError(f"{label} FAILED:\n{json.dumps(payload, ensure_ascii=False, indent=2)}")
        time.sleep(4)
    raise TimeoutError(f"{label} timed out after {max_wait_sec}s (check Partner Center dashboard).")


def upload_and_publish(zip_path: Path, creds: dict, notes: str, draft_only: bool):
    if not zip_path.exists():
        raise FileNotFoundError(f"Store ZIP not found: {zip_path}")
    if not creds.get("clientId") or not creds.get("apiKey"):
        raise SystemExit(
            "尚未配置 Microsoft Edge Publish API 凭据！\n"
            "请先运行一次：python publish_edge_store.py --init\n"
            "（或设置环境变量 EDGE_CLIENT_ID 与 EDGE_API_KEY）"
        )

    pid = creds["productId"]
    zip_bytes = zip_path.read_bytes()
    print(f"[publish] Uploading {zip_path.name} ({len(zip_bytes) / 1024:.1f} KB) to Product {pid} ...")

    status, loc, raw = api_request(
        "POST",
        f"/v1/products/{pid}/submissions/draft/package",
        creds,
        body=zip_bytes,
        content_type="application/zip",
    )
    op_id = extract_operation_id(loc)
    print(f"[publish] Upload accepted (HTTP {status}, operationId={op_id or 'N/A'})")
    if op_id:
        poll_operation(
            f"/v1/products/{pid}/submissions/draft/package/operations/{op_id}",
            creds,
            label="Package Upload",
        )
    print("[publish] Package upload & Microsoft static validation SUCCEEDED!")

    if draft_only:
        print("[publish] --draft-only set: ZIP uploaded to Partner Center draft (not submitted).")
        return

    full_notes = DEFAULT_CERT_NOTES + (notes.strip() or "Routine feature and stability update.")
    body = json.dumps({"notes": full_notes}, ensure_ascii=False).encode("utf-8")
    print("[publish] Submitting draft for Microsoft Edge Add-ons certification & publishing ...")
    status2, loc2, raw2 = api_request(
        "POST",
        f"/v1/products/{pid}/submissions",
        creds,
        body=body,
        content_type="application/json",
    )
    pub_op_id = extract_operation_id(loc2)
    print(f"[publish] Submission accepted (HTTP {status2}, operationId={pub_op_id or 'N/A'})")
    if pub_op_id:
        poll_operation(
            f"/v1/products/{pid}/submissions/operations/{pub_op_id}",
            creds,
            label="Publish Submission",
        )
    print("[publish] DONE! Extension update submitted to Microsoft Edge Add-ons Store.")
    print("          Once certified, all worker Edge browsers will auto-update silently in the background.")


def main():
    parser = argparse.ArgumentParser(description="One-click bump, build, audit, and publish SMT DFM Edge Store extension.")
    parser.add_argument("--init", action="store_true", help="Interactive one-time setup for Partner Center Client ID & API Key")
    parser.add_argument("--bump", choices=["patch", "minor", "major"], default="", help="Auto-increment version in src/manifest.json")
    parser.add_argument("--version", default="", help="Set explicit semver version (e.g. 2.2.5)")
    parser.add_argument("--notes", default="", help="Changelog / certification notes for this submission")
    parser.add_argument("--draft-only", action="store_true", help="Upload ZIP to Partner Center draft without submitting")
    parser.add_argument("--dry-run", action="store_true", help="Only bump/build/audit locally without calling Microsoft API")
    args = parser.parse_args()

    if args.init:
        init_credentials_interactive()
        return

    creds = load_credentials()

    if args.version:
        update_manifest_version(args.version.strip())
    elif args.bump:
        cur_m = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
        cur_v = str(cur_m.get("platformVersion", "2.2.4"))
        update_manifest_version(bump_semver(cur_v, args.bump))

    version = run_builds(creds["crxId"])
    zip_path = OUT_SUB / f"smt-dfm-edge-store-v{version}.zip"

    if args.dry_run:
        print(f"[publish] Dry-run complete. Ready to publish: {zip_path}")
        return

    upload_and_publish(zip_path, creds, args.notes, args.draft_only)


if __name__ == "__main__":
    main()
