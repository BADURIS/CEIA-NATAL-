import test from "node:test";
import assert from "node:assert/strict";
import { resolvePath, toHash } from "./router";

test("resolvePath aceita rotas diretas sem hash", () => {
  assert.equal(resolvePath("/", ""), "/");
  assert.equal(resolvePath("/index.html", ""), "/");
  assert.equal(resolvePath("/entrar", ""), "/entrar");
  assert.equal(resolvePath("/entrar/", ""), "/entrar");
  assert.equal(resolvePath("/privacidade", ""), "/privacidade");
  assert.equal(resolvePath("/termos", ""), "/termos");
  assert.equal(resolvePath("/reembolso", ""), "/reembolso");
  assert.equal(resolvePath("/receita/peru-assado", ""), "/receita/peru-assado");
});

test("resolvePath mantem prioridade do hash para navegacao interna", () => {
  assert.equal(resolvePath("/", "#entrar"), "/entrar");
  assert.equal(resolvePath("/privacidade", "#inicio"), "/");
  assert.equal(resolvePath("/entrar", "#termos"), "/termos");
  assert.equal(resolvePath("/", "#receita--chester-assado"), "/receita/chester-assado");
});

test("resolvePath ignora hashes de callback OAuth do Supabase", () => {
  assert.equal(resolvePath("/", "#access_token=abc&refresh_token=def"), "/");
  assert.equal(resolvePath("/entrar", "#error=access_denied&error_description=cancelled"), "/entrar");
});

test("toHash gera hash sem barras", () => {
  assert.equal(toHash("/"), "#inicio");
  assert.equal(toHash("/privacidade"), "#privacidade");
  assert.equal(toHash("/receita/peru-assado"), "#receita--peru-assado");
});
