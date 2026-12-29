import { describe, expect, it } from "vitest";

import { formatarChave, parsearUrlNFCe } from "../lib/nfce";

describe("parsearUrlNFCe", () => {
  it("lê chave, valor, data e estado dos parâmetros da URL (modelo com chNFe)", () => {
    const url =
      "https://nfce.sefaz.rs.gov.br/portal/consulta?chNFe=43260512345678000195650010000012341000012345&vNF=123.45&dhEmi=2026-05-10T14:30:00-03:00";
    const dados = parsearUrlNFCe(url);

    expect(dados).not.toBeNull();
    expect(dados?.chave).toBe("43260512345678000195650010000012341000012345");
    expect(dados?.valorTotal).toBe(123.45);
    expect(dados?.estado).toBe("RS");
    expect(dados?.urlOriginal).toBe(url);
    expect(dados?.dataEmissao.getFullYear()).toBe(2026);
    expect(dados?.dataEmissao.getMonth()).toBe(4);
    expect(dados?.dataEmissao.getDate()).toBe(10);
  });

  it("lê o formato p= de São Paulo e extrai a data da chave", () => {
    const chave = `35${"2605"}${"10"}${"123456780001956500551234567890123456"}`;
    expect(chave).toHaveLength(44);

    const dados = parsearUrlNFCe(`https://nfce.fazenda.sp.gov.br/consulta?p=${chave}|2|1|1|abc`);

    expect(dados).not.toBeNull();
    expect(dados?.estado).toBe("SP");
    expect(dados?.chave).toBe(chave);
    expect(dados?.valorTotal).toBe(0);
    expect(dados?.dataEmissao.getFullYear()).toBe(2026);
    expect(dados?.dataEmissao.getMonth()).toBe(4);
    expect(dados?.dataEmissao.getDate()).toBe(10);
  });

  it("retorna null para URL inválida, sem chave ou com chave de formato p= incompleta", () => {
    expect(parsearUrlNFCe("não é uma url")).toBeNull();
    expect(parsearUrlNFCe("https://nfce.sefaz.ba.gov.br/consulta?foo=bar")).toBeNull();
    expect(parsearUrlNFCe("https://nfce.fazenda.sp.gov.br/consulta?p=123|2|1")).toBeNull();
  });

  it("não associa estado para host desconhecido", () => {
    const dados = parsearUrlNFCe("https://exemplo.com/nota?chave=123&vNF=10");
    expect(dados?.estado).toBeNull();
    expect(dados?.valorTotal).toBe(10);
  });
});

describe("formatarChave", () => {
  it("agrupa os dígitos da chave de 4 em 4", () => {
    expect(formatarChave("35260510123456780001956500551234567890123456")).toBe(
      "3526 0510 1234 5678 0001 9565 0055 1234 5678 9012 3456",
    );
  });
});
