"""Offline build tool. pip install espeakng-loader==0.2.4 lameenc==1.9.0
Run game/tools/scripts.ts first. No voice runtime dependency or remote speech service.
"""
import ctypes as C,json,wave,math,struct
from pathlib import Path
from espeakng_loader import load_library,get_data_path
import lameenc
root=Path(__file__).resolve().parents[1]
out=root/'public'/'audio'
out.mkdir(parents=True,exist_ok=True)
manifest=json.loads((root/'src'/'voices.json').read_text('utf-8'))
lib=load_library()
lib.espeak_Initialize.argtypes=[C.c_int,C.c_int,C.c_char_p,C.c_int]
rate=lib.espeak_Initialize(2,0,str(Path(get_data_path()).parent).encode(),0)
assert rate>0,rate
buf=bytearray()
callback=C.CFUNCTYPE(C.c_int,C.POINTER(C.c_short),C.c_int,C.c_void_p)
@callback
def receive(samples,n,events):
    if samples and n: buf.extend(C.string_at(samples,n*2))
    return 0
lib.espeak_SetSynthCallback(receive)
lib.espeak_Synth.argtypes=[C.c_char_p,C.c_size_t,C.c_uint,C.c_int,C.c_uint,C.c_uint,C.c_void_p,C.c_void_p]
for c in manifest:
    path=root/'public'/c['file']
    if path.is_file() and path.stat().st_size>300:continue
    lang=b'ar' if c['language']=='ar' else b'en-us'
    assert lib.espeak_SetVoiceByName(lang)==0,lang
    lib.espeak_SetParameter(1,142 if lang==b'ar' else 130,0)
    buf.clear()
    phrase=c['script'].encode('utf8')
    assert lib.espeak_Synth(phrase,len(phrase)+1,0,1,0,1|0x1000,None,None)==0
    lib.espeak_Synchronize()
    if len(buf)<500 or max(buf)==0:raise ValueError(c['id'])
    encoder=lameenc.Encoder();encoder.set_bit_rate(48);encoder.set_in_sample_rate(rate);encoder.set_channels(1);encoder.set_quality(2)
    path.write_bytes(encoder.encode(bytes(buf))+encoder.flush())
lib.espeak_Terminate()
with wave.open(str(out/'chime.wav'),'wb') as wav:
    wav.setparams((1,2,22050,0,'NONE',''))
    for i in range(11025):
        t=i/22050; amp=0
        for onset,hz in [(0,523.25),(.105,783.99)]:
            x=t-onset
            if x>=0:amp+=.20*min(1,x/.012)*math.exp(-11*x)*math.sin(2*math.pi*x*hz)
        wav.writeframesraw(struct.pack('<h',int(amp*30000)))
print(len(manifest),'clips; files',len(list(out.iterdir())))
