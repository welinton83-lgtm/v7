/* Dashboard conectado à planilha publicada por GID. */
/* ⚠️ PENDENTE DE CONFIGURAÇÃO — antes do deploy, preencha os valores abaixo
   com os dados da SUA planilha do Google Sheets da Avenida 105.
   Veja o passo a passo completo em README.md, seção "Antes do deploy". */

const DASHBOARD_SOURCE = {
  // Planilha "V2.0 dashboard avenida" já conectada (confirme que o compartilhamento
  // está como "Qualquer pessoa com o link — Leitor" para o dashboard conseguir ler os dados).
  SPREADSHEET_ID: "1GecjOAxBfCJG7r5K0RsXuzmVMECZKT6bzRrjO2bWVoY",

  // Publicação na Web é opcional (serve apenas como método alternativo de leitura).
  // Deixe em branco se não for usar: Arquivo → Compartilhar → Publicar na Web.
  PUBLISHED_ID: "",

  REFRESH_MINUTES: 5,

  SHEETS: {
    // GID confirmado a partir do link enviado (aba Config).
    config: "1629804239",

    // ⚠️ PENDENTE — copie o GID de cada aba abrindo a planilha, clicando na aba
    // correspondente e olhando o número depois de "gid=" no final da URL do navegador.
    avancoSemanal: "COLOQUE_AQUI_O_GID_AvancoFisico_Semanal",
    avancoAcumulado: "COLOQUE_AQUI_O_GID_AvancoFisico_Acumulado",
    fotos: "COLOQUE_AQUI_O_GID_AtividadesSemanais_Fotos",

    pontos: "COLOQUE_AQUI_O_GID_AtividadesSemanais_Pontos",

    fluxoSemanal: "COLOQUE_AQUI_O_GID_FluxoFinanceiro_Semanal",
    fluxoTrimestral: "COLOQUE_AQUI_O_GID_FluxoFinanceiro_Trimestral",
    curvaS: "COLOQUE_AQUI_O_GID_CurvaS",
    contratacoes: "COLOQUE_AQUI_O_GID_Contratacoes",
    concessionarias: "COLOQUE_AQUI_O_GID_Concessionarias",
    funcionarios: "COLOQUE_AQUI_O_GID_Canteiro_Funcionarios",
    layout: "COLOQUE_AQUI_O_GID_Canteiro_Layout",
    rocontec: "COLOQUE_AQUI_O_GID_Rocontec"
  }
};

function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        quoted = false;
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        quoted = true;
      } else if (ch === ",") {
        row.push(field);
        field = "";
      } else if (ch === "\n") {
        row.push(field.replace(/\r$/, ""));
        rows.push(row);
        row = [];
        field = "";
      } else {
        field += ch;
      }
    }
  }

  if (field.length || row.length) {
    row.push(field.replace(/\r$/, ""));
    rows.push(row);
  }

  if (!rows.length) {
    return [];
  }

  const headerIndex = rows.findIndex(row => {
    const normalized = row.map(value => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().trim());
    return normalized.includes("DATA") && (normalized.includes("M³") || normalized.includes("M3"));
  });

  if (headerIndex > 0) rows.splice(0, headerIndex);

  const headers = rows.shift().map((header, index) =>
    (header || `Coluna${index + 1}`).trim()
  );

  return rows
    .map(values =>
      Object.fromEntries(
        headers.map((header, index) => [
          header,
          values[index] ?? ""
        ])
      )
    )
    .filter(item =>
      Object.values(item).some(
        value => String(value).trim() !== ""
      )
    );
}

async function fetchSheet(gid) {
  if (!gid) return [];

  const stamp = Date.now();
  const directUrl =
    `https://docs.google.com/spreadsheets/d/${DASHBOARD_SOURCE.SPREADSHEET_ID}` +
    `/gviz/tq?tqx=out:csv&gid=${encodeURIComponent(gid)}&_=${stamp}`;
  const publishedUrl =
    `https://docs.google.com/spreadsheets/d/e/${DASHBOARD_SOURCE.PUBLISHED_ID}` +
    `/pub?gid=${encodeURIComponent(gid)}&single=true&output=csv&_=${stamp}`;

  let lastError;
  for (const url of [directUrl, publishedUrl]) {
    try {
      const response = await fetch(url, { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const text = await response.text();
      if (!text || /<!doctype html|<html/i.test(text.slice(0, 300))) {
        throw new Error("A resposta não veio em CSV");
      }
      return parseCSV(text);
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("Não foi possível carregar a aba");
}

async function loadAllSheets() {
  const entries = Object.entries(
    DASHBOARD_SOURCE.SHEETS
  );

  const settled = await Promise.allSettled(
    entries.map(async ([key, gid]) => [
      key,
      await fetchSheet(gid)
    ])
  );

  const data = {};
  const failures = [];

  settled.forEach((result, index) => {
    const [key, gid] = entries[index];

    if (result.status === "fulfilled") {
      data[result.value[0]] = result.value[1];
    } else {
      data[key] = [];

      if (gid) {
        failures.push(key);
      }
    }
  });

  const gidsPreenchidos = entries.filter(
    ([, gid]) => Boolean(gid)
  );

  if (
    gidsPreenchidos.length > 0 &&
    failures.length === gidsPreenchidos.length
  ) {
    throw new Error(
      "A planilha publicada não respondeu."
    );
  }

  return {
    data,
    failures
  };
}