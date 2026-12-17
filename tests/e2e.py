"""Bateria de ponta a ponta do CEIA FÁCIL (build de teste com login liberado).

Como rodar: gere o build de teste (login liberado), sirva a pasta dist em
http://localhost:4173 e rode `python3 tests/e2e.py` (precisa de Playwright + Chrome).

Simula o cliente: escolhe cada cardápio, navega pelas 3 etapas, abre TODAS as fichas,
adiciona pratos, muda convidados, confere Minha Ceia e Lista. Procura erros de console,
textos quebrados (undefined/NaN/null) e telas vazias. Prints em celular e desktop.
"""
import json, re, sys
from playwright.sync_api import sync_playwright

BASE = "http://localhost:4173/"
SHOTS = "/home/claude/e2e/shots-v2"
BAD = re.compile(r"\bundefined\b|\bNaN\b|\bnull\b|\[object Object\]")
problems, log = [], []


def check(cond, msg):
    (log if cond else problems).append(("ok " if cond else "FALHA ") + msg)


def run(viewport, label):
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        ctx = b.new_context(viewport=viewport, device_scale_factor=1)
        pg = ctx.new_page()
        errors = []
        pg.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        pg.on("console", lambda m: m.type == "error" and "fotos/" not in m.text and "404" not in m.text and errors.append(f"console: {m.text}"))

        def go(hash_, wait=350):
            pg.goto(BASE + "#" + hash_)
            pg.wait_for_timeout(wait)
            return pg.inner_text("body")

        def bad_text(where):
            t = pg.inner_text("body")
            m = BAD.search(t)
            check(not m, f"[{label}] sem texto quebrado em {where}" + (f" (achou '{m.group(0)}' perto de: {t[max(0,m.start()-60):m.end()+40]!r})" if m else ""))

        # 1) entrada leva para cardápios
        go("/", 800)
        check("cardapios" in pg.url, f"[{label}] login liberado abre a tela de cardápios")
        t = go("/cardapios", 600)
        for name in ["Receitas Tradicionais", "Receitas Econômicas", "Receitas Gourmet", "Receitas Fitness", "Receitas Vegetarianas/Veganas"]:
            check(name in t, f"[{label}] card '{name}' aparece")
        check(not any(x in t for x in ["Natal Tradicional", "Ceia Tradicional", "Fit e Saudável", "Vegetariano e Vegano"]), f"[{label}] nomes antigos não aparecem")
        # --- tela nova (estilo referência) ---
        check("Qual ceia você vai" in t and "montar?" in t, f"[{label}] título 'Qual ceia você vai montar?'")
        if label == "desktop":
            check("Faça um Natal" in t, f"[{label}] etiqueta 'Faça um Natal ainda mais especial'")
        else:
            check("Faça um Natal" not in t, f"[{label}] etiqueta escondida no celular (não cobre o título)")
        check("Sobremesas de Natal" not in t, f"[{label}] sem card de sobremesa")
        check(pg.locator("main button:has(h2)").count() == 5, f"[{label}] exatamente 5 cards")
        mp = pg.locator("main button:has(h2)", has_text="Mais popular")
        check(mp.count() == 1 and "Receitas Econômicas" in mp.first.inner_text(), f"[{label}] 'Mais popular' só em Econômicas")
        check(t.count("55 receitas") == 4 and "58 receitas" in t, f"[{label}] contagem de receitas (58 + 4x55)")
        for b_ in ["Quantidade certa para cada convidado", "Lista de compras pronta", "Modo de preparo simples e rápido"]:
            check(b_ in t, f"[{label}] faixa de benefícios: '{b_}'")
        imgs = pg.eval_on_selector_all("main img", "is => is.map(i => [i.getAttribute('src'), i.complete && i.naturalWidth > 0])")
        check(len(imgs) >= 6 and all(ok for _, ok in imgs), f"[{label}] {len(imgs)} fotos carregadas (hero + 5 cards)" + ("" if all(ok for _, ok in imgs) else f": quebradas {[s for s, ok in imgs if not ok]}"))
        icons = pg.locator("main button:has(h2) svg").count()
        check(icons >= 5, f"[{label}] ícones natalinos nos cards ({icons} svgs)")
        btn = pg.get_by_role("button", name="Explorar receitas").bounding_box()
        check(btn and btn["y"] + btn["height"] <= viewport["height"], f"[{label}] título e botão do hero acima da dobra")
        over = pg.evaluate("document.documentElement.scrollWidth > window.innerWidth")
        check(not over, f"[{label}] sem rolagem horizontal")
        pg.screenshot(path=f"{SHOTS}/{label}-00-dobra.png")
        pg.get_by_role("button", name="Explorar receitas").click(); pg.wait_for_timeout(900)
        y, sy, mx = pg.evaluate("[document.getElementById('cardapios').getBoundingClientRect().top, scrollY, document.documentElement.scrollHeight - innerHeight]")
        check(sy > 0 and (abs(y) < 200 or sy >= mx - 2), f"[{label}] 'Explorar receitas' rola até os cards (topo em {y:.0f}px, rolou {sy:.0f} de {mx:.0f})")
        nowrap = pg.eval_on_selector_all("main button:has(h2) p.mt-auto", "ps => ps.every(p => { const r = document.createRange(); r.selectNodeContents(p); const tops = new Set([...r.getClientRects()].filter(x => x.width > 0 && x.height < 20).map(x => Math.round(x.top / 6))); const t = [...p.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).map(n => { const q = document.createRange(); q.selectNodeContents(n); return Math.round(q.getBoundingClientRect().top); }); return Math.max(...t) - Math.min(...t) < 4; })")
        check(nowrap, f"[{label}] 'N receitas' em uma linha em todos os cards")
        bad_text("cardápios")
        pg.screenshot(path=f"{SHOTS}/{label}-01-cardapios.png", full_page=True)

        menus = [("Receitas Tradicionais", "natal"), ("Receitas Econômicas", "economico"), ("Receitas Gourmet", "gourmet"), ("Receitas Fitness", "fit"), ("Receitas Vegetarianas/Veganas", "vegetariano")]
        PREFIX = {"natal": None, "economico": "eco-", "gourmet": "gou-", "fit": "fit-", "vegetariano": "veg-"}
        def correct(links, mid):
            ids = [l.replace("#receita--", "") for l in links]
            if PREFIX[mid] is None:
                return all(not i.startswith(("eco-", "gou-", "fit-", "veg-")) for i in ids)
            return all(i.startswith(PREFIX[mid]) for i in ids)
        all_ids = []
        for i, (name, mid) in enumerate(menus):
            go("/cardapios", 400)
            pg.get_by_role("button", name=name).first.click()
            pg.wait_for_timeout(500)
            check("salgados" in pg.url, f"[{label}] {name}: card abre a etapa 1")
            t = pg.inner_text("body")
            check(name in t, f"[{label}] {name}: etiqueta do cardápio no topo")
            links = pg.eval_on_selector_all('a[href^="#receita"]', "as => [...new Set(as.map(a => a.getAttribute('href')))]")
            n_salg = len(links)
            exp = {"natal": None}.get(mid, 30)
            check(n_salg > 0 and (exp is None or n_salg == exp), f"[{label}] {name}: etapa 1 com {n_salg} pratos" + (f" (esperado {exp})" if exp else ""))
            all_ids += links
            check(correct(links, mid), f"[{label}] {name}: pratos são todos do cardápio certo")
            bad_text(f"{name} etapa 1")
            # filtros
            chips = pg.locator("button.chip")
            if chips.count() > 1:
                chips.nth(1).click(); pg.wait_for_timeout(250)
                n1 = len(pg.eval_on_selector_all('a[href^="#receita"]', "as => [...new Set(as.map(a => a.getAttribute('href')))]"))
                check(0 < n1 < n_salg, f"[{label}] {name}: filtro reduz a lista ({n1} de {n_salg})")
                chips.nth(0).click(); pg.wait_for_timeout(200)
            # adiciona o 1º prato
            pg.get_by_role("button", name="Adicionar à ceia").first.click()
            pg.wait_for_timeout(250)
            check(pg.get_by_text(re.compile(r"Próximo: sobremesas")).count() > 0, f"[{label}] {name}: botão 'Próximo: sobremesas' aparece")
            if i == 1:
                pg.screenshot(path=f"{SHOTS}/{label}-02-economico-pratos.png")
            # etapa 2
            go("/sobremesas")
            links = pg.eval_on_selector_all('a[href^="#receita"]', "as => [...new Set(as.map(a => a.getAttribute('href')))]")
            check(len(links) == (15 if mid != "natal" else len(links)) and len(links) > 0, f"[{label}] {name}: {len(links)} sobremesas")
            check(correct(links, mid), f"[{label}] {name}: sobremesas do cardápio certo")
            all_ids += links
            pg.get_by_role("button", name="Adicionar à ceia").first.click(); pg.wait_for_timeout(200)
            bad_text(f"{name} sobremesas")
            # etapa 3
            t = go("/bebidas", 500)
            if mid == "natal":
                check("Bebidas" in t and len(t) > 300, f"[{label}] Ceia Tradicional: planejador de bebidas abre")
            else:
                links = pg.eval_on_selector_all('a[href^="#receita"]', "as => [...new Set(as.map(a => a.getAttribute('href')))]")
                check(len(links) == 10, f"[{label}] {name}: {len(links)} bebidas")
                check(correct(links, mid), f"[{label}] {name}: bebidas do cardápio certo")
                all_ids += links
                pg.get_by_role("button", name="Adicionar à ceia").first.click(); pg.wait_for_timeout(200)
                if i == 4:
                    pg.screenshot(path=f"{SHOTS}/{label}-03-veg-bebidas.png")
            bad_text(f"{name} bebidas")

        # 2) persistência do cardápio aberto
        pg.reload(); pg.wait_for_timeout(500)
        go("/salgados", 400)
        check("Receitas Vegetarianas/Veganas" in pg.inner_text("body"), f"[{label}] cardápio aberto continua após recarregar")

        # 3) Minha ceia e lista com pratos de vários cardápios
        t = go("/minha-ceia", 600)
        state = json.loads(pg.evaluate("localStorage.getItem('ceia-facil:v1')"))
        check(len(state["recipeIds"]) == 14, f"[{label}] 14 pratos na ceia (5 cardápios): {len(state['recipeIds'])}")
        bad_text("minha ceia")
        pg.screenshot(path=f"{SHOTS}/{label}-04-minha-ceia.png", full_page=True)
        t = go("/lista", 700)
        check(len(re.findall(r"\d", t)) > 50, f"[{label}] lista de compras tem itens com quantidade")
        bad_text("lista de compras")
        pg.screenshot(path=f"{SHOTS}/{label}-05-lista.png", full_page=True)
        # muda convidados para 30 e confere de novo
        state["guests"] = 30
        pg.evaluate("s => localStorage.setItem('ceia-facil:v1', s)", json.dumps(state))
        pg.reload(); pg.wait_for_timeout(500)
        t = go("/minha-ceia", 500)
        check("Ceia para 30 pessoas" in t, f"[{label}] convidados = 30 aplicado")
        go("/lista", 600); bad_text("lista com 30 pessoas")

        # 4) todas as fichas (só no desktop, para não duplicar)
        if label == "desktop":
            ids = sorted(set(all_ids))
            check(len(ids) >= 220 + 40, f"[{label}] {len(ids)} fichas listadas nos catálogos")
            empty = []
            for h in ids:
                pg.goto(BASE + (h if h.startswith("#") else "#" + h)); pg.wait_for_timeout(120)
                t = pg.inner_text("body")
                m = BAD.search(t)
                if m or "Receita não encontrada" in t or len(t) < 400:
                    empty.append((h, m.group(0) if m else "vazia"))
            check(not empty, f"[{label}] todas as {len(ids)} fichas abrem sem texto quebrado" + (f": {empty[:8]}" if empty else ""))
            # ficha com pimenta: 16 pessoas → 1½ de pimenta
            pg.goto(BASE + "#/receita/gou-ceviche-de-peixe-branco"); pg.wait_for_timeout(300)
            pg.screenshot(path=f"{SHOTS}/{label}-06-ficha-ceviche.png", full_page=True)
        else:
            pg.goto(BASE + "#/receita/veg-bruschetta-de-tomate-e-manjericao"); pg.wait_for_timeout(300)
            pg.screenshot(path=f"{SHOTS}/{label}-06-ficha.png", full_page=True)

        check(not errors, f"[{label}] sem erros de JavaScript" + (f": {errors[:5]}" if errors else ""))
        b.close()


import os
os.makedirs(SHOTS, exist_ok=True)
run({"width": 390, "height": 844}, "celular")
run({"width": 1440, "height": 900}, "desktop")
print("\n".join(log))
print("\n".join(problems) if problems else "\nNENHUMA FALHA")
print(f"\n{len(log)} ok, {len(problems)} falhas")
