"""Original quiz cues: procedural oscillators/transients, no recordings or borrowed themes."""
from pathlib import Path
import math, random, wave, struct, json, hashlib

ROOT = Path(__file__).resolve().parent.parent / 'assets/audio'
RATE = 24000
TAU = 2 * math.pi
# A warm struck-wood palette; original short signals, no background composition.
C, E, G, A = 261.6256, 329.6276, 391.9954, 440.0
CUES = {
    'tap': (.08, [(0, 340, .065, 1)]),
    'select': (.14, [(0, G, .10, 1), (.045, C*2, .09, .65)]),
    'next': (.16, [(0, E, .10, .65), (.045, G, .11, .8)]),
    'timeout': (.44, [(0, 230, .12, 1), (.14, 230, .12, .9), (.28, 160, .15, 1)]),
    'completed': (1.10, [(0, C, .23, .85), (.13, E, .23, .8), (.26, G, .26, .85), (.43, C*2, .65, 1), (.43, E, .62, .35)]),
    'perfect': (1.55, [(0, C, .22, .8), (.12, E, .22, .8), (.24, G, .24, .85), (.38, A, .24, .8), (.55, C*2, .98, 1), (.55, E, .93, .35), (.55, G, .93, .3)]),
    'badge': (.75, [(0, E, .21, .8), (.12, G, .22, .8), (.27, C*2, .46, 1)]),
    'levelUp': (1.15, [(0, C, .22, .8), (.12, E, .22, .8), (.24, G, .25, .8), (.39, C*2, .74, 1), (.39, G, .70, .3)]),
}

def tone(t, frequency, length, warm=False):
    if t < 0 or t >= length:
        return 0
    # Damped resonant bodies, not sustained electronic beeps. Higher modes decay quickly.
    attack = min(1, t / .002)
    release = min(1, (length - t) / .035)
    envelope = attack * release * math.exp(-t / (length * .40))
    if warm:
        # Soft low drum with a small initial pitch drop, no harsh buzzer waveform.
        phase = TAU * frequency * (t + .0018 * (1-math.exp(-t/.012)))
        return envelope * (math.sin(phase) + .28*math.sin(phase*.50)*math.exp(-t/.08)
                           + .10*math.sin(phase*2.13)*math.exp(-t/.018))
    phase = TAU * frequency * t
    return envelope * (math.sin(phase) + .42*math.sin(phase*.50)*math.exp(-t/.14)
                       + .25*math.sin(phase*2.76)*math.exp(-t/.024)
                       + .08*math.sin(phase*5.40)*math.exp(-t/.009))

def tick(t):
    # Original clock escapement: a wooden body and a softer mechanical return.
    def impulse(x, frequency, decay):
        if x < 0:
            return 0
        envelope = (1-math.exp(-x/.001)) * math.exp(-x/decay)
        return envelope * (math.sin(TAU*frequency*x) + .32*math.sin(TAU*frequency*2.37*x))
    return impulse(t, 720, .024) + .62*impulse(t-.027, 490, .020)

def resonate(samples, frequency, width):
    """One vowel formant: a two-pole resonator with unit gain at 0 Hz."""
    r = math.exp(-math.pi*width/RATE)
    b, c = 2*r*math.cos(TAU*frequency/RATE), -r*r
    a, y1, y2, out = 1-b-c, 0.0, 0.0, []
    for x in samples:
        y = a*x + b*y1 + c*y2
        y2, y1 = y1, y
        out.append(y)
    return out

def voice(length, syllables, formants, breath=.05):
    """A synthesised little character, not a recording of anyone.

    A syllable is (start, length, pitch from, pitch to, loudness, breathy end).
    """
    noise, phase, source, last = random.Random(7), 0.0, [], 0.0
    for i in range(round(length*RATE)):
        t, value = i/RATE, 0.0
        for start, span, high, low, loud, sigh in syllables:
            x = (t-start)/span
            if not 0 <= x < 1:
                continue
            # The pitch leans in, then falls; a slight waver keeps it alive.
            f = high + (low-high)*x**1.5
            f *= 1 + .012*math.sin(TAU*5.5*t) + .006*math.sin(TAU*31*t)
            phase = (phase + f/RATE) % 1
            # Air through the vocal folds: opens slowly, closes at once.
            flow = (.5-.5*math.cos(math.pi*phase/.45) if phase < .45 else
                    math.cos(math.pi/2*(phase-.45)/.17) if phase < .62 else 0)
            shut = min(1, (1-x)*span/.035)
            level = min(1, (t-start)/.012) * shut * loud
            fade = max(0, (x-(1-sigh))/sigh) if sigh else 0
            value += level*(flow*(1-.85*fade)
                            + (breath+.30*fade)*noise.uniform(-1, 1))
        source.append(value-last)  # The lips radiate the change of the flow.
        last = value
    for frequency, width in formants:
        source = resonate(source, frequency, width)
    return source

# The Turkish vowel "ı", in a small and friendly mouth.
VOWEL = ((430, 80), (1450, 110), (2650, 170), (3700, 260), (4800, 400))

def nope():
    """"I-ıh": two short syllables, the second lower and sighing out."""
    return voice(.62, [(.0, .17, 232, 222, .9, 0), (.235, .375, 186, 128, 1.5, .3)], VOWEL)

def plucked(length, notes, damping=.996):
    """Kanun-like strings: a pick excites each one, then it rings away."""
    out = [0.0]*round(length*RATE)
    for index, (start, frequency, loud) in enumerate(notes):
        noise, size = random.Random(index+3), RATE/frequency-.5
        whole = int(size)
        part = size-whole
        line = [noise.uniform(-1, 1) for _ in range(whole+1)]
        smooth = [(line[i]+line[i-1])/2 for i in range(len(line))]
        # Picked near the bridge, which is what makes a kanun bright.
        near = max(1, whole//7)
        line = [smooth[i]-.8*smooth[i-near] for i in range(len(smooth))]
        previous, at = 0.0, 0
        for i in range(round(start*RATE), len(out)):
            now, after = line[at], line[(at+1) % len(line)]
            value = after*(1-part)+now*part if part else now
            out[i] += now*loud
            line[at] = damping*(value+previous)/2
            previous = value
            at = (at+1) % len(line)
    return out

def yes():
    """A quick kanun flourish that climbs and opens on a bright, small bell."""
    length = .78
    strings = plucked(length, [(0, C*2, .75), (.065, E*2, .8), (.13, G*2, .85), (.20, C*4, 1), (.205, G*2, .5)])
    for i in range(len(strings)):
        t = i/RATE-.20
        if t >= 0:
            strings[i] += .16*min(1, t/.002)*math.exp(-t/.16)*(math.sin(TAU*C*8*t)+.35*math.sin(TAU*C*8*2.76*t))
        # Every string is damped by the end; no note is cut off.
        strings[i] *= min(1, (length-i/RATE)/.30)
    # The picks are far louder than the ringing; rounding them off keeps the
    # flourish as loud as the other cues on a small speaker.
    top = max(abs(v) for v in strings)
    return [math.tanh(3*v/top) for v in strings]

def write(name, samples):
    # Remove DC; taper both endpoints and normalize each cue to a bounded level.
    mean = sum(samples) / len(samples)
    samples = [(v-mean)*min(1, i/(RATE*.001), (len(samples)-1-i)/(RATE*.006))
               for i, v in enumerate(samples)]
    scale = (.50 if name == 'tick' else .56) / (max(abs(v) for v in samples) or 1)
    pcm = [round(v * scale * 32767) for v in samples]
    data = struct.pack('<'+'h'*len(pcm), *pcm)
    path = ROOT / (name+'.wav')
    with wave.open(str(path), 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(RATE); f.writeframes(data)
    return {'duration': len(pcm)/RATE, 'bytes': path.stat().st_size,
            'peak': round(max(abs(v) for v in pcm)/32767, 4),
            'rms': round(math.sqrt(sum((v/32767)**2 for v in pcm)/len(pcm)), 4),
            'sha256': hashlib.sha256(path.read_bytes()).hexdigest()}

def generate():
    ROOT.mkdir(parents=True, exist_ok=True)
    manifest = {}
    for name, (duration, notes) in CUES.items():
        samples = [sum(g * tone(i/RATE-start, f, length, name == 'timeout')
                       for start, f, length, g in notes)
                   for i in range(round(duration*RATE))]
        manifest[name] = write(name, samples)
    manifest['correct'] = write('correct', yes())
    manifest['wrong'] = write('wrong', nope())
    manifest['tick'] = write('tick', [tick(i/RATE) for i in range(round(.12*RATE))])
    # The long tracks come from generate-ambient-audio.py; keep their record.
    path = ROOT/'manifest.json'
    tracks = json.loads(path.read_text()).get('tracks', {}) if path.exists() else {}
    path.write_text(json.dumps({
        'sampleRate': RATE, 'channels': 1, 'format': 'PCM16 WAV',
        'origin': 'Original project synthesis; no third-party samples', 'files': manifest,
        'tracks': tracks,
    }, indent=2)+'\n')
    print('Generated', len(manifest), 'original cues;', sum(v['bytes'] for v in manifest.values()), 'bytes')

if __name__ == '__main__':
    generate()
