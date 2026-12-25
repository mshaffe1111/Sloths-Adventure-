"""THE CLOSED FLOWER by 8-1's door (ENG-W5T): World 5's moonflower in bud (assets/w5moon/moonflower.webp), small, its colours gone into the night. It is 8-2's: here it stays shut. No picture is bought.
   python3 tools/art/w8/bud.py <out file>      88 x 270 px, 2.5 to a world px; its foot is the last row"""
import sys, numpy as np
from PIL import Image
a = np.array(Image.open('src/assets/w5moon/moonflower.webp').convert('RGBA').crop((890, 0, 1200, 950)).resize((88, 270), Image.LANCZOS)).astype(float)
a[..., :3] = a[..., :3] * np.array([0.95, 0.97, 1.0])
Image.fromarray(a.clip(0, 255).astype('uint8')).save(sys.argv[1], quality=88, method=6)
