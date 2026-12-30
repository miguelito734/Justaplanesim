#!/usr/bin/env python3
"""Reproduce the regional DEM from the Copernicus COG. Requires GDAL and Python 3."""
import base64, hashlib, json, pathlib, subprocess, sys
SOURCE = "https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_S24_00_W047_00_DEM/Copernicus_DSM_COG_10_S24_00_W047_00_DEM.tif"
N = 360
source = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else pathlib.Path("sp-copdem.tif")
if not source.exists():
    subprocess.run(["curl", "-fL", SOURCE, "-o", str(source)], check=True)
digest = hashlib.sha256(source.read_bytes()).hexdigest()
result = subprocess.check_output(["gdal_translate", "-q", "-of", "XYZ", "-r", "average", "-outsize", str(N), str(N), str(source), "/vsistdout/"], text=True)
rows = [tuple(map(float, l.split())) for l in result.splitlines()]
assert len(rows) == N*N and all(-100 <= row[2] <= 3500 for row in rows)
# Zigzag signed varints, row-local delta. Quantize only after averaging the source raster.
values = [round(r[2]) for r in rows]
data = bytearray()
for i, val in enumerate(values):
    d = val - (values[i-1] if i % N else 0)
    d = 2*d if d >= 0 else -2*d-1
    while d >= 128:
        data.append((d & 127) | 128)
        d >>= 7
    data.append(d)
out = {
    "source": SOURCE, "sha256": digest, "dataset": "Copernicus DEM GLO-30 Public (2021 release)",
    "columns": N, "rows": N, "west": rows[0][0], "east": rows[N-1][0],
    "north": rows[0][1], "south": rows[-1][1], "minMeters": min(values), "maxMeters": max(values),
    "encoding": "row-delta-zigzag-varint-base64", "data": base64.b64encode(data).decode("ascii")
}
path = pathlib.Path(__file__).resolve().parents[1] / "lib/world/data/sp-dem.json"
path.write_text(json.dumps(out, separators=(",", ":")) + "\n", encoding="utf-8")
print(f"{N}x{N}; {out['minMeters']} to {out['maxMeters']}m; {path.stat().st_size} bytes; source SHA-256 {digest}")
