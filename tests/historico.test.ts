import { describe, expect, it } from "vitest";

import {
  agruparPorMes,
  calcularMetricas,
  dadosGraficoLinha,
  dadosGraficoPizza,
  formatarData,
  itensMaisComprados,
} from "../lib/historico";
import type { Categoria, Item, Sessao } from "../types";

function item(
  id: string,
  nome: string,
  quantidade: number,
  precoUnitario: number,
  categoria: Categoria,
): Item {
  return {
    id,
    nome,
    quantidade,
    precoUnitario,
    subtotal: quantidade * precoUnitario,
    categoria,
    criadoEm: "2026-05-01T10:00:00.000Z",
  };
}

function sessao(
  id: string,
  nome: string,
  criadaEm: string,
  itens: Item[],
  finalizadaEm?: string,
): Sessao {
  return {
    id,
    nome,
    itens,
    total: itens.reduce((acc, i) => acc + i.subtotal, 0),
    criadaEm,
    finalizadaEm,
    finalizada: Boolean(finalizadaEm),
    usuarioId: "user-1",
  };
}

const abril = sessao(
  "s-1",
  "Compra de abril",
  "2026-04-12T10:00:00.000Z",
  [item("i-1", "Arroz", 2, 25, "mercearia"), item("i-2", "Leite", 3, 5, "frios")],
  "2026-04-12T11:00:00.000Z",
);

const maio = sessao(
  "s-2",
  "Compra de maio",
  "2026-05-08T10:00:00.000Z",
  [item("i-3", "Arroz", 1, 25, "mercearia"), item("i-4", "Sabão", 2, 10, "limpeza")],
  "2026-05-08T11:00:00.000Z",
);

describe("agruparPorMes", () => {
  it("agrupa por mês, soma os totais e ordena do mais recente para o mais antigo", () => {
    const grupos = agruparPorMes([abril, maio]);

    expect(grupos.map((g) => g.chave)).toEqual(["2026-05", "2026-04"]);
    expect(grupos.map((g) => g.totalMes)).toEqual([45, 65]);
    expect(grupos[0].sessoes).toHaveLength(1);
    expect(grupos[0].label.toLowerCase()).toContain("maio");
    expect(grupos[1].label.toLowerCase()).toContain("abril");
  });

  it("usa a data de criação quando a sessão ainda não foi finalizada", () => {
    const aberta = sessao("s-3", "Aberta", "2026-06-02T10:00:00.000Z", []);
    const grupos = agruparPorMes([aberta]);

    expect(grupos[0].chave).toBe("2026-06");
    expect(grupos[0].totalMes).toBe(0);
  });
});

describe("calcularMetricas", () => {
  it("retorna zeros e nulos sem grupos", () => {
    expect(calcularMetricas([])).toEqual({
      maiorGasto: null,
      menorGasto: null,
      mediamensal: 0,
      totalAcumulado: 0,
      variacaoUltimoMes: null,
    });
  });

  it("calcula maior/menor gasto, média, total e variação do último mês", () => {
    const grupos = agruparPorMes([abril, maio]);
    const metricas = calcularMetricas(grupos);

    expect(metricas.maiorGasto?.valor).toBe(65);
    expect(metricas.menorGasto?.valor).toBe(45);
    expect(metricas.totalAcumulado).toBe(110);
    expect(metricas.mediamensal).toBe(55);
    expect(metricas.variacaoUltimoMes).toBeCloseTo(((45 - 65) / 65) * 100, 6);
  });
});

describe("gráficos e agregados", () => {
  it("dadosGraficoLinha devolve os meses em ordem cronológica", () => {
    const grupos = agruparPorMes([abril, maio]);
    const linha = dadosGraficoLinha(grupos);

    expect(linha.map((d) => d.total)).toEqual([65, 45]);
    expect(linha[0].mes.toLowerCase()).toContain("abril");
  });

  it("dadosGraficoPizza soma os subtotais por categoria e ordena do maior para o menor", () => {
    expect(dadosGraficoPizza([abril, maio])).toEqual([
      { categoria: "mercearia", valor: 75 },
      { categoria: "limpeza", valor: 20 },
      { categoria: "frios", valor: 15 },
    ]);
  });

  it("itensMaisComprados junta o mesmo item ignorando caixa/espaços e respeita o limite", () => {
    const repetido = sessao("s-4", "Compra extra", "2026-05-20T10:00:00.000Z", [
      item("i-5", "  arroz ", 3, 25, "mercearia"),
      item("i-6", "Feijão", 1, 8, "mercearia"),
    ]);

    const maisComprados = itensMaisComprados([abril, maio, repetido], 2);

    expect(maisComprados).toHaveLength(2);
    expect(maisComprados[0]).toEqual({ nome: "arroz", quantidade: 6, total: 150 });
    expect(maisComprados[1]).toEqual({ nome: "leite", quantidade: 3, total: 15 });
  });
});

describe("formatarData", () => {
  it("formata ISO em dd/mm/aaaa", () => {
    expect(formatarData("2026-05-08T11:00:00.000Z")).toBe("08/05/2026");
  });
});
