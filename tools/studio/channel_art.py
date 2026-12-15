#!/usr/bin/env python
"""Channel art package (TASK-016) -> <episodes dir>/_channel/   (content, not git)
    python tools/studio/channel_art.py [episode-id]      # tagline from the episode's episode.yaml `channel.tagline`

  profile-800.png          800x800 (YouTube shows a circle)           kit composition ChannelProfile
  watermark-150.png        300x300 transparent, < 1 MB                 mark-noring.png (YouTube Studio > Branding > Video watermark)
  banner-2560x1440.png     2560x1440, < 6 MB                           kit composition ChannelBanner (content inside the 1546x423 safe area)
  channel-art-preview.png  banner + safe-area box + profile in a circle (for checking only)
"""
import os, subprocess, sys
import yaml
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'lib'))
from episodes_dir import REPO, episodes_root, episode_dir  # noqa: E402

KIT = os.path.join(REPO, 'packages', 'kit')
BRAND = os.path.join(KIT, 'public', 'brand')
out = os.path.join(episodes_root(), '_channel')
os.makedirs(out, exist_ok=True)

tagline = 'The systems behind the code.'
if len(sys.argv) > 1:
    ep = yaml.safe_load(open(os.path.join(episode_dir(sys.argv[1]), 'episode.yaml'), encoding='utf-8')) or {}
    tagline = (ep.get('channel') or {}).get('tagline', tagline)

def still(comp, file, props=None):
    cmd = ['npx', 'remotion', 'still', 'src/index.ts', comp, f'"{file}"', '--image-format=png', '--timeout=120000']
    if props:
        pf = os.path.join(out, '.props.json'); open(pf, 'w', encoding='utf-8').write(__import__('json').dumps(props)); cmd.append(f'--props="{pf}"')
    r = subprocess.run(' '.join(cmd), cwd=KIT, shell=True, capture_output=True, text=True)
    if r.returncode: raise SystemExit(f'{comp} failed:\n{r.stderr}{r.stdout}')
    if props: os.remove(pf)

profile, banner = os.path.join(out, 'profile-800.png'), os.path.join(out, 'banner-2560x1440.png')
still('ChannelProfile', profile)
still('ChannelBanner', banner, {'tagline': tagline})

# watermark: the ring-less mark on a transparent 300x300 square, 8% padding (YouTube shows it ~150 px, so the thin ring would turn to mush)
mark = Image.open(os.path.join(BRAND, 'mark-noring.png')).convert('RGBA')
S, pad = 300, 24
mark.thumbnail((S - 2 * pad, S - 2 * pad), Image.LANCZOS)
wm = Image.new('RGBA', (S, S), (0, 0, 0, 0)); wm.paste(mark, ((S - mark.width) // 2, (S - mark.height) // 2), mark)
wm_path = os.path.join(out, 'watermark-150.png'); wm.save(wm_path, optimize=True)

# preview: banner with the safe-area box, + the profile picture inside a circle mask (what YouTube shows)
b = Image.open(banner).convert('RGB'); d = ImageDraw.Draw(b)
cx, cy = b.width // 2, b.height // 2
d.rectangle((cx - 773, cy - 211.5, cx + 773, cy + 211.5), outline=(255, 214, 0), width=6)
d.text((cx - 765, cy - 205), 'safe area 1546x423', fill=(255, 214, 0))
d.rectangle((0, 0, b.width - 1, b.height - 1), outline=(255, 255, 255), width=2)
p = Image.open(profile).convert('RGB').resize((400, 400), Image.LANCZOS)
m = Image.new('L', (400, 400), 0); ImageDraw.Draw(m).ellipse((0, 0, 399, 399), fill=255)
bgp = Image.new('RGB', (b.width, 460), (24, 24, 24)); bgp.paste(p, (80, 30), m)
chk = Image.new('RGBA', (400, 400), (90, 90, 90, 255)); chk.alpha_composite(wm.resize((150, 150), Image.LANCZOS), (125, 125))
bgp.paste(chk.convert('RGB'), (580, 30))
ImageDraw.Draw(bgp).text((80, 440), 'profile (circle mask)', fill=(200, 200, 200)); ImageDraw.Draw(bgp).text((580, 440), 'watermark @150px on grey', fill=(200, 200, 200))
sheet = Image.new('RGB', (b.width, b.height + bgp.height)); sheet.paste(b, (0, 0)); sheet.paste(bgp, (0, b.height))
sheet.resize((sheet.width // 2, sheet.height // 2), Image.LANCZOS).save(os.path.join(out, 'channel-art-preview.png'))

for f in ('profile-800.png', 'watermark-150.png', 'banner-2560x1440.png', 'channel-art-preview.png'):
    print(f'{f}  {os.path.getsize(os.path.join(out, f)) // 1024} KB  {Image.open(os.path.join(out, f)).size}')
