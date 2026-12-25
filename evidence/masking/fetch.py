"""First 3 sequences of a category, every 3rd frame, images and masks, read out of the big zip with range requests."""
import io, sys, zipfile, urllib.request, collections, concurrent.futures as cf, pathlib, time
cat = sys.argv[1]; U = f"https://dl.fbaipublicfiles.com/co3dv2_231130/{cat}_001.zip"; out = pathlib.Path(sys.argv[2])
def get(a, b):
    for k in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(U, headers={"Range": f"bytes={a}-{b}"}), timeout=60)
        except Exception as e: err = e; time.sleep(1 + k)
    raise err
class H(io.RawIOBase):
    def __init__(s, size=None): s.p = 0; s.n = size or int(get(0, 0).headers["Content-Range"].split("/")[1]); s.buf = (0, b"")
    def seekable(s): return True
    def readable(s): return True
    def tell(s): return s.p
    def seek(s, o, w=0): s.p = o if w == 0 else (s.p if w == 1 else s.n) + o; return s.p
    def read(s, n=-1):
        n = s.n - s.p if n < 0 else min(n, s.n - s.p)
        a, d = s.buf
        if not (a <= s.p and s.p + n <= a + len(d)): a = s.p; d = get(a, min(a + max(n, 1 << 18), s.n) - 1).read(); s.buf = (a, d)
        r = d[s.p - a:s.p - a + n]; s.p += len(r); return r
h = H(); z = zipfile.ZipFile(h); names = collections.defaultdict(list)
for i in z.infolist():
    p = i.filename.split("/")
    if len(p) == 4 and p[2] in ("images", "masks") and p[3]: names[p[1]].append(i)
full = [s for s in names if sum("/images/" in i.filename for i in names[s]) >= 60 and sum("/masks/" in i.filename for i in names[s]) >= 60][:3]
todo = []
for s in full:
    im = sorted((i for i in names[s] if "/images/" in i.filename), key=lambda i: i.filename)[::3]; stems = {i.filename.split("/")[-1].split(".")[0] for i in im}
    todo += im + [i for i in names[s] if "/masks/" in i.filename and i.filename.split("/")[-1].split(".")[0] in stems]
def one(i):
    d = zipfile.ZipFile.__new__(zipfile.ZipFile); f = H(h.n); f.seek(i.header_offset); head = f.read(30)
    skip = 30 + int.from_bytes(head[26:28], "little") + int.from_bytes(head[28:30], "little"); f.seek(i.header_offset + skip); raw = f.read(i.compress_size)
    if i.compress_type: import zlib; raw = zlib.decompress(raw, -15)
    assert len(raw) == i.file_size and zlib_crc(raw) == i.CRC
    q = out / cat / i.filename.split("/")[1] / i.filename.split("/")[2] / pathlib.PurePosixPath(i.filename).name; q.parent.mkdir(parents=True, exist_ok=True); q.write_bytes(raw)
from zlib import crc32 as zlib_crc
with cf.ThreadPoolExecutor(6) as ex: list(ex.map(one, todo))
print(cat, full, len(todo), "files")
