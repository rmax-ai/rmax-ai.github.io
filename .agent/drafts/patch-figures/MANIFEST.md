# The Patch You Threw Away

Four SVG assets and this requested manifest. The placement directions below come from the brief. The supplied Section I heading is the only quoted article anchor available in the permitted project drafts.

## hero.svg

At the note opening, before the opening text.

A raised back lip and front fascia enclose the small gray strip. Below and to the right, two cutouts reveal the background through the violet sheet. The booking widths are 96 and 168 units, with one 1.5-unit violet seam at x = 595.

ViewBox `0 0 1200 420`. At 360px wide the dimensions are 360 × 126px. No visible lettering. The central-crop safe box is x = 300–900, y = 60–360. The artwork also fits the narrower centered square. Both the centered square crop (x = 390–810) and the centered 1.91:1 crop (approximately x = 199–1001) preserve it.

**Alt**  
A shallow review tray holds a narrow patch with one open slot. Below it, a larger violet sheet has both slots cut through and shows two bookings meeting at one edge.

**Caption**  
The complete repair sits beneath the smaller patch chosen for review.

## fig1.svg

After the opening section, immediately before “## I. What another attempt buys”.

Two time tracks meet at a dashed 10:00 guide above the three-row truth block.

ViewBox `0 0 360 282`. At 360px wide the dimensions are 360 × 282px. 12px details and 13px section headings. Filled start ticks and hollow rounded end brackets show the endpoint convention. The result words distinguish false from true.

**Alt**  
Two half-open time bars, 09:00 to 10:00 and 10:00 to 11:00, share a dashed guide at 10:00 where they touch. Reversing the arguments to the one-sided fix returns false one way and true the other, though both should be false.

**Caption**  
Reversing the arguments changes the answer for the same two bookings.

## fig2.svg

Section I, immediately after the probability table and its following code block.

Three sets of unconnected dots share a percentage axis, with one shared-start callout and three separately named endpoints.

ViewBox `0 0 360 346`. At 360px wide the dimensions are 360 × 346px. 12px details, 13px endpoint values, and 14px axis titles. Circles, squares, and triangles distinguish the series. Nested sizes at budget 1 preserve the coincident centers. Budgets have equal horizontal spacing.

**Alt**  
Directly labelled dot plot. A working patch appears in 90.0 percent of eight-attempt sequences, the first-pass policy keeps it in 49.8 percent, and the smallest-edit policy keeps it in 9.6 percent. All three series begin together at 25.0 percent on a single attempt.

**Caption**  
A working patch appears in 90.0% of eight-attempt sequences. The smallest edit wins with it in 9.6%.

## fig3.svg

Section III, immediately after the displacement paragraph.

A labeled 2 × 2 matrix shows the four outcomes, marginal totals, and a four-line transition key.

ViewBox `0 0 360 382`. At 360px wide the dimensions are 360 × 382px. 12px details, 13px totals and key heading, 14px axis titles, and 22px counts. Every cell names its outcome. The rotated four-attempt title runs beside both rows. A bracket binds the two-attempt title to both columns. Audit pass comes first on both axes.

**Alt**  
Columns show the outcome at two attempts. Rows show the outcome at four attempts for the same 256 sequences. Of the 80 initial audit passes, 45 are retained and 35 displaced. Of the 176 initial non-passes, 20 are rescued and 156 pass at neither budget. At four attempts, 65 pass and 191 do not.

**Caption**  
Extending the same 256 sequences costs 15 successes on balance.

## Self-checks

- [x] Parsed all four SVGs with ElementTree and rasterized each standalone file in memory with librsvg and Cairo at 360px wide. Checked the rendered dimensions.
- [x] Checked accessible title and description IDs, verbatim description text, explicit font families, and the absence of filters, external references, and foreign objects.
- [x] Checked the mobile minimum across all inline labels. Each inline viewBox is 360 units wide, so 12 × 360 / 360 = 12px, above 10.5px. The hero has no visible text.
- [x] Recomputed the twelve probabilities by counting sequences. Checked the marker centers against the rounded results and the four matrix counts against their marginals.
- [x] Checked each visual encoding against the non-color cues described above.

## Reproduce the checks

Run from the repository root.

```bash
cd .agent/drafts/patch-figures
python3 - <<'PY'
from ctypes import CDLL, Structure, byref, c_char_p, c_double, c_int, c_void_p
from decimal import Decimal, ROUND_HALF_UP
from itertools import product
from pathlib import Path
import re
import xml.etree.ElementTree as ET

rsvg = CDLL("librsvg-2.so.2")
cairo = CDLL("libcairo.so.2")
def bind(lib, name, result, *args):
    f = getattr(lib, name)
    f.restype, f.argtypes = result, args
    return f
class View(Structure):
    _fields_ = [(k,c_double) for k in ("x","y","width","height")]
load = bind(rsvg,"rsvg_handle_new_from_file",c_void_p,c_char_p,c_void_p)
surface = bind(cairo,"cairo_image_surface_create",c_void_p,c_int,c_int,c_int)
context = bind(cairo,"cairo_create",c_void_p,c_void_p)
render = bind(rsvg,"rsvg_handle_render_document",c_int,c_void_p,c_void_p,c_void_p,c_void_p)
alpha_data = bind(cairo,"cairo_image_surface_get_data",c_void_p,c_void_p)
from ctypes import string_at
ns = "{http://www.w3.org/2000/svg}"
brief = Path("ASTRA-BRIEF.md").read_text()
alts = re.findall(r"Alt \(verbatim\): (.*?)\nCaption \(verbatim\):", brief, re.S)
for name, alt in zip(("hero", "fig1", "fig2", "fig3"), alts):
    file = name + ".svg"
    root = ET.parse(file).getroot()
    title, desc = [root.find(ns + tag) for tag in ("title", "desc")]
    assert root.get("role") == "img" and title.text
    assert root.get("aria-labelledby").split() == [title.get("id"), desc.get("id")]
    assert desc.text == Path("MANIFEST.md").read_text().split("## " + file + "\n")[1].split("**Alt**")[1].split("**Caption**")[0].strip()
    assert all(e.tag not in (ns+"filter", ns+"foreignObject", ns+"image") and
               all(not k.endswith("href") for k in e.attrib) for e in root.iter())
    _, _, w, h = map(int, root.get("viewBox").split())
    assert root.get("width") == "100%"
    height = round(360*h/w)
    image = surface(0,360,height)
    doc = load(file.encode(),None)
    assert doc and render(doc,context(image),byref(View(0,0,360,height)),None)
    pixels = string_at(alpha_data(image),360*height*4)
    assert min(pixels[3::4]) == 255 and len(set(pixels[::4])) > 8
    labels = root.findall(ns+"text")
    assert all(t.get("font-family") == "Inter, system-ui, sans-serif" for t in labels)
    sizes = [int(t.get("font-size"))*360/w for t in labels]
    assert not sizes or min(sizes) >= 10.5
    print(file, "XML + raster OK", f"360x{height}",
          f"smallest label {min(sizes):g}px" if sizes else "no lettering")

plot = ET.parse("fig2.svg").getroot()
for j, n in enumerate((1, 2, 4, 8)):
    counts = [0, 0, 0]
    for seq in product("ABCD", repeat=n):
        counts[0] += "A" in seq
        counts[1] += next((p for p in seq if p in "AB"), None) == "A"
        counts[2] += "A" in seq and "B" not in seq
    values = [(Decimal(c)*100/4**n).quantize(Decimal(".1"), rounding=ROUND_HALF_UP)
              for c in counts]
    table = re.search(rf"^  {n}\s+([\d.]+)%\s+([\d.]+)%\s+([\d.]+)%", brief, re.M)
    assert values == list(map(Decimal, table.groups()))
    x = 51+56*j
    for i, v in enumerate(values):
        y = round(252-1.8*float(v), 3)
        if i == 0:
            assert any(float(e.get("cx")) == x and float(e.get("cy")) == y
                       for e in plot.findall(ns+"circle"))
        elif i == 1:
            assert any(abs(float(e.get("x","0"))+float(e.get("width"))/2-x)<1e-6 and
                       abs(float(e.get("y","0"))+float(e.get("height"))/2-y)<1e-6
                       for e in plot.findall(ns+"rect"))
        else:
            r = 4 if j else 2.4
            assert any(e.get("d") == f"M{x} {y-r}l{r} {2*r}h{-2*r}Z" or
                       e.get("d") == f"M{x} {y-r:g}l{r} {2*r}h{-2*r}Z"
                       for e in plot.findall(ns+"path"))
    print(n, "attempt(s):", " / ".join(f"{v}%" for v in values))
matrix = ET.parse("fig3.svg").getroot()
at = {(int(t.get("x")), int(t.get("y"))): t.text for t in matrix.findall(ns+"text") if t.get("x")}
rows = [[int(at[x,y]) for x in (154,246)] for y in (90,155)]
assert rows == [[45,20],[35,156]]
assert [sum(r) for r in rows] == [int(at[328,y]) for y in (105,170)] == [65,191]
assert list(map(sum,zip(*rows))) == [int(at[x,216]) for x in (154,246)] == [80,176]
assert sum(map(sum,rows)) == int(at[328,216]) == 256
names = [[at[x,y] for x in (154,246)] for y in (110,175)]
assert names == [["retained","rescued"],["displaced","neither"]]
from collections import Counter
passes = lambda run: "A" in run and "B" not in run
observed = Counter((passes(seq), passes(seq[:2])) for seq in product("ABCD",repeat=4))
assert rows == [[observed[r,c] for c in (True,False)] for r in (True,False)]
assert 45+35+20+156 == 256
print("Four attempts | Two: audit pass | Two: no audit pass | Total")
for label, counts, transitions in zip(("audit pass","no audit pass"), rows, names):
    print(label, *(f"{v} {n}" for v,n in zip(counts,transitions)), sum(counts), sep=" | ")
print("Total", *map(sum,zip(*rows)), sum(map(sum,rows)), sep=" | ")
print("45+35+20+156=256; 45+20=65; 35+156=191; 45+35=80; 20+156=176: OK")

# Render the named layers individually at 4x on transparent surfaces.
layer = bind(rsvg,"rsvg_handle_render_layer",c_int,c_void_p,c_void_p,c_char_p,c_void_p,c_void_p)
doc = load(b"hero.svg",None)
for name in ("tray","patch","sheet","bookings","booking-left","booking-right"):
    w,h = 4800,1680
    img = surface(0,w,h)
    assert layer(doc,context(img),("#"+name).encode(),byref(View(0,0,w,h)),None)
    alpha = string_at(alpha_data(img),w*h*4)[3::4]
    spans = [(y,len(row)-len(row.lstrip(b'\0')),len(row.rstrip(b'\0')))
             for y in range(h) if (row := alpha[y*w:(y+1)*w]).strip(b'\0')]
    box = (min(s[1] for s in spans)/4,spans[0][0]/4,max(s[2] for s in spans)/4,(spans[-1][0]+1)/4)
    assert 300 <= box[0] < box[2] <= 900 and 60 <= box[1] < box[3] <= 360
    print(name, box, "inside safe box")
PY
```

## Verification output

```text
hero.svg XML + raster OK 360x126 no lettering
fig1.svg XML + raster OK 360x282 smallest label 12px
fig2.svg XML + raster OK 360x346 smallest label 12px
fig3.svg XML + raster OK 360x382 smallest label 12px
1 attempt(s): 25.0% / 25.0% / 25.0%
2 attempt(s): 43.8% / 37.5% / 31.3%
4 attempt(s): 68.4% / 46.9% / 25.4%
8 attempt(s): 90.0% / 49.8% / 9.6%
Four attempts | Two: audit pass | Two: no audit pass | Total
audit pass | 45 retained | 20 rescued | 65
no audit pass | 35 displaced | 156 neither | 191
Total | 80 | 176 | 256
45+35+20+156=256; 45+20=65; 35+156=191; 45+35=80; 20+156=176: OK
tray (410.25, 69.25, 677.75, 137.75) inside safe box
patch (492.0, 94.0, 605.0, 118.0) inside safe box
sheet (477.0, 161.0, 785.0, 348.0) inside safe box
bookings (499.0, 263.0, 763.0, 321.0) inside safe box
booking-left (499.0, 263.0, 595.0, 321.0) inside safe box
booking-right (595.0, 263.0, 763.0, 321.0) inside safe box
```
