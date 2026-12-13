"""Render the generated lesson manifest with the local Supertonic 2 model."""
import argparse
import ctypes
import errno
import socket
from concurrent.futures import ProcessPoolExecutor
import json
from pathlib import Path
import subprocess


def deny_network():
    """On Linux, prohibit new sockets and outbound calls in this process and its children."""
    seccomp = ctypes.CDLL("libseccomp.so.2")
    seccomp.seccomp_init.argtypes = [ctypes.c_uint32]
    seccomp.seccomp_init.restype = ctypes.c_void_p
    seccomp.seccomp_syscall_resolve_name.argtypes = [ctypes.c_char_p]
    seccomp.seccomp_rule_add.argtypes = [ctypes.c_void_p, ctypes.c_uint32, ctypes.c_int, ctypes.c_uint]
    seccomp.seccomp_load.argtypes = [ctypes.c_void_p]
    seccomp.seccomp_release.argtypes = [ctypes.c_void_p]
    policy = seccomp.seccomp_init(0x7fff0000)
    if not policy:
        raise RuntimeError("Unable to initialize offline render policy")
    try:
        for syscall in (b"socket", b"connect", b"bind", b"sendto", b"sendmsg", b"sendmmsg"):
            number = seccomp.seccomp_syscall_resolve_name(syscall)
            if number < 0 or seccomp.seccomp_rule_add(policy, 0x00050000 | errno.EPERM, number, 0):
                raise RuntimeError(f"Unable to deny {syscall!r}")
        if seccomp.seccomp_load(policy):
            raise RuntimeError("Unable to enforce offline render policy")
    finally:
        seccomp.seccomp_release(policy)
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM):
            raise RuntimeError("Internet sockets must be unavailable during rendering")
    except PermissionError:
        print("Verified offline rendering: internet sockets are denied.", flush=True)




def initialize(model_path, output_path):
    global engine, styles, output
    import onnxruntime
    onnxruntime.disable_telemetry_events()
    from supertonic import TTS

    engine = TTS(model="supertonic-2", model_dir=model_path, auto_download=False,
                 intra_op_num_threads=2, inter_op_num_threads=1)
    styles = {name: engine.get_voice_style(name) for name in ("F1", "M1")}
    output = Path(output_path)


def render(item):
    import numpy as np

    key, asset = item
    target = output / (key + ".mp3")
    if target.is_file() and target.stat().st_size > 1500:
        return key
    text = asset["text"]
    if text[-1] not in ".?!":
        text += "."
    alternate = "M1" if asset["voice"] == "F1" else "F1"
    for spoken, voice in ((text, asset["voice"]), (text, alternate), (text.rstrip(".") + ", " + text, alternate)):
        wave, duration = engine.synthesize(spoken, styles[voice], lang="ko",
                                           total_steps=7, speed=1.0)
        pcm = wave[0, :round(float(duration[0]) * engine.sample_rate)]
        if pcm.size and np.isfinite(pcm).all() and np.max(np.abs(pcm)) >= .001:
            break
    else:
        raise ValueError(f"No valid speech for {asset['text']}")
    temp = target.with_suffix(".part")
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
                    "-f", "f32le", "-ar", str(engine.sample_rate), "-ac", "1", "-i", "pipe:0",
                    "-ar", "24000", "-b:a", "40k", "-f", "mp3", str(temp)],
                   input=pcm.astype("<f4").tobytes(), check=True)
    temp.replace(target)
    return key


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("manifest", type=Path)
    parser.add_argument("model", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--workers", type=int, default=2)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    assets = json.loads(args.manifest.read_text(encoding="utf-8"))
    deny_network()
    with ProcessPoolExecutor(max_workers=args.workers, initializer=initialize,
                             initargs=(args.model, args.output)) as pool:
        for count, _ in enumerate(pool.map(render, assets.items()), start=1):
            if count % 50 == 0 or count == len(assets):
                print(f"{count}/{len(assets)}", flush=True)


if __name__ == "__main__":
    main()
