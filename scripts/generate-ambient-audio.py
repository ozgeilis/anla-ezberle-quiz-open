"""Writes ticking.mp3: the project's own tick.wav, once every second.

Needs numpy and ffmpeg. Output is the same on every run.
"""

import hashlib
import json
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np

OUT = Path(__file__).resolve().parents[1] / "assets/audio"


def ticking():
    with wave.open(str(OUT / "tick.wav")) as file:
        rate = file.getframerate()
        tick = np.frombuffer(file.readframes(file.getnframes()), "<i2") / 32767
    track = np.zeros(rate * 60)
    for second in range(60):
        at = int(rate * (second + 0.02))
        track[at : at + len(tick)] = tick
    return rate, track[:, None]


def write(name, rate, data, bitrate):
    pcm = (np.clip(data, -1, 1) * 32767).astype("<i2")
    with tempfile.TemporaryDirectory() as folder:
        source = f"{folder}/a.wav"
        with wave.open(source, "wb") as file:
            file.setnchannels(pcm.shape[1])
            file.setsampwidth(2)
            file.setframerate(rate)
            file.writeframes(pcm.tobytes())
        target = OUT / f"{name}.mp3"
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", source, "-map_metadata", "-1",
             "-codec:a", "libmp3lame", "-b:a", bitrate, "-fflags", "+bitexact",
             "-write_xing", "1", str(target)],
            check=True,
        )
    body = target.read_bytes()
    return {
        "duration": round(len(pcm) / rate, 2),
        "bytes": len(body),
        "sha256": hashlib.sha256(body).hexdigest(),
    }


if __name__ == "__main__":
    rate, clock = ticking()
    tracks = {
        "ticking": write("ticking", rate, clock, "32k"),
    }
    path = OUT / "manifest.json"
    manifest = json.loads(path.read_text())
    manifest["tracks"] = tracks
    path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n")
    print(tracks)
