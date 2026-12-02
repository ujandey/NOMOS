"""Rebuild data/banknotes.csv from the UCI Banknote Authentication ZIP (see README)."""
import csv
import hashlib
import io
import math
import sys
from collections import defaultdict
from pathlib import Path
from zipfile import ZipFile

archive = Path(sys.argv[1]).read_bytes()
if hashlib.sha256(archive).hexdigest() != "1e2acd9a2085fadf3d8145c12d3d22af853320d52294a6590c2eaf75fdc05227":
    raise ValueError("Expected the original UCI Banknote Authentication archive")
with ZipFile(io.BytesIO(archive)) as zipped:
    lines = zipped.read("data_banknote_authentication.txt").decode().splitlines()

# Reserve every fourth row before estimating class frequencies by variance bin.
bins = defaultdict(list)
held_out = []
for index, row in enumerate(csv.reader(lines)):
    variance_bin, label = math.floor(float(row[0])), int(row[-1])
    if index % 4 == 0:
        held_out.append((index + 1, variance_bin, label))
    else:
        bins[variance_bin].append(label)

path = Path(__file__).resolve().parents[1] / "data" / "banknotes.csv"
with path.open("w", newline="", encoding="utf8") as output:
    writer = csv.writer(output, lineterminator="\n")
    writer.writerow(["id", "label", "score"])
    for row_id, variance_bin, label in held_out:
        training_labels = bins[variance_bin]
        probability = (1 + sum(training_labels)) / (2 + len(training_labels))
        writer.writerow([row_id, label, f"{probability:.8f}"])
