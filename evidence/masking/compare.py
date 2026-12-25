"""Does masking break COLMAP? Three runs of the same video: whole frames, only the object, everything but the object.
Fixed in advance: a run has collapsed if its best model places fewer than half of the frames."""
import sys, json, pathlib, shutil, time, numpy as np, pycolmap
from PIL import Image
seq, mode = pathlib.Path(sys.argv[1]), sys.argv[2]; t = time.time()
w = pathlib.Path(sys.argv[3]) / f"{seq.parent.name}-{seq.name}-{mode}"; shutil.rmtree(w, ignore_errors=True); w.mkdir(parents=True)
img = seq / "images"; names = sorted(p.name for p in img.iterdir()); cover = []
ro = pycolmap.ImageReaderOptions()
if mode != "whole":
    (w / "m").mkdir(); ro.mask_path = str(w / "m")
    for n in names:
        s = Image.open(img / n).size; m = Image.open(seq / "masks" / (n.split(".")[0] + ".png")).convert("L").resize(s)
        a = np.array(m) > 127; cover.append(a.mean()); Image.fromarray(((a if mode == "object" else ~a) * 255).astype("uint8")).save(w / "m" / (n + ".png"))
db = w / "db.db"; pycolmap.set_random_seed(0)
ex = pycolmap.FeatureExtractionOptions(); ex.num_threads = 1; ex.use_gpu = False; ex.max_image_size = 1000
ma = pycolmap.FeatureMatchingOptions(); ma.num_threads = 1; ma.use_gpu = False
pycolmap.extract_features(db, img, reader_options=ro, camera_mode=pycolmap.CameraMode.SINGLE, extraction_options=ex, device=pycolmap.Device.cpu)
pa = pycolmap.SequentialPairingOptions(); pa.overlap = 10; pa.loop_detection = False
pycolmap.match_sequential(db, matching_options=ma, pairing_options=pa, device=pycolmap.Device.cpu)
o = pycolmap.IncrementalPipelineOptions(); o.num_threads = 1; (w / "s").mkdir()
rec = pycolmap.incremental_mapping(db, img, w / "s", options=o)
best = max(rec.values(), key=lambda r: r.num_reg_images(), default=None)
d = pycolmap.Database.open(db) if hasattr(pycolmap.Database, "open") else pycolmap.Database(db)
print(json.dumps(dict(video=f"{seq.parent.name}/{seq.name}", mode=mode, frames=len(names), placed=best.num_reg_images() if best else 0, points=best.num_points3D() if best else 0,
  keypoints=d.num_keypoints() // len(names), models=len(rec), object_share=round(float(np.mean(cover)), 3) if cover else None, seconds=round(time.time() - t))), flush=True)
