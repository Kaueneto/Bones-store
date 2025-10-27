const xlsx = require("xlsx");
const { excelDateToJSDate } = require("../utils/excelUtils");
const { extrairNumeroLoja } = require("../utils/formatters");
const { normalizarNumero } = require("../utils/formatters");

class ExcelService {
  extrairPetropolis(sheet, tipo) {
    const colunasMap = {
      osso: { loja: 0, data: 1, peso: 2 },
      papelao: { loja: 12, data: 13, peso: 14 },
      plastico: { loja: 17, data: 18, peso: 19 },
      oleo: { loja: 22, data: 23, peso: 24 },
    };

    const { loja, data, peso } = colunasMap[tipo];
    const dados = xlsx.utils.sheet_to_json(sheet, {
      header: 1,
      defval: "",
      raw: true,
    });

    const resultados = [];
    const registrosDuplicados = [];
    const chaveRegistros = new Set();

    for (let i = 1; i < dados.length; i++) {
      const row = dados[i];
      const lojaVal = row[loja];
      const dataVal = row[data];
      const pesoVal = row[peso];

      if (!lojaVal || !dataVal || !pesoVal) continue;

      const dataBr =
        dataVal instanceof Date
          ? `${String(dataVal.getDate()).padStart(2, "0")}/${String(
              dataVal.getMonth() + 1
            ).padStart(2, "0")}/${dataVal.getFullYear()}`
          : excelDateToJSDate(dataVal);

      const pesoNormalizado = normalizarNumero(pesoVal);
      if (!pesoNormalizado || pesoNormalizado <= 0) continue;

      const numeroLoja = extrairNumeroLoja(String(lojaVal));
      const registro = {
        loja: numeroLoja,
        data: dataBr,
        peso: pesoNormalizado,
      };

      const chave = `${numeroLoja}_${dataBr}_${tipo}`;
      if (chaveRegistros.has(chave)) {
        registrosDuplicados.push({
          ...registro,
          tipo_material: tipo,
        });
      } else {
        chaveRegistros.add(chave);
        resultados.push(registro);
      }
    }

    return {
      dados: resultados,
      duplicados: registrosDuplicados,
    };
  }

  extrairProeza(workbook, tipo) {
    const mapaNomes = {
      osso: "OSSOS",
      papelao: "PAPELÃO",
      plastico: "PLASTICO",
      oleo: "OLEO",
    };

    const nomeAba =
      mapaNomes[tipo] ||
      workbook.SheetNames.find(
        (name) =>
          name
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "") ===
          tipo
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
      );

    if (!nomeAba) {
      throw new Error(
        `Aba para material "${tipo}" não encontrada. Abas disponíveis: ${workbook.SheetNames.join(
          ", "
        )}`
      );
    }

    const sheet = workbook.Sheets[nomeAba];
    const data = xlsx.utils.sheet_to_json(sheet, {
      header: 1,
      defval: "",
      raw: true,
      blankrows: false,
    });

    const headerIdx = data.findIndex(
      (row) =>
        row &&
        typeof row[0] === "string" &&
        row[0].toUpperCase().includes("DATA")
    );
    const startIdx = headerIdx >= 0 ? headerIdx : 0;
    const headerRow = data[startIdx];

    const lojas = (headerRow.slice(1, 14) || []).map((nome) =>
      extrairNumeroLoja(String(nome || ""))
    );
    const resultados = [];

    for (let i = startIdx + 1; i < data.length; i++) {
      const row = data[i];
      if (!row) continue;

      let dataCellRaw = row[0];
      let dataCell =
        dataCellRaw instanceof Date
          ? `${String(dataCellRaw.getDate()).padStart(2, "0")}/${String(
              dataCellRaw.getMonth() + 1
            ).padStart(2, "0")}/${dataCellRaw.getFullYear()}`
          : excelDateToJSDate(dataCellRaw);

      if (!dataCell || !/^\d{2}\/\d{2}\/\d{4}$/.test(dataCell)) continue;

      for (let j = 1; j <= lojas.length; j++) {
        const loja = lojas[j - 1] || "";
        const peso = row[j];
        if (peso !== "" && peso !== null && peso !== undefined) {
          const pesoNormalizado = normalizarNumero(peso);
          if (pesoNormalizado > 0) {
            resultados.push({
              loja,
              data: dataCell,
              peso: pesoNormalizado,
            });
          }
        }
      }
    }
    return resultados;
  }
}

module.exports = new ExcelService();
