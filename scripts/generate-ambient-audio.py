"""Synthesises the two long tracks of the game from nothing but numbers.

ney.mp3      an original, slow taksim in the Hicaz makam: no sample, no
             recording and no existing composition is used.
ticking.mp3  the project's own tick.wav, once every second.

Needs numpy, scipy and ffmpeg. Output is the same on every run.
"""

import hashlib
import json
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt

OUT = Path(__file__).resolve().parents[1] / "assets/audio"
RATE = 44100
KARAR = 349.23  # the resting note
rng = np.random.default_rng(20261226)


def pitch(comma):
    return KARAR * 2 ** (comma / 53)


# Hicaz steps in commas: the wide leap between 5 and 17 is the colour everyone
# knows from hymns and mosque music. 0 rest, 22 nevâ, 31 hüseynî, 35 acem,
# 44 gerdâniye, 53 muhayyer, 58 and 66 above it. None is a breath.
PHRASES = [
    [(22, 0.5), (31, 0.6), (44, 1.0), (53, 3.6), (44, 0.6), (53, 0.5), (58, 0.7), (53, 3.0), (None, 1.8)],
    [(53, 0.6), (58, 0.6), (66, 1.6), (58, 0.7), (53, 0.8), (44, 0.6), (35, 0.6), (44, 3.0), (None, 1.6)],
    [(44, 0.7), (53, 0.9), (44, 0.5), (35, 0.7), (31, 0.6), (22, 0.8), (31, 0.6), (22, 3.2), (None, 1.7)],
    [(22, 0.7), (31, 0.5), (22, 0.5), (17, 1.2), (5, 0.9), (17, 0.7), (22, 2.8), (None, 1.5)],
    [(22, 0.6), (17, 0.9), (5, 1.1), (0, 0.8), (5, 0.6), (0, 4.4), (None, 2.6)],
    [(0, 0.4), (22, 0.7), (44, 0.8), (53, 1.4), (66, 1.0), (75, 3.4), (66, 0.7), (58, 0.8), (53, 3.0), (None, 1.8)],
    [(53, 0.7), (58, 0.5), (53, 0.5), (44, 0.8), (53, 0.6), (44, 0.6), (35, 0.6), (31, 0.5), (22, 3.0), (None, 1.6)],
    [(31, 0.7), (35, 0.6), (31, 0.5), (22, 0.7), (17, 1.0), (22, 0.5), (17, 0.6), (5, 1.0), (17, 2.2), (None, 1.4)],
    [(17, 0.6), (22, 0.9), (17, 0.7), (5, 1.0), (0, 0.7), (-9, 0.7), (0, 0.6), (5, 1.0), (0, 5.6), (None, 5.5)],
]


def smooth(signal, seconds):
    n = max(3, int(RATE * seconds))
    kernel = np.hanning(n)
    kernel /= kernel.sum()
    padded = np.pad(signal, (n, n), mode="edge")
    return np.convolve(padded, kernel, "same")[n:-n]


def band(signal, low, high, order=2):
    return sosfilt(butter(order, [low, high], "bandpass", fs=RATE, output="sos"), signal)


def ney():
    lead = 2.5
    total = int(RATE * (lead + sum(d for p in PHRASES for _, d in p)))
    freq = np.zeros(total)
    env = np.zeros(total)
    vib = np.zeros(total)
    puff = np.zeros(total)
    at = int(RATE * lead)
    last = pitch(PHRASES[0][0][0])
    fresh = True
    for phrase in PHRASES:
        voiced = [d for c, d in phrase if c is not None]
        length = sum(voiced)
        begin = at
        for comma, seconds in phrase:
            n = int(RATE * seconds)
            if comma is None:
                freq[at : at + n] = last
                at += n
                fresh = True
                continue
            last = pitch(comma)
            freq[at : at + n] = last
            t = np.arange(n) / RATE
            # Vibrato blooms only once a long note has settled.
            vib[at : at + n] = np.clip((t - 0.55) / 0.9, 0, 1) * min(1, seconds / 2)
            if fresh:
                m = int(RATE * 0.09)
                puff[at : at + m] += np.hanning(m)
                fresh = False
            at += n
        n = int(RATE * length)
        x = np.linspace(0, 1, n)
        shape = np.minimum(1, x * length / 0.28) * np.minimum(1, (1 - x) * length / 0.75)
        swell = 0.78 + 0.22 * np.sin(np.pi * np.clip(x * 1.15, 0, 1))
        env[begin : begin + n] = np.sin(np.pi / 2 * np.clip(shape, 0, 1)) ** 1.4 * swell
    freq[freq == 0] = last
    freq = np.exp(smooth(np.log(freq), 0.11))
    t = np.arange(total) / RATE
    drift = smooth(rng.standard_normal(total), 0.35)
    drift *= 5 / max(1e-9, np.abs(drift).max())
    rate = 4.7 + 0.35 * np.sin(2 * np.pi * 0.07 * t)
    wobble = np.sin(2 * np.pi * np.cumsum(rate) / RATE)
    vib = smooth(vib, 0.2)
    cents = drift + 17 * vib * wobble - 35 * puff
    phase = 2 * np.pi * np.cumsum(freq * 2 ** (cents / 1200)) / RATE
    breath = env * (1 + 0.09 * vib * np.sin(2 * np.pi * np.cumsum(rate) / RATE - 0.6))
    tone = np.zeros(total)
    for k, amp in enumerate([1.0, 0.52, 0.33, 0.12, 0.075, 0.035, 0.018], start=1):
        # Blown harder, the ney grows brighter.
        tone += amp * breath ** (1 + 0.28 * (k - 1)) * np.sin(k * phase + 0.7 * k)
    noise = rng.standard_normal(total)
    air = 0.55 * band(noise, 250, 900) + 0.75 * band(noise, 900, 2600) + 0.35 * band(noise, 2600, 6500)
    # High notes are blown thinner, so they shine without piercing.
    tone *= (pitch(35) / np.maximum(freq, pitch(35))) ** 0.55
    voice = tone * 0.42 + air * (0.052 * breath + 0.11 * puff)
    # A second ney holds the resting note far behind, as in a dem.
    hold = np.zeros(total)
    for k, amp in enumerate([1.0, 0.34, 0.16, 0.05], start=1):
        for cents_off in (-4, 3):
            f = KARAR / 2 * k * 2 ** (cents_off / 1200)
            hold += amp / 2 * np.sin(2 * np.pi * f * t + k)
    hold *= 0.86 + 0.14 * np.sin(2 * np.pi * 0.09 * t)
    hold += 0.05 * band(noise, 200, 700)
    edge = np.minimum(1, np.minimum(t / 3.5, (t[-1] - t) / 4.5))
    hold *= np.sin(np.pi / 2 * np.clip(edge, 0, 1)) ** 2 * 0.055
    dry = voice + hold
    # A quiet stone hall, a little different in each ear.
    size = int(RATE * 4.5)
    decay = np.exp(-np.arange(size) / RATE * 1.55)
    channels = []
    for _ in range(2):
        hall = rng.standard_normal(size) * decay
        hall = sosfilt(butter(1, 3200, "lowpass", fs=RATE, output="sos"), hall)
        hall[: int(RATE * 0.028)] = 0
        hall /= np.sqrt((hall**2).sum())
        n = total + size
        wet = np.fft.irfft(np.fft.rfft(dry, n) * np.fft.rfft(hall, n), n)[:total]
        channels.append(dry * 0.62 + wet * 0.58)
    stereo = np.stack(channels, 1)
    fade = np.clip((t[-1] - t) / 2.0, 0, 1) ** 1.5
    stereo *= fade[:, None]
    return stereo / np.abs(stereo).max() * 0.7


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
        "ney": write("ney", RATE, ney(), "80k"),
        "ticking": write("ticking", rate, clock, "32k"),
    }
    path = OUT / "manifest.json"
    manifest = json.loads(path.read_text())
    manifest["tracks"] = tracks
    path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n")
    print(tracks)
