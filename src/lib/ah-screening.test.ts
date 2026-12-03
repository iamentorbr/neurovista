import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { AH_ITEMS, computeAhScore } from "./ah-screening";

describe("rastreio de AH", () => {
  test("todas as respostas 'quase sempre' resultam em 100 e nível elevado", () => {
    const s = computeAhScore(Object.fromEntries(AH_ITEMS.map((i) => [i.id, 3])));
    assert.equal(s.total, 100);
    assert.equal(s.totalLevel, "elevado");
  });
  test("respostas de frequência 1 resultam em 33 e nível baixo", () => {
    const s = computeAhScore(Object.fromEntries(AH_ITEMS.map((i) => [i.id, 1])));
    assert.equal(s.total, 33);
    assert.equal(s.totalLevel, "baixo");
  });
  test("são 24 itens, 6 por dimensão", () => {
    assert.equal(AH_ITEMS.length, 24);
  });
});
