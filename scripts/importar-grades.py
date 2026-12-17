#!/usr/bin/env python3
"""Recorta grades 2x2 de entrada-grades/ em fotos WebP 1080x720 (3:2) em public/fotos/."""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFEST_PATH = ROOT / "prompts-fotos" / "manifesto-lotes.json"
INPUT_DIR = ROOT / "entrada-grades"
OUTPUT_DIR = ROOT / "public" / "fotos"
VALID_EXTS = (".png", ".jpg", ".jpeg", ".webp")
TARGET_W, TARGET_H = 1080, 720


def probe_size(img_path: Path) -> tuple[int, int]:
    cmd = [
        "ffprobe", "-v", "error", "-select_streams", "v:0",
        "-show_entries", "stream=width,height", "-of", "csv=s=x:p=0", str(img_path),
    ]
    out = subprocess.check_output(cmd, text=True).strip()
    w, h = out.split("x")
    return int(w), int(h)


def convert_crop(src: Path, dst: Path, crop_expr: str | None, quality: int) -> None:
    vf_parts = []
    if crop_expr:
        vf_parts.append(crop_expr)
    vf_parts.append(f"scale={TARGET_W}:{TARGET_H}:force_original_aspect_ratio=increase:flags=lanczos")
    vf_parts.append(f"crop={TARGET_W}:{TARGET_H}")
    with tempfile.NamedTemporaryFile(suffix=".png") as tmp:
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", str(src), "-vf", ",".join(vf_parts), tmp.name],
            check=True,
        )
        subprocess.run(
            ["cwebp", "-q", str(quality), "-m", "6", "-quiet", tmp.name, "-o", str(dst)],
            check=True,
        )


def quadrant_crop(w: int, h: int, quad: str, margin: float) -> str:
    hw, hh = w / 2.0, h / 2.0
    mx, my = int(hw * margin), int(hh * margin)
    cw, ch = int(hw - 2 * mx), int(hh - 2 * my)
    x0 = mx if quad in ("tl", "bl") else int(hw + mx)
    y0 = my if quad in ("tl", "tr") else int(hh + my)
    return f"crop={cw}:{ch}:{x0}:{y0}"


def find_batch_file(lote_id: str, numero: int) -> Path | None:
    candidates = [
        lote_id,
        f"lote-{numero}",
        f"lote{numero:02d}",
        f"lote{numero}",
        f"{numero:02d}",
        str(numero),
    ]
    for stem in candidates:
        for ext in VALID_EXTS:
            p = INPUT_DIR / f"{stem}{ext}"
            if p.exists():
                return p
    return None


def show_status(manifest: dict) -> None:
    existing = {p.stem for p in OUTPUT_DIR.glob("*.webp")}
    done_recipes = 0
    pending_lotes = []
    for lote in manifest["lotes"]:
        ids = [r["id"] for r in lote["receitas"]]
        ok = sum(1 for rid in ids if rid in existing)
        done_recipes += ok
        if ok < len(ids):
            pending_lotes.append(f"{lote['lote']} ({ok}/{len(ids)})")
    total = manifest["totalReceitas"]
    print(f"Progresso: {done_recipes}/{total} receitas com foto ({len(pending_lotes)} lotes pendentes)")
    if pending_lotes:
        preview = ", ".join(pending_lotes[:15])
        extra = f" ... (+{len(pending_lotes) - 15})" if len(pending_lotes) > 15 else ""
        print(f"Pendentes: {preview}{extra}")


def process_singles(all_ids: set[str], quality: int, force: bool) -> int:
    count = 0
    for p in sorted(INPUT_DIR.iterdir()):
        if p.suffix.lower() not in VALID_EXTS or p.stem not in all_ids:
            continue
        dst = OUTPUT_DIR / f"{p.stem}.webp"
        if dst.exists() and not force:
            continue
        convert_crop(p, dst, None, quality)
        kb = dst.stat().st_size / 1024
        print(f"  [avulsa] {p.name} -> {dst.name} ({kb:.0f} KB)")
        count += 1
    return count


def main() -> None:
    parser = argparse.ArgumentParser(description="Importa grades 2x2 para public/fotos/*.webp")
    parser.add_argument("--lote", help="Processa apenas um lote (ex.: lote-01)")
    parser.add_argument("--margem", type=float, default=0.02, help="Corte interno anti-borda (padrao: 0.02)")
    parser.add_argument("--qualidade", type=int, default=82, help="Qualidade WebP (padrao: 82)")
    parser.add_argument("--force", action="store_true", help="Sobrescreve fotos ja existentes")
    parser.add_argument("--status", action="store_true", help="Mostra apenas o progresso")
    args = parser.parse_args()

    if not MANIFEST_PATH.exists():
        sys.exit("Manifesto nao encontrado. Rode primeiro: python3 scripts/gerar-prompts-grade.py")

    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    if args.status:
        show_status(manifest)
        return

    INPUT_DIR.mkdir(parents=True, exist_ok=True)
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    all_ids = {r["id"] for b in manifest["lotes"] for r in b["receitas"]}
    imported = 0

    for lote in manifest["lotes"]:
        if args.lote and lote["lote"] != args.lote:
            continue
        src = find_batch_file(lote["lote"], lote["numero"])
        if not src:
            continue
        w, h = probe_size(src)
        print(f"Processando {lote['lote']} ({src.name}, {w}x{h}):")
        for r in lote["receitas"]:
            dst = OUTPUT_DIR / f"{r['id']}.webp"
            if dst.exists() and not args.force:
                print(f"  [ok] {dst.name} (ja existe)")
                continue
            crop = quadrant_crop(w, h, r["quadrante"], args.margem)
            convert_crop(src, dst, crop, args.qualidade)
            kb = dst.stat().st_size / 1024
            print(f"  [novo] {r['posicao']} -> {dst.name} ({kb:.0f} KB)")
            imported += 1

    if not args.lote:
        imported += process_singles(all_ids, args.qualidade, args.force)

    print(f"\nConcluido: {imported} foto(s) importada(s).")
    show_status(manifest)


if __name__ == "__main__":
    main()
