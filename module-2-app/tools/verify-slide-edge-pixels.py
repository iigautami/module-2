"""Read source pixels only; never edit artwork. Detect matte pixels at our mask."""
import json
import math
from pathlib import Path
from PIL import Image

def load_module_data(path):
    source = Path(path).read_text(encoding='utf-8')
    return json.loads(source.removeprefix('export default ').rstrip().removesuffix(';'))

lessons = load_module_data('src/lessonsData.js')
frames = load_module_data('src/lessonImageFramesData.js')
samples = 0
for page in lessons:
    frame = frames[page['id']]
    artwork = Image.open('public' + page['image']).convert('RGBA')
    x, y, width, height = frame['viewBox']
    radius = width * .12
    centers = [(x+radius, y+radius, -1, -1),
               (x+width-radius, y+radius, 1, -1),
               (x+radius, y+height-radius, -1, 1),
               (x+width-radius, y+height-radius, 1, 1)]
    for cx, cy, sx, sy in centers:
        for degrees in range(91):
            angle = math.radians(degrees)
            px = int(cx + sx * (radius - 1) * math.cos(angle))
            py = int(cy + sy * (radius - 1) * math.sin(angle))
            pixel = artwork.getpixel((px, py))
            assert pixel[3] >= 240, (page['id'], 'baked corner extends inside mask', px, py)
            if frame['roundedMask']:
                assert max(pixel[:3]) >= 70, (page['id'], 'dark matte inside mask', px, py)
            samples += 1
print(f'PASS: {samples} edge pixels across all 38 originals; no transparent old corners or dark matte on the six padded images.')
