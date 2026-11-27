import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { consentSections } from "./report-sections";

describe("registro de consentimento compartilhado pelo relatório e PDF", () => {
  const entries = (record: unknown) => Object.fromEntries(consentSections(record).map((entry) => [entry.label, entry.value]));

  test("preserva responsável legal e confirmação explícita", () => {
    const result = entries({ consentimentoDados: { accepted: true, respondent: "responsavel" } });
    assert.equal(result["Responsável pelo aceite"], "Responsável legal pelo avaliado");
    assert.equal(result["Confirmação do consentimento"], "Aceite confirmado");
  });

  test("distingue próprio avaliado de responsável legal", () => {
    assert.equal(entries({ consentimentoDados: { respondent: "proprio" } })["Responsável pelo aceite"], "Próprio avaliado");
  });

  test("preserva data/hora do aceite e do registro, com fuso explícito", () => {
    const result = entries({ consentimentoDados: { at: "2026-11-27T02:15:00.000Z", registradoEm: "2026-11-27T02:45:30.000Z", version: "2026-10" } });
    assert.equal(result["Data e hora do aceite"], "26/11/2026, 23:15:00 (horário de Brasília) · 2026-11-27T02:15:00.000Z");
    assert.equal(result["Data e hora do registro no sistema"], "26/11/2026, 23:45:30 (horário de Brasília) · 2026-11-27T02:45:30.000Z");
    assert.equal(result["Versão do consentimento"], "2026-10");
  });

  test("não inventa identidade, confirmação ou datas ausentes", () => {
    const result = entries({ consentimentoDados: {} });
    assert.equal(result["Confirmação do consentimento"], "Confirmação não registrada");
    assert.equal(result["Responsável pelo aceite"], "Não registrado");
    assert.ok(result["Nome de quem autorizou"]?.includes("Não coletado neste registro"));
    assert.equal(result["Data e hora do aceite"], "Não registrado");
    assert.equal(entries(null)["Consentimento informado (LGPD)"], "Sem registro nesta avaliação");
  });

  test("não trata recusa como aceite nem converte datas inválidas", () => {
    const result = entries({ consentimentoDados: { accepted: false, at: "inválida" } });
    assert.equal(result["Confirmação do consentimento"], "Não aceito");
    assert.equal(result["Data e hora do aceite"], "Data inválida no registro original");
  });
});