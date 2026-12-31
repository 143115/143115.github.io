#!/usr/bin/env python3
"""Mechanical runner: send prompt file to a free-model helper, save raw output + usage log."""
import json, subprocess, sys, os, time

WORK = os.path.expanduser("~/workspace/yu-dian/v15-work")
LOG = os.path.expanduser("~/workspace/yu-dian/free-models-output-v15.txt")
HELPERS = {
    "aliyun": os.path.expanduser("~/workspace/custom-connectors/custom.aliyun-maas/bin/aliyun_maas.py"),
    "tencent": os.path.expanduser("~/workspace/custom-connectors/custom.tencent-tokenhub/bin/tencent_tokenhub.py"),
    "scnet": os.path.expanduser("~/workspace/custom-connectors/custom.scnet/bin/scnet.py"),
    "adaption": os.path.expanduser("~/workspace/custom-connectors/custom.adaption/bin/adaption.py"),
    "xingyi": os.path.expanduser("~/workspace/custom-connectors/custom.xingyi888/bin/xingyi888.py"),
    "xingyi-gpt": os.path.expanduser("~/workspace/custom-connectors/custom.xingyi888-gpt/bin/xingyi888_gpt.py"),
}

def main():
    provider, model, prompt_file, out_name = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
    prompt = open(prompt_file, encoding="utf-8").read()
    if provider in ("aliyun", "tencent"):
        cmd = ["python3", HELPERS[provider], "chat", model, prompt]
    elif provider == "scnet":
        cmd = ["python3", HELPERS[provider], "chat", prompt]
    elif provider == "adaption":
        cmd = ["python3", HELPERS[provider], "chat", prompt, model]
    else:  # xingyi helpers: chat <model> <prompt> assumed; checked before use
        cmd = ["python3", HELPERS[provider], "chat", model, prompt]
    t0 = time.time()
    r = subprocess.run(cmd, capture_output=True, text=True, timeout=360)
    dt = time.time() - t0
    raw = r.stdout.strip()
    content, usage, finish = "", {}, ""
    try:
        j = json.loads(raw)
        ch = (j.get("choices") or [{}])[0]
        msg = ch.get("message") or {}
        content = msg.get("content") or ""
        finish = ch.get("finish_reason") or ""
        usage = j.get("usage") or {}
    except Exception as e:
        content = ""
        print(f"PARSE_FAIL {e} rc={r.returncode} stderr={r.stderr[:500]} stdout_head={raw[:500]}")
    out_path = os.path.join(WORK, "out", out_name)
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(content)
    with open(os.path.join(WORK, "out", out_name + ".raw.json"), "w", encoding="utf-8") as f:
        f.write(raw)
    entry = (f"\n===== {out_name} | provider={provider} model={model} | {dt:.1f}s | "
             f"usage={json.dumps(usage, ensure_ascii=False)} finish={finish} chars={len(content)} =====\n"
             f"--- PROMPT ({len(prompt)} chars) ---\n{prompt}\n--- RAW OUTPUT ---\n{content}\n")
    with open(LOG, "a", encoding="utf-8") as f:
        f.write(entry)
    print(f"{out_name}: provider={provider} model={model} {dt:.1f}s usage={usage} finish={finish} chars={len(content)} rc={r.returncode}")
    if r.stderr.strip():
        print("STDERR:", r.stderr[:800])

if __name__ == "__main__":
    main()
