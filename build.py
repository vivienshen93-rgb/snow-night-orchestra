import re, math, json, wave, base64, io
from pathlib import Path
import numpy as np

HERE=Path(__file__).resolve().parent
OUT=HERE
OUT.mkdir(exist_ok=True)
files=['music-4s-54499eb435e3.wav','music-5s-d9e58d0f3d35.wav',
       'music-3s-e6af0246166c.wav','music-5s-e8ff0c80ae34.wav',
       'music-5s-f232d9f50234.wav','music-5s-f17a8c4bb629.wav',
       'music-3s-9d902f032653.wav','music-4s-3899d76a1b28.wav',
       'music-3s-01132547f5db.wav']
samples=[]
roots=[]
for f in files:
    with wave.open(str(HERE/'assets/audio'/f),'rb') as w:
        sr=w.getframerate()
        a=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(float).reshape(-1,w.getnchannels()).mean(axis=1)
    # Trim the first audible event, preserving its attack and natural decay.
    block=int(sr*.01)
    rms=np.array([np.sqrt(np.mean(a[j:j+block]**2)) for j in range(0,len(a)-block,block)])
    active=np.where(rms>rms.max()*.12)[0]
    start=max(0,int(active[0]*block-sr*.012))
    a=a[start:start+int(sr*1.25)]
    if len(a)<sr//5:a=np.pad(a,(0,sr//5-len(a)))
    peak=max(abs(a));a=a/max(peak,1)*23000
    # Estimate the sample's fundamental using normalized autocorrelation.
    seg=a[int(sr*.025):int(sr*.22)]
    corr=np.correlate(seg,seg,mode='full')[len(seg)-1:]
    peaks=[i for i in range(int(sr/1100),min(int(sr/65),len(corr)-1)) if corr[i]>corr[i-1] and corr[i]>=corr[i+1]]
    if peaks:
        best=max(corr[i] for i in peaks)
        lag=next((i for i in peaks if corr[i]>.88*best),max(peaks,key=lambda i:corr[i]))
        midi=round(69+12*math.log2(sr/lag/440))
    else:midi=60
    roots.append(midi)
    fade=min(int(sr*.07),len(a))
    a[-fade:]*=np.linspace(1,0,fade)
    buf=io.BytesIO()
    with wave.open(buf,'wb') as w:
        w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes(a.astype('<i2').tobytes())
    samples.append(base64.b64encode(buf.getvalue()).decode())
    print(f,'root',midi,'seconds',round(len(a)/sr,2),'peak',round(peak))

# Existing public-domain refrain, from the Wikimedia Commons LilyPond
# transcription of Jingle Bells. Four source voices are preserved.
voices=[
("c''","b8 b b4 b8 b b4 | b8 d g,8. a16 b4 r4 | c8 c c8. c16 c8 b b b16 b | b8 a a b a4 d | b8 b b4 b8 b b4 | b8 d g,8. a16 b4 r4 | c8 c c8. c16 c8 b b b16 b | d8 d c a g4. r8"),
("c''","g8 g g4 g8 g g4 | g8 g d8. d16 g4 s4 | e8 e e8. e16 e8 d d g16 g | g8 g g g fis4 fis | g8 g g4 g8 g g4 | g8 g d8. d16 g4 s4 | e8 e e8. e16 e8 d d g16 g | fis8 fis fis fis g4. s8"),
("c'","d8 d d4 d8 d d4 | d8 b b8. c16 d4 r4 | g,8 g g8. g16 g8 g g d'16 d | cis8 cis cis cis d4 c | d8 d d4 d8 d d4 | d8 b b8. c16 d4 r4 | g,8 g g8. g16 g8 g g d'16 d | d8 d a c b4. r8"),
("c","g'8 g g4 g8 g g4 | g8 g g8. g16 g4 s4 | c,8 c c8. c16 g8 g g g'16 g | e8 e a, a d4 d | g8 g g4 g8 g g4 | g8 g g8. g16 g4 s4 | c,8 c c8. c16 g8 g g g'16 g | d8 d d d g4. s8")]
def parse(ref,notes):
    names='cdefgab'
    natural=[0,2,4,5,7,9,11]
    def diat(s):
        return (3+s.count("'")-s.count(','))*7+names.index(s[0])
    prev=diat(ref); dur=4; beat=0; out=[]
    for token in notes.replace('|',' ').split():
        m=re.fullmatch(r"([a-grs])(is|es)?([,']*)([0-9]+)?(\.)?",token)
        if not m: raise ValueError(token)
        note,acc,octv,num,dot=m.groups()
        if num:dur=int(num)
        length=4/dur*(1.5 if dot else 1)
        if note not in 'rs':
            idx=names.index(note)
            candidates=[(prev//7+k)*7+idx for k in [-1,0,1]]
            val=min(candidates,key=lambda x:abs(x-prev))
            val+=7*((octv or '').count("'")-(octv or '').count(','))
            prev=val
            pitch=12*(val//7+1)+natural[val%7]
            if acc=='is' or (not acc and note=='f'):pitch+=1
            if acc=='es':pitch-=1
            out.append((beat,length,pitch))
        beat+=length
    return out
parts=[parse(*v) for v in voices]
from piano_parts import right,left
score=[]
def add(inst,bar,beat,pitch,beats,volume,sample=None,rate=None):
    if sample is None:sample=inst
    if rate is None:rate=2**((pitch-roots[sample])/12)
    score.append(dict(i=inst,s=sample,bar=bar,b=round(beat,4),
                      d=round(beats*.6*.94,4),rate=round(rate,5),v=volume))
# The melody is doubled by piano, ocarina and guzheng in the lower octave.
for t,d,p in parts[0]:
    bar=int(t//4);b=t%4
    for inst,pitch,vol in [(1,p,.19),(2,p-12,.25),(4,p,.20)]:
        sample=(7 if pitch<60 else 1) if inst==1 else inst
        add(inst,bar,b,pitch,d,vol,sample)
for bar,(rh,lh) in enumerate(zip(right,left)):
    for b,chord in rh:
        for p in chord:
            add(1,bar,b,p,.5,.25,7 if p<60 else 1)
        # The lute and gourd flute take two inner notes of the printed chord.
        add(3,bar,b,chord[0]-12,.5,.30)
        add(5,bar,b,chord[-2],.5,.25)
    for b,octaves in lh:
        for p in octaves:
            add(1,bar,b,p,.5 if bar==3 and b>=2 else 1,.30,7)
        add(0,bar,b,octaves[-1],.5 if bar==3 and b>=2 else 1,.43)
    # Percussion doubles the printed piano bass and chord attacks.
    bassbeats={b for b,_ in lh}
    for b in sorted(bassbeats|{b for b,_ in rh}):
        center=b in bassbeats
        add(6,bar,b,0,.45,.70 if center else (.48 if b%1==0 else .39),
            6 if center else 8,1 if center else .98)
score.sort(key=lambda q:(q['bar'],q['b']))
three=(HERE/'vendor/three.cjs').read_text(encoding='utf-8')
html=(HERE/'scene.html').read_text(encoding='utf-8')
html=html.replace('__THREE__','const THREE = {};\n(function(exports){\n'+three+'\n})(THREE);')
html=html.replace('__AUDIO__',json.dumps(samples)).replace('__SCORE__',json.dumps(score,separators=(',',':')))
scene=(HERE/'scene.js').read_text(encoding='utf-8').replace('/* AUDIO_TRANSPORT */',(HERE/'audio.js').read_text(encoding='utf-8'))
html=html.replace('__SCENE__',scene)
(OUT/'index.html').write_text(html,encoding='utf-8')
print('Score events',len(score),'bars',sorted(set(q['bar'] for q in score)))
