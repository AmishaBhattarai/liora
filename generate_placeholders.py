#!/usr/bin/env python3
"""
Generates elegant, on-brand SVG placeholder images for the Liora demo catalog.
These are simple line-art illustrations on soft gradient backgrounds so the
storefront looks polished out of the box. Replace files in
frontend/images/products/ with real product photography later
(keep the same filenames, or update products.json with new filenames).
"""
import os

OUT_DIR = "/home/claude/liora/frontend/images/products"
os.makedirs(OUT_DIR, exist_ok=True)

NAVY = "#0A3472"
GREEN = "#537E5E"
GOLD = "#C9A66B"

# Background gradient pairs (soft, on-brand)
BG_VARIANTS = [
    ("#FBF8F4", "#F0E6DA"),  # warm cream -> sand
    ("#F3F6F3", "#DCE7DE"),  # pale mint -> sage
    ("#F1F4F8", "#DCE4F0"),  # pale powder -> navy tint
    ("#FAF3EE", "#F0E0D6"),  # blush -> warm beige
    ("#F6F4EF", "#E8E1D3"),  # ivory -> taupe
]

# Build a perfectly symmetric hourglass silhouette path
def hourglass_path():
    cx = 250
    # (y, half-width) control points from top to bottom
    pts = [(60, 55), (105, 68), (175, 48), (255, 85), (335, 0)]
    left = []
    right = []
    for y, hw in pts:
        left.append((cx - hw, y))
        right.append((cx + hw, y))
    d = f"M{left[0][0]:.0f} {left[0][1]:.0f} "
    for i in range(1, len(left)):
        x0, y0 = left[i-1]
        x1, y1 = left[i]
        cy = (y0 + y1) / 2
        d += f"C {x0:.0f} {cy:.0f}, {x1:.0f} {cy:.0f}, {x1:.0f} {y1:.0f} "
    for i in range(len(right) - 1, 0, -1):
        x0, y0 = right[i]
        x1, y1 = right[i-1]
        cy = (y0 + y1) / 2
        d += f"C {x0:.0f} {cy:.0f}, {x1:.0f} {cy:.0f}, {x1:.0f} {y1:.0f} "
    d += "Z"
    return d

HOURGLASS = hourglass_path()

ICONS = {
    # Front-view bra silhouette: two D-cups, center gore, band + straps
    "bra": '''
    <g stroke="{navy}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.85">
      <path d="M250 130 C 250 100, 220 90, 195 100 C 165 112, 150 145, 160 175 C 170 205, 205 218, 245 200 L 250 130 Z"/>
      <path d="M250 130 C 250 100, 280 90, 305 100 C 335 112, 350 145, 340 175 C 330 205, 295 218, 255 200 L 250 130 Z"/>
      <path d="M140 178 C 175 205, 325 205, 360 178"/>
      <path d="M195 100 C 188 75, 198 55, 220 48"/>
      <path d="M305 100 C 312 75, 302 55, 280 48"/>
    </g>
    <line x1="250" y1="125" x2="250" y2="200" stroke="{gold}" stroke-width="2" opacity="0.8"/>
    ''',
    # Panty / brief silhouette with waistband
    "panty": '''
    <g stroke="{navy}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.85">
      <path d="M158 132 L 342 132 C 348 168, 336 212, 312 245 C 290 274, 268 288, 250 295 C 232 288, 210 274, 188 245 C 164 212, 152 168, 158 132 Z"/>
      <path d="M158 132 C 210 148, 290 148, 342 132"/>
    </g>
    <g stroke="{green}" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.7">
      <path d="M205 165 C 212 195, 228 222, 250 240"/>
      <path d="M295 165 C 288 195, 272 222, 250 240"/>
    </g>
    <circle cx="250" cy="130" r="4" fill="{gold}"/>
    ''',
    # Curvy hourglass figure silhouette (echoes the logo's flowing body line)
    "plus": '''
    <g stroke="{navy}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.85">
      <path d="''' + HOURGLASS + '''"/>
    </g>
    <path d="M105 110 A 175 175 0 0 1 115 345" stroke="{green}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.55"/>
    <path d="M395 345 A 175 175 0 0 0 385 110" stroke="{gold}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.55"/>
    ''',
    # Nightgown / robe silhouette
    "night": '''
    <g stroke="{navy}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.85">
      <path d="M210 70 C 210 55, 290 55, 290 70 L 300 105 L 335 95 L 355 138 L 318 162 L 322 350 L 178 350 L 182 162 L 145 138 L 165 95 L 200 105 Z"/>
      <path d="M222 70 C 232 92, 268 92, 278 70"/>
    </g>
    <path d="M250 165 L 250 350" stroke="{green}" stroke-width="2" stroke-dasharray="3 9" opacity="0.6"/>
    <circle cx="250" cy="200" r="3" fill="{gold}"/>
    <circle cx="250" cy="240" r="3" fill="{gold}"/>
    ''',
    # Honeymoon: soft heart with ribbon flourish
    "honeymoon": '''
    <g fill="{navy}" opacity="0.85">
      <path d="M250 175 C 215 115, 140 140, 140 195 C 140 245, 200 280, 250 325 C 300 280, 360 245, 360 195 C 360 140, 285 115, 250 175 Z"/>
    </g>
    <g stroke="{gold}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.9">
      <path d="M165 360 C 210 340, 290 340, 335 360"/>
      <circle cx="250" cy="350" r="6" fill="{gold}" stroke="none"/>
    </g>
    <g stroke="{green}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.7">
      <path d="M120 215 C 100 205, 100 180, 120 172"/>
      <path d="M380 215 C 400 205, 400 180, 380 172"/>
    </g>
    ''',
    # Slippers: a comfy pair, top-down view, side by side
    "slippers": '''
    <g stroke="{navy}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.85">
      <ellipse cx="175" cy="270" rx="65" ry="105"/>
      <path d="M120 215 C 145 180, 205 180, 230 215" stroke-width="3"/>
      <ellipse cx="325" cy="270" rx="65" ry="105"/>
      <path d="M270 215 C 295 180, 355 180, 380 215" stroke-width="3"/>
    </g>
    <circle cx="175" cy="195" r="5" fill="{gold}"/>
    <circle cx="325" cy="195" r="5" fill="{gold}"/>
    ''',
}

PRODUCTS = [
    # (filename, category icon, bg variant index)
    ("bra-1.svg", "bra", 0),
    ("bra-2.svg", "bra", 1),
    ("bra-3.svg", "bra", 2),
    ("bra-4.svg", "bra", 3),
    ("panty-1.svg", "panty", 1),
    ("panty-2.svg", "panty", 0),
    ("panty-3.svg", "panty", 2),
    ("panty-4.svg", "panty", 4),
    ("plus-1.svg", "plus", 3),
    ("plus-2.svg", "plus", 2),
    ("plus-3.svg", "plus", 0),
    ("plus-4.svg", "plus", 1),
    ("night-1.svg", "night", 2),
    ("night-2.svg", "night", 4),
    ("night-3.svg", "night", 1),
    ("night-4.svg", "night", 0),
    ("honeymoon-1.svg", "honeymoon", 3),
    ("honeymoon-2.svg", "honeymoon", 0),
    ("honeymoon-3.svg", "honeymoon", 4),
    ("honeymoon-4.svg", "honeymoon", 3),
    ("slippers-1.svg", "slippers", 1),
    ("slippers-2.svg", "slippers", 2),
    ("slippers-3.svg", "slippers", 0),
    ("slippers-4.svg", "slippers", 4),
    ("hero-cover.svg", "plus", 2),
]

TEMPLATE = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="500" height="500">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="{c1}"/>
      <stop offset="100%" stop-color="{c2}"/>
    </linearGradient>
  </defs>
  <rect width="500" height="500" fill="url(#bg)"/>
  <rect x="14" y="14" width="472" height="472" fill="none" stroke="{navy}" stroke-width="1" opacity="0.15"/>
  {icon}
</svg>'''

for filename, icon_key, bg_idx in PRODUCTS:
    c1, c2 = BG_VARIANTS[bg_idx]
    icon_svg = ICONS[icon_key].format(navy=NAVY, green=GREEN, gold=GOLD)
    svg = TEMPLATE.format(c1=c1, c2=c2, navy=NAVY, icon=icon_svg)
    with open(os.path.join(OUT_DIR, filename), "w") as f:
        f.write(svg)

print(f"Generated {len(PRODUCTS)} placeholder images in {OUT_DIR}")
