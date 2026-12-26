"""Resize the owner's approved PNG without redrawing, recolouring or removing details.

Development-only dependency: Pillow 11.3.0. Run with --check to verify outputs.
The archived SVGs in assets/icons are not the current branding source.
"""
from io import BytesIO
from pathlib import Path
import argparse
import hashlib
import json

from PIL import Image, ImageColor, PngImagePlugin

ROOT = Path(__file__).resolve().parents[1]
CONFIG = json.loads((ROOT / "config/brand-assets.json").read_text())
SOURCE = ROOT / CONFIG["source"]
CROP = tuple(CONFIG["sourceCrop"])
OUTPUTS = CONFIG["outputs"]
ICC_PROFILE = Image.open(SOURCE).info.get("icc_profile")
PNG_PROFILE = PngImagePlugin.PngInfo()
if not ICC_PROFILE:
    PNG_PROFILE.add(b"sRGB", b"\x00")


def png(image):
    output = BytesIO()
    image.save(output, format="PNG", optimize=True, icc_profile=ICC_PROFILE, pnginfo=PNG_PROFILE)
    return output.getvalue()


def panel(art, size, height):
    scaled = art.resize((round(art.width * height / art.height), height), Image.Resampling.LANCZOS)
    result = Image.new("RGB", (size, size), CONFIG["backgroundColor"])
    result.paste(scaled, ((size - scaled.width) // 2, (size - scaled.height) // 2))
    return result


def generate():
    assert hashlib.sha256(SOURCE.read_bytes()).hexdigest() == CONFIG["sourceSha256"], "Source changed: review the approved logo and crop before generating"
    source = Image.open(SOURCE).convert("RGB")
    assert list(source.size) == CONFIG["sourceSize"], "Unexpected source dimensions"
    art = source.crop(CROP)
    icon = panel(art, 1024, CONFIG["iconArtworkHeight"])
    # The complete opaque source rectangle fits inside the adaptive safe circle.
    # The flat configured background extends to the mask edge.
    foreground = panel(art, 1024, CONFIG["adaptiveArtworkHeight"]).convert("RGBA")
    images = {
        OUTPUTS["icon"]: icon,
        OUTPUTS["adaptiveForeground"]: foreground,
        OUTPUTS["splash"]: icon,
        OUTPUTS["favicon"]: icon.resize((64, 64), Image.Resampling.LANCZOS),
        OUTPUTS["brandMark"]: icon.resize((128, 128), Image.Resampling.LANCZOS),
        OUTPUTS["playStore"]: icon.resize((512, 512), Image.Resampling.LANCZOS).convert("RGBA"),
    }
    images[OUTPUTS["playStoreAlias"]] = images[OUTPUTS["playStore"]]
    outputs = {name: png(image) for name, image in images.items()}
    manifest = {
        "source": str(SOURCE.relative_to(ROOT)),
        "sourceSha256": hashlib.sha256(SOURCE.read_bytes()).hexdigest(),
        "sourceSize": list(source.size),
        "sourceCrop": list(CROP),
        "operations": "Approved full source rectangle, proportional Lanczos resize, centre on configured background; no redraw/recolour/background removal",
        "adaptiveSafeCircleDiameter": "66/108 of 1024 px; coloured pixels verified by --check",
        "outputs": {name: {"size": list(images[name].size), "mode": images[name].mode, "sha256": hashlib.sha256(data).hexdigest()} for name, data in outputs.items()},
    }
    outputs["assets/branding/generated-assets.json"] = (json.dumps(manifest, ensure_ascii=False, indent=2) + "\n").encode()
    # Check actual logo geometry rather than merely checking its square dimensions.
    background = ImageColor.getrgb(CONFIG["backgroundColor"])
    for y in range(foreground.height):
        for x in range(foreground.width):
            r, g, b, _ = foreground.getpixel((x, y))
            if (r, g, b) != background:
                assert (x - 512) ** 2 + (y - 512) ** 2 < (1024 * 33 / 108) ** 2, "Logo outside adaptive safe circle"
    return outputs


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    for name, data in generate().items():
        target = ROOT / name
        if args.check:
            assert target.read_bytes() == data, f"Stale asset: {name}"
        else:
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
    print("PASS: approved source, deterministic outputs and adaptive safe circle" if args.check else "Generated approved-logo assets")
