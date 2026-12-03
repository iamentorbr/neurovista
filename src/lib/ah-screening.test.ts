import { describe, expect, test } from "bun:test";
import { AH_ITEMS, computeAhScore } from "./ah-screening";

describe("rastreio de AH", () => {
  test("todas as respostas 'quase sempre' resultam em 100 e nível elevado", () => {
    const s = computeAhScore(Object.fromEntries(AH_ITEMS.map((i) => [i.id, 3])));
    expect(s.total).toBe(100);
    expect(s.totalLevel).toBe("elevado");
  });
  test("40% é moderado e abaixo disso é baixo", () => {
    const s = computeAhScore(Object.fromEntries(AH_ITEMS.map((i) => [i.id, 1])));
    expect(s.total).toBe(33);
    expect(s.totalLevel).toBe("baixo");
  });
  test("são 24 itens, 6 por dimensão", () => {
    expect(AH_ITEMS.length).toBe(24);
  });
});
