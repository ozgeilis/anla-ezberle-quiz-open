"""Synthesises the two long tracks of the game from nothing but numbers.

ney.mp3      an original tune in the Hicaz makam over a duyek beat: a ney-like
             voice made from a recorded end-blown bamboo flute, and a frame
             drum. Both recordings come from Fluid (R3) GM, MIT licence; see
             fixtures/ney/LICENSE. No existing composition is used.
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
KARAR = 440.0  # the resting note
SOURCES = Path(__file__).resolve().parent / "fixtures/ney"
SOURCE_PITCH = 523.3  # what the recorded flute plays
BEAT = 0.36  # one eighth of the usul
rng = np.random.default_rng(20261227)


def pitch(comma):
    return KARAR * 2 ** (comma / 53)


# Hicaz steps in commas: 0 rest, 5, 17, 22 nevâ, 31 hüseynî, 35 acem,
# 44 gerdâniye, 53 muhayyer, 58 above it, -9 below. None is a breath.
# The opening is free (seconds); the tune then follows the drum (eighths).
OPENING = [
    [(22, 0.35), (31, 0.3), (22, 2.3), (17, 0.35), (22, 0.3), (31, 0.4), (22, 1.7), (None, 0.7)],
    [(22, 0.3), (17, 0.5), (5, 0.45), (17, 0.35), (5, 0.4), (0, 2.6), (None, 0.8)],
]
A = [
    [(0, 2), (5, 1), (17, 1), (22, 4), (22, 1), (31, 1), (22, 2), (17, 1), (5, 1), (17, 1.5), (None, 0.5)],
    [(22, 2), (17, 1), (5, 1), (17, 1), (5, 1), (0, 2), (-9, 1), (5, 1), (0, 5), (None, 1)],
]
B = [
    [(22, 1), (31, 1), (44, 2), (44, 1), (53, 1), (44, 2), (44, 1), (35, 1), (31, 2), (22, 1), (31, 1), (35, 1.5), (None, 0.5)],
    [(35, 1), (31, 1), (22, 2), (17, 1), (22, 1), (31, 2), (22, 2), (17, 1), (5, 1), (0, 3), (None, 1)],
]
C = [
    [(44, 1), (53, 3), (58, 1), (53, 1), (44, 2), (53, 1), (44, 1), (35, 1), (44, 1), (53, 3.5), (None, 0.5)],
    [(44, 1), (35, 1), (31, 1), (35, 1), (22, 2), (31, 2), (22, 1), (17, 1), (5, 1), (17, 1), (22, 3), (None, 1)],
]
CLOSING = [[(22, 0.5), (17, 0.6), (5, 0.6), (17, 0.4), (5, 0.6), (0, 3.6), (None, 2.2)]]
VERSES = [A, A, B, A, C, B, A]


def smooth(signal, seconds):
    n = max(3, int(RATE * seconds))
    kernel = np.hanning(n)
    kernel /= kernel.sum()
    padded = np.pad(signal, (n, n), mode="edge")
    return np.convolve(padded, kernel, "same")[n:-n]


def filtered(signal, edge, kind, order=2):
    return sosfilt(butter(order, edge, kind, fs=RATE, output="sos"), signal)


def recording(name):
    with wave.open(str(SOURCES / f"{name}.wav")) as file:
        return np.frombuffer(file.readframes(file.getnframes()), "<i2") / 32767


def blown(source, samples):
    """One long breath: the recorded attack, then ever-changing pieces of the
    held note, each joined where the two waves agree."""
    level = np.maximum(smooth(np.abs(source), 0.12), 0.05)
    even = source / level**0.75
    body = even[: int(RATE * 0.4)]
    held = even[int(RATE * 0.74) : int(RATE * 1.54)]
    join = int(RATE * 0.05)
    fade = np.linspace(0, 1, join)
    pieces = [body[:-join]]
    tail = body[-join:]
    done = len(body) - join
    while done < samples:
        size = int(RATE * rng.uniform(0.28, 0.42))
        start = int(rng.integers(0, len(held) - size - 200))
        match = [np.dot(tail, held[start + k : start + k + join]) for k in range(170)]
        start += int(np.argmax(match))
        piece = held[start : start + size]
        pieces.append(tail * np.sqrt(1 - fade) + piece[:join] * np.sqrt(fade))
        pieces.append(piece[join:-join])
        tail = piece[-join:]
        done += size - join
    return np.concatenate(pieces)


def breath(source, notes, unit):
    """Plays one phrase in a single breath; returns the sound."""
    voiced = [(c, d * unit) for c, d in notes if c is not None]
    total = int(RATE * sum(d for _, d in voiced))
    comma = np.zeros(total)
    vibrato = np.zeros(total)
    at = 0
    steps = [-9, 0, 5, 17, 22, 31, 35, 44, 53, 58, 66]
    for i, (c, seconds) in enumerate(voiced):
        n = min(int(RATE * seconds), total - at)
        comma[at : at + n] = c
        above = steps[steps.index(c) + 1]
        # Carpma: the finger brushes the neighbour on the way into a note.
        if i and seconds > 0.6:
            comma[at : at + int(RATE * 0.055)] = above
        if i and seconds > 1.0:
            turn = at + int(RATE * 0.2)
            comma[turn : turn + int(RATE * 0.05)] = above
        t = np.arange(n) / RATE
        vibrato[at : at + n] = np.clip((t - 0.38) / 0.6, 0, 1)
        at += n
    comma[at:] = voiced[-1][0]
    comma = smooth(comma, 0.045)
    t = np.arange(total) / RATE
    left = t[-1] - t
    # Each breath leans up into its first note and sinks away at the end.
    comma -= 2.2 * np.exp(-t / 0.07) + 2.0 * np.clip(1 - left / 0.22, 0, 1) ** 2
    rate = 5.3 + 0.5 * np.sin(2 * np.pi * 0.11 * t + rng.uniform(0, 6))
    wave_ = np.sin(2 * np.pi * np.cumsum(rate) / RATE)
    vibrato = smooth(vibrato, 0.15)
    comma += 1.15 * vibrato * wave_
    comma += 0.35 * smooth(rng.standard_normal(total), 0.2) * np.sqrt(RATE * 0.2) / 1.2
    speed = pitch(comma) / SOURCE_PITCH
    place = np.cumsum(speed)
    raw = blown(source, int(place[-1]) + RATE)
    tone = np.interp(place, np.arange(len(raw)), raw)
    tone /= np.abs(tone).max()
    # The reed's own colour: the octave and the twelfth ring along.
    tone = tone * 0.72 / max(1e-9, np.quantile(np.abs(tone), 0.9))
    tone = tone + 1.35 * tone**2 + 2.4 * (tone**3 - 0.36 * tone)
    tone = filtered(tone, 330, "highpass", 4)
    tone /= np.abs(tone).max()
    noise = rng.standard_normal(total)
    air = filtered(noise, [900, 5200], "bandpass") * (0.55 + 0.45 * np.abs(tone))
    chiff = np.exp(-t / 0.05) * np.minimum(1, t / 0.008)
    shape = np.minimum(1, t / 0.07) * np.minimum(1, left / 0.16)
    swell = 0.82 + 0.18 * np.sin(np.pi * np.clip(t / t[-1], 0, 1))
    shape = np.sin(np.pi / 2 * shape) * swell * (1 + 0.16 * vibrato * wave_)
    return tone * shape * 0.5 + air * (0.075 * shape + 0.10 * chiff)


def strike(skin, kind, strength):
    """The bendir: dum in the middle of the skin, tek at its edge."""
    speed = 0.92 if kind == "dum" else 2.35
    n = int(RATE * (0.75 if kind == "dum" else 0.17))
    hit = np.interp(np.arange(n) * speed, np.arange(len(skin)), skin, right=0)
    t = np.arange(n) / RATE
    if kind == "dum":
        buzz = filtered(rng.standard_normal(n), [500, 2600], "bandpass") * np.exp(-t / 0.09) * 0.10
        hit = filtered(hit, 900, "lowpass") * np.exp(-t / 0.28) + buzz
    else:
        snap = filtered(rng.standard_normal(n), [1500, 5200], "bandpass") * np.exp(-t / 0.018) * 0.5
        hit = filtered(hit, 260, "highpass") * np.exp(-t / 0.05) + snap
    return hit * strength * np.minimum(1, np.arange(n)[::-1] / 400)


def ney():
    flute, skin = recording("breath-flute"), recording("frame-drum")
    score = [(p, 1.0) for p in OPENING]
    score += [(p, BEAT) for verse in VERSES for p in verse]
    score += [(p, 1.0) for p in CLOSING]
    lead = 0.6
    total = int(RATE * (lead + sum(d * u for p, u in score for _, d in p)))
    voice, drum = np.zeros(total + RATE), np.zeros(total + RATE)
    at = lead
    first = None
    for notes, unit in score:
        if unit == BEAT and first is None:
            first = at
        sound = breath(flute, notes, unit)
        begin = int(RATE * at)
        voice[begin : begin + len(sound)] += sound
        at += sum(d for _, d in notes) * unit
        if unit == BEAT:
            last = at
    # Usul duyek: dum tek - tek dum - tek - over eight eighths.
    bars = round((last - first) / (8 * BEAT))
    for bar in range(bars):
        for beat, kind, strength in [
            (0, "dum", 1.0), (1, "tek", 0.62), (3, "tek", 0.72), (4, "dum", 0.85),
            (6, "tek", 0.75), *([(7, "tek", 0.35), (7.5, "tek", 0.3)] if bar % 4 == 3 else []),
        ]:
            late = rng.normal(0, 0.006)
            begin = int(RATE * (first + (bar * 8 + beat) * BEAT + late))
            sound = strike(skin, kind, strength * rng.uniform(0.9, 1.06))
            if bar == 0 or bar == bars - 1:
                sound = sound * 0.75
            drum[begin : begin + len(sound)] += sound
    voice, drum = voice[:total], drum[:total]
    voice /= np.abs(voice).max()
    drum /= np.abs(drum).max()
    dry = voice * 0.80 + drum * 0.36
    # A room with carpets, not a stone hall.
    size = int(RATE * 1.3)
    decay = np.exp(-np.arange(size) / RATE * 5.2)
    channels = []
    for side in (0.94, 1.06):
        room = filtered(rng.standard_normal(size) * decay, 3800, "lowpass", 1)
        room[: int(RATE * 0.012)] = 0
        room /= np.sqrt((room**2).sum())
        n = total + size
        wet = np.fft.irfft(np.fft.rfft(dry, n) * np.fft.rfft(room, n), n)[:total]
        channels.append((voice * 0.80 + drum * 0.36 * side) * 0.88 + wet * 0.26)
    stereo = np.stack(channels, 1)
    left = np.arange(total)[::-1] / RATE
    stereo *= np.clip(left / 0.8, 0, 1)[:, None]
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
