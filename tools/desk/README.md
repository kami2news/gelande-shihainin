# 机の上の物の画像

`src/assets/desk/*.webp` は、ここのスクリプトで形を作り、Blender（`pip install bpy`）の Cycles で焼いたもの。写真やほかの作品の素材は使っていない。

1. `python a_files.py`・`b_inst.py`・`c_console.py`・`d_objs.py`・`e_desk.py`（物ごとに名前を付けて一部だけ焼ける）
2. `python tex.py`・`contour.py`（紙・感熱紙・ホワイトボードの柄、等高線）
3. `python pack.py`（影の端をぼかして webp にする）

作業場所のパス（`/home/claude/work/desk/`）は `kit.py` と `pack.py` の先頭で変える。机の写真に使う `ph_a.png`・`ph_b.png` は、ゲームの 2D の眺めを撮ったもの。
液晶の数字は DSEG（SIL Open Font License、`src/assets/desk/DSEG-LICENSE.txt`）。
