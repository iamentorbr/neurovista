import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { AH_DIMENSIONS, AH_ITEMS, ahItemsForScore, computeAhScore } from "./ah-screening";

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
  test("são 32 itens únicos, 8 por dimensão", () => {
    assert.equal(new Set(AH_ITEMS.map(({ id }) => id)).size, 32);
    for (const dimension of AH_DIMENSIONS) {
      assert.equal(AH_ITEMS.filter((item) => item.dimension === dimension.id).length, 8);
    }
  });
  test("o relatório usa a versão registrada de cada avaliação", () => {
    const score = computeAhScore({});
    const { questionnaireVersion, ...oldScore } = score;
    assert.equal(questionnaireVersion, 2);
    assert.equal(ahItemsForScore(score).length, 32);
    assert.equal(ahItemsForScore(oldScore).length, 24);
  });
});
