#!/usr/bin/env python3
"""Gera o manifesto JSON e os 55 prompts de grade 2x2 para as receitas sem foto."""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MENUS_DIR = ROOT / "src" / "data" / "menus"
FOTOS_DIR = ROOT / "public" / "fotos"
OUT_DIR = ROOT / "prompts-fotos"

MENU_ORDER = [
    ("economico", "Econômico"),
    ("fit", "Fitness"),
    ("gourmet", "Gourmet"),
    ("vegetariano", "Vegetariano/Vegano"),
]

QUADRANT_LABELS = [
    ("tl", "Superior Esquerdo"),
    ("tr", "Superior Direito"),
    ("bl", "Inferior Esquerdo"),
    ("br", "Inferior Direito"),
]

STYLE_HEADER = (
    "Crie uma única imagem em proporção 3:2 dividida em uma grade exata 2x2 "
    "(4 fotografias independentes de mesmo tamanho, encostadas borda a borda, "
    "sem bordas brancas grossas, sem texto, sem números, sem legendas e sem marcas d'água). "
    "Estilo unificado nos 4 quadros: fotografia gastronômica editorial de ceia de Natal brasileira, "
    "iluminação quente e aconchegante com bokeh dourado suave ao fundo, mesa de madeira rústica ou "
    "travessas elegantes de cerâmica/vidro, ângulo de 45 graus, textura apetitosa e ultra realista."
)


def load_missing_recipes() -> list[dict]:
    existing = {p.stem for p in FOTOS_DIR.glob("*.webp")}
    missing: list[dict] = []
    for menu_id, menu_label in MENU_ORDER:
        items = json.loads((MENUS_DIR / f"{menu_id}.json").read_text(encoding="utf-8"))
        for r in items:
            if r["id"] not in existing:
                missing.append(
                    {
                        "id": r["id"],
                        "name": r["name"],
                        "description": r.get("description", "").strip(),
                        "category": r.get("category", "").strip(),
                        "menu": menu_id,
                        "menuLabel": menu_label,
                    }
                )
    return missing


def build_prompt(batch_items: list[dict]) -> str:
    lines = [STYLE_HEADER, ""]
    for (_, pos_label), item in zip(QUADRANT_LABELS, batch_items):
        desc = f" — {item['description']}" if item["description"] else ""
        lines.append(f"- {pos_label}: {item['name']}{desc}")
    lines.append("")
    lines.append("Importante: mantenha cada prato centralizado dentro do seu próprio quadrante, sem texto na imagem.")
    return "\n".join(lines)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    missing = load_missing_recipes()
    batches = []

    for idx in range(0, len(missing), 4):
        chunk = missing[idx : idx + 4]
        num = idx // 4 + 1
        lote_id = f"lote-{num:02d}"
        menus = list(dict.fromkeys(r["menuLabel"] for r in chunk))
        batches.append(
            {
                "lote": lote_id,
                "numero": num,
                "menus": menus,
                "receitas": [
                    {"quadrante": q_key, "posicao": q_label, **item}
                    for (q_key, q_label), item in zip(QUADRANT_LABELS, chunk)
                ],
                "prompt": build_prompt(chunk),
            }
        )

    manifest_path = OUT_DIR / "manifesto-lotes.json"
    manifest_path.write_text(
        json.dumps({"totalReceitas": len(missing), "totalLotes": len(batches), "lotes": batches}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    md_lines = [
        "# Prompts de Grade 2×2 — CEIA FÁCIL (220 receitas em 55 lotes)",
        "",
        "## Como usar",
        "1. Copie o prompt de um lote (ex.: `lote-01`) e cole no **Gemini** ou **Muse**.",
        "2. Dica: se quiser travar ainda mais o estilo, anexe `public/fotos/peru-assado-tradicional.webp` (salgados) ou `public/fotos/pave-de-chocolate.webp` (sobremesas) como referência visual.",
        "3. Salve a imagem gerada em `entrada-grades/lote-01.png` (aceita `.png`, `.jpg`, `.jpeg` ou `.webp`).",
        "4. Rode no terminal: `python3 scripts/importar-grades.py`",
        "5. O script recorta automaticamente os 4 quadrantes em `1080×720` (`3:2`), converte para `.webp` e salva com o `id` exato em `public/fotos/`.",
        "",
        f"**Total:** {len(missing)} receitas em {len(batches)} lotes.",
        "",
        "---",
        "",
    ]

    for b in batches:
        menus_str = " + ".join(b["menus"])
        md_lines.append(f"## `{b['lote']}` ({menus_str})")
        md_lines.append(f"Salvar como: `entrada-grades/{b['lote']}.png`")
        md_lines.append("")
        md_lines.append("```text")
        md_lines.append(b["prompt"])
        md_lines.append("```")
        md_lines.append("")

    md_path = OUT_DIR / "prompts-grade-2x2.md"
    md_path.write_text("\n".join(md_lines), encoding="utf-8")
    print(f"Gerados {len(batches)} lotes ({len(missing)} receitas):")
    print(f"  - {manifest_path}")
    print(f"  - {md_path}")


if __name__ == "__main__":
    main()
