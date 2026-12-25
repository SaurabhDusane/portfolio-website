# Does masking break a COLMAP reconstruction?

Evidence for the Video-to-3D Mesh project, which says that masking made its reconstruction collapse. This is a separate test on public videos, not the original project's code or footage.

Twelve videos from [CO3D](https://github.com/facebookresearch/co3d): the first three suitable ones of four object types, every third frame. Each was reconstructed three times with the same settings. A run counts as collapsed if its best model places fewer than half of the frames, a limit set before any run.

| COLMAP sees | Frames placed, average | Collapsed | 3D points, median |
|---|---|---|---|
| Whole frames | 85% | 2 of 12 | 5,278 |
| Only the object | 67% | 4 of 12 | 1,265 |
| Everything but the object | 61% | 5 of 12 | 3,310 |

Masking either way hurts, but not every time: some videos reconstruct fully in all three versions, and two are poor even without a mask.

| Video | Frames | Whole | Only the object | Without the object |
|---|---|---|---|---|
| hydrant/116_13653_28885 | 68 | 39 | 25 | 27 |
| hydrant/167_18191_34823 | 68 | 68 | 68 | 68 |
| hydrant/206_21797_45640 | 67 | 67 | 66 | 36 |
| plant/160_17615_33349 | 68 | 68 | 24 | 68 |
| plant/38_1663_5030 | 68 | 68 | 34 | 51 |
| plant/40_1861_5687 | 68 | 68 | 58 | 68 |
| teddybear/108_12890_26032 | 41 | 20 | 21 | 0 |
| teddybear/208_22005_45477 | 67 | 49 | 32 | 27 |
| teddybear/40_1890_5789 | 68 | 68 | 44 | 68 |
| toybus/162_17773_32957 | 67 | 27 | 26 | 0 |
| toybus/309_32618_59889 | 68 | 68 | 68 | 68 |
| toybus/77_7858_15500 | 67 | 67 | 61 | 19 |

To run it: `pip install pycolmap pillow numpy`, then

```bash
python fetch.py hydrant data
python compare.py data/hydrant/116_13653_28885 object work
```

The last argument but one is `whole`, `object` or `background`. Images are read at up to 1,000 pixels, on a CPU. All 36 results are in `results.jsonl`. The videos themselves aren't copied here.
