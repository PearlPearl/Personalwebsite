"""Sample a black-background portrait into (column, row, light) byte triples.

Usage: python tools/sample-portrait.py path/to/portrait.png public/art/portrait.bin
Only the sampled typography-sized field and its rendered poster belong in public/.
"""
from pathlib import Path
from random import Random
import sys
from PIL import Image, ImageOps

columns, rows = 126, 202
image = Image.open(sys.argv[1]).convert("L")
bounds = image.point(lambda light: 255 if light > 9 else 0).getbbox()
if bounds is None:
    raise ValueError("The portrait has no visible foreground")
image = ImageOps.contain(image.crop(bounds), (columns, rows), Image.Resampling.LANCZOS)
field = Image.new("L", (columns, rows))
field.paste(image, ((columns-image.width)//2, (rows-image.height)//2))
random = Random(617)
points = bytearray()
for row in range(rows):
    for column in range(columns):
        light = field.getpixel((column, row))
        if light > 6 and random.random() < min(1, 0.27 + (light/160)**0.57):
            points.extend((column, row, light))
Path(sys.argv[2]).write_bytes(points)
print(f"Sampled {len(points)//3:,} portrait points.")
