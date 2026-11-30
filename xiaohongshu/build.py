"""Build the offline mini-tool ZIP from the current roster and original PNGs."""

import ast
import json
from io import BytesIO
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

from PIL import Image


SOURCE = Path(__file__).resolve().parent
ROOT = SOURCE.parent
LIMIT = 10 * 1024 * 1024
TARGET = 2 * 1024 * 1024
FILE_LIMIT = 200
ATLAS_COLUMNS = 8
ATLAS_CAPACITY = ATLAS_COLUMNS * 8
ATLAS_GUTTER = 4
OUTPUT = SOURCE / "dist" / "loco-grass-xiaohongshu.zip"
BASE_FILES = {
    "index.html": SOURCE / "index.html",
    "styles.css": SOURCE / "styles.css",
    "app.js": SOURCE / "app.js",
    "roster.js": ROOT / "roster.js",
    "wheel.js": ROOT / "wheel.js",
}


def family_names():
    source = BASE_FILES["roster.js"].read_text(encoding="utf-8-sig")
    roster = ast.literal_eval(source[source.index("{"):source.rindex("}") + 1])
    return sorted({name for families in roster.values() for name in families})


def portrait_files(families):
    originals = ROOT / "pics" / "avatar"
    paths = {family: originals / f"{family}家族.png" for family in families}
    if "刺轮砣" in paths and not paths["刺轮砣"].is_file():
        paths["刺轮砣"] = originals / "刺轮蛇家族.png"
    missing = [family for family, path in paths.items() if not path.is_file()]
    if missing:
        raise ValueError("缺少头像，请先补齐 pics/avatar：" + "、".join(missing))
    return paths


def write_atlases(archive, kind, paths, size, quality):
    assets = {}
    entries = list(paths.items())
    stride = size + ATLAS_GUTTER
    for start in range(0, len(entries), ATLAS_CAPACITY):
        batch = entries[start:start + ATLAS_CAPACITY]
        columns = min(ATLAS_COLUMNS, len(batch))
        rows = (len(batch) + columns - 1) // columns
        atlas = Image.new("RGBA", (columns * stride, rows * stride))
        target = f"assets/{kind}-{start // ATLAS_CAPACITY + 1}.webp"
        for index, (family, source) in enumerate(batch):
            x = (index % columns) * stride
            y = (index // columns) * stride
            with Image.open(source) as original:
                image = original.convert("RGBA")
                scale = size / max(image.size)
                dimensions = tuple(max(1, round(side * scale)) for side in image.size)
                image = image.resize(dimensions, Image.Resampling.LANCZOS)
                atlas.paste(image, (x + (size - image.width) // 2, y + (size - image.height) // 2))
            assets[family] = [f"./{target}", x, y, size]
        data = BytesIO()
        atlas.save(data, format="WEBP", quality=quality, method=4)
        archive.writestr(target, data.getvalue())
    return assets


def bundle(files, portraits, logos, size, quality):
    buffer = BytesIO()
    with ZipFile(buffer, "w", ZIP_DEFLATED, compresslevel=8) as archive:
        for name, content in files.items():
            archive.writestr(name, content)
        asset_map = {
            "avatars": write_atlases(archive, "avatars", portraits, size, quality),
            "logos": write_atlases(archive, "logos", logos, size, quality),
        }
        manifest = json.dumps(asset_map, ensure_ascii=False, separators=(",", ":"))
        archive.writestr("assets.js", f"const miniAssets = {manifest};\n")
        file_count = len(archive.infolist())
    return buffer.getvalue(), file_count


def main():
    families = family_names()
    portraits = portrait_files(families)
    logo_folder = ROOT / "pics" / "logo"
    logos = {
        family: path for family in families
        if (path := logo_folder / f"{family}家族.png").is_file()
    }
    files = {name: path.read_bytes() for name, path in BASE_FILES.items()}
    size, quality = 224, 84
    payload, file_count = bundle(files, portraits, logos, size, quality)
    if len(payload) > TARGET:
        size, quality = 192, 78
        payload, file_count = bundle(files, portraits, logos, size, quality)
    if len(payload) > LIMIT:
        raise ValueError("ZIP 超过 10 MiB，请压缩素材后再打包。")
    if file_count > FILE_LIMIT:
        raise ValueError(f"ZIP 有 {file_count} 个文件，超过小红书的 {FILE_LIMIT} 个文件上限。")

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    pending = OUTPUT.with_suffix(".tmp")
    pending.write_bytes(payload)
    pending.replace(OUTPUT)
    print(f"素材 {len(portraits)} 张头像、{len(logos)} 张徽章，图集单格 {size}px。")
    print(f"{OUTPUT} ({file_count} 个文件，{len(payload) / 1024 / 1024:.2f} MiB)")


if __name__ == "__main__":
    main()
