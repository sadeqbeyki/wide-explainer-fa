"""Persian text clean-up for scripts and captions: half-space (نیم‌فاصله, ZWNJ) in verb prefixes and plural/suffix forms.
Conservative: only well-known verb stems and plural -ها are touched, and every change is reported so the author can review it.
  python fa_text.py "میکنی میخوای کلمه ها"   ->  می‌کنی می‌خوای کلمه‌ها
Used by words.py (script.json text + caps) before alignment."""
import sys as _s; _s.stdout.reconfigure(encoding='utf-8', errors='replace'); _s.stderr.reconfigure(encoding='utf-8', errors='replace')   # Windows: legacy console code page
import re, sys
Z = '\u200c'
# verb prefixes می / نمی + a known present/past stem (so میز, میوه, میانگین, میدان, میل, میلیون are NOT touched)
_STEMS = ['کن', 'کر', 'خوا', 'خور', 'خوان', 'خند', 'دون', 'دان', 'تون', 'توان', 'ش', 'گ', 'ر', 'آ', 'رس', 'بین', 'ده', 'دا', 'ذار', 'گذار', 'گیر', 'کش', 'ساز', 'فهم', 'گو', 'پرس', 'پذیر', 'مان', 'نویس', 'افت', 'باش', 'پر', 'شناس', 'ترس', 'خواب', 'کوش', 'آور', 'برد', 'بر', 'یاب', 'یاف', 'خر', 'فروش', 'گرد', 'ماند', 'دار']
_ENDS = r'(?:م|ی|ه|یم|ید|ن|ند|ود|ده|دی|دیم|دید|دن|نم|نی|نه|ست|ستم|ستی|ستن|ستند|ستیم|ره|رم|ری|ین|ن|اد|اد|یای|ای|ین)?'
_EXC = {'میز', 'میوه', 'میدان', 'میل', 'میلیون', 'میانگین', 'میان', 'میکروب', 'میکروفون', 'میخ', 'میراث', 'میرزا', 'میهن', 'میثاق', 'میدونی', }   # 'میدونی' is a verb, kept off this list below
_EXC.discard('میدونی')
PRE = re.compile(r'(?<![\u0600-\u06FF\u200c])(ن?می)(?=(?:' + '|'.join(sorted(_STEMS, key=len, reverse=True)) + r')[\u0600-\u06FF]{0,6}(?![\u0600-\u06FF\u200c]))')
PLURAL = re.compile(r'(?<=[\u0600-\u06FF]{2})[ ]ها(?![\u0600-\u06FF])')          # "کلمه ها" -> "کلمه‌ها"
def fix(text):
    changes = []
    def pre(m):
        word = re.match(r'[\u0600-\u06FF\u200c]+', text[m.start():]).group(0)
        if word in _EXC or any(word.startswith(e) and len(word) <= len(e) + 1 for e in _EXC): return m.group(1)
        changes.append(word); return m.group(1) + Z
    out = PRE.sub(pre, text)
    out2 = PLURAL.sub(Z + 'ها', out)
    if out2 != out: changes.append('... ها')
    return out2, changes
if __name__ == '__main__':
    t, c = fix(' '.join(sys.argv[1:])); print(t); print(c, file=sys.stderr)
