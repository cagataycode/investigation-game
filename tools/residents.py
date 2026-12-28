"""One-time migration of the old residents.bin to a standalone hand mesh.

Run with a path to the legacy binary. No other project assets are needed.
Only the hand positions, normals and triangles are retained.
"""
from pathlib import Path
import struct
import sys

source = Path(sys.argv[1]).read_bytes()
offset = 0
for name in ['head', 'eyes', 'upper', 'lower', 'hand']:
    n, k = struct.unpack_from('<HH', source, offset)
    offset += 4
    pos = source[offset:offset+6*n]
    offset += 10*n  # Discard atlas coordinates.
    normals = source[offset:offset+4*n]
    offset += 4*n
    triangles = source[offset:offset+6*k]
    offset += 6*k
assert offset == len(source)
destination = Path(__file__).resolve().parents[1] / 'assets' / 'hand.bin'
destination.write_bytes(struct.pack('<HH', n, k) + pos + normals + triangles)
