import sys, json
from faster_whisper import WhisperModel
m=WhisperModel(sys.argv[1], device="cpu", compute_type="int8")
prompt="כמה פעמים רצית לשדרג משהו בעסק? לבנות אתר, דף נחיתה, מצגת, מערכת לניהול לקוחות. Claude. אוטומציות. קרוסלות."
import subprocess,numpy as np
raw=subprocess.run(["ffmpeg","-v","error","-i",sys.argv[2],"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout
audio=np.frombuffer(raw,dtype=np.float32)
segs,info=m.transcribe(audio, language="he", word_timestamps=True, initial_prompt=prompt, beam_size=5, vad_filter=False)
out=[]
for s in segs:
    print(f"[{s.start:.2f}-{s.end:.2f}] {s.text}")
    for w in s.words: out.append((round(w.start,2),round(w.end,2),w.word.strip()))
json.dump(out,open(sys.argv[3],'w'),ensure_ascii=False)
for w in out: print(w)
