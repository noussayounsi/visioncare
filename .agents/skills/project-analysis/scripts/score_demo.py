#!/usr/bin/env python3
"""Implémentation de référence du score de recommandation VisionCare."""
import argparse, json, pathlib

W = dict(budget=30, shape=25, color=15, material=15, brand=10, style=5)
SEED = pathlib.Path(__file__).resolve().parent.parent / "references" / "glasses.seed.json"

def cat(value, choices):
    return 0.5 if not choices else (1.0 if value in choices else 0.0)

def budget_score(price, budget):
    if not budget: return 0.5, False
    if price <= budget: return 1.0, False
    if price > 1.3 * budget: return 0.0, True
    return 1 - (price - budget) / (0.3 * budget), False

def score(g, prefs):
    b, excluded = budget_score(g["price_cents"], prefs.get("budget_cents"))
    if excluded: return None
    styles = prefs.get("styles") or []
    st = 0.5 if not styles else len(set(styles) & set(g["styles"])) / len(styles)
    parts = dict(budget=b, shape=cat(g["shape"], prefs.get("shapes")), color=cat(g["color"], prefs.get("colors")),
                 material=cat(g["material"], prefs.get("materials")), brand=cat(g["brand"], prefs.get("brands")), style=st)
    total = round(100 * sum(W[k] * v for k, v in parts.items()) / sum(W.values()))
    return total, parts

def explain(g, parts, prefs):
    pos, neg = [], []
    if prefs.get("budget_cents") and parts["budget"] == 1:
        pos.append(f"{(prefs['budget_cents'] - g['price_cents']) / 100:.0f} € sous votre budget")
    if prefs.get("shapes") and parts["shape"] == 1: pos.append(f"Forme {g['shape']} comme demandé")
    if prefs.get("materials") and parts["material"] == 1: pos.append(f"Matière {g['material']}")
    if prefs.get("colors") and parts["color"] == 1: pos.append(f"Couleur {g['color']}")
    if prefs.get("brands") and parts["brand"] == 1: pos.append(f"Marque {g['brand']}")
    if prefs.get("colors") and parts["color"] == 0: neg.append("Couleur différente de votre choix")
    if prefs.get("shapes") and parts["shape"] == 0: neg.append("Forme différente de votre choix")
    return pos[:3], neg[:1]

def rank(glasses, prefs):
    out = []
    for g in glasses:
        r = score(g, prefs)
        if r is None: continue
        total, parts = r
        out.append((total, abs(g["price_cents"] - (prefs.get("budget_cents") or g["price_cents"])), g["name"], g, parts))
    out.sort(key=lambda t: (-t[0], t[1], t[2]))
    return out

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--budget", type=float, default=0)
    for k in ("shapes", "colors", "materials", "brands", "styles"): ap.add_argument(f"--{k}", nargs="*", default=[])
    a = ap.parse_args()
    prefs = dict(budget_cents=int(a.budget * 100), shapes=a.shapes, colors=a.colors, materials=a.materials, brands=a.brands, styles=a.styles)
    for total, _, _, g, parts in rank(json.loads(SEED.read_text()), prefs)[:6]:
        pos, neg = explain(g, parts, prefs)
        print(f"{total:3d}  {g['name']:<10} {g['brand']:<13} {g['price_cents']/100:>6.0f}€  +{pos} -{neg}")
