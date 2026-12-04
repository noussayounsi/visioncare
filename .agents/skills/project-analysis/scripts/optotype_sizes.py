#!/usr/bin/env python3
"""Taille des optotypes selon la distance et la calibration écran."""
import argparse, math

ROWS = [0.1, 0.2, 0.3, 0.4, 0.5, 0.7, 0.8, 1.0]
ARCMIN = math.radians(5 / 60)  # 5 minutes d'arc

def height_mm(distance_m: float, acuity: float) -> float:
    return 2 * distance_m * 1000 * math.tan(ARCMIN / 2) / acuity

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--distance", type=float, default=2.0)
    ap.add_argument("--px-per-mm", type=float, default=3.78)
    a = ap.parse_args()
    print(f"distance={a.distance} m  px/mm={a.px_per_mm}")
    for acuity in ROWS:
        h = height_mm(a.distance, acuity)
        px = h * a.px_per_mm
        print(f"acuité {acuity:>3}: {h:6.2f} mm  {px:7.1f} px  font≈{px/0.72:6.1f} px")
