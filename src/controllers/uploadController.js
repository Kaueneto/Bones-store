const fs = require("fs").promises;
const path = require("path");
const xlsx = require("xlsx");
const config = require("../config/app.config");
const excelService = require("../services/excelService");
const comparacaoService = require("../services/comparacaoService");

class UploadController {
  async processarPlanilhas(req, res) {
    try {
      if (!req.files || !req.files["planilha1"] || !req.files["planilha2"]) {
        return res.status(400).send("Envie as duas planilhas.");
      }

      console.log("Body recebido:", req.body);
      const material = ((req.body && req.body.material) || "").toLowerCase();
      console.log("Material selecionado:", material);

      if (!config.materiais.validos.includes(material)) {
        return res
          .status(400)
          .send(
            `Material inválido: ${material}. Escolha entre: ${config.materiais.validos.join(
              ", "
            )}`
          );
      }

      const file1 = req.files["planilha1"][0].path;
      const file2 = req.files["planilha2"][0].path;

      const workbook1 = xlsx.readFile(file1, { cellDates: true });
      const workbook2 = xlsx.readFile(file2, { cellDates: true });

      console.log("Abas planilha1:", workbook1.SheetNames);
      console.log("Abas planilha2:", workbook2.SheetNames);

      const sheet1 = workbook1.Sheets[workbook1.SheetNames[0]];
      const petropolisDados = excelService.extrairPetropolis(sheet1, material);
      console.log(
        `Dados Petropolis extraídos: ${petropolisDados.dados.length} registros`
      );

      const proezaDados = excelService.extrairProeza(workbook2, material);
      console.log(`Dados Proeza extraídos: ${proezaDados.length} registros`);

      const comparacao = comparacaoService.compararPlanilhas(
        petropolisDados,
        proezaDados
      );

      if (req.body.exportar === "true") {
        comparacao.arquivoExcel = comparacaoService.gerarPlanilhaDivergencias(
          comparacao,
          material
        );
      }

      // remover os arquivos apos o processamento ter sido concluido
      await Promise.all([
        fs.unlink(req.files["planilha1"][0].path),
        fs.unlink(req.files["planilha2"][0].path),
      ]).catch((err) => console.error("Erro ao remover arquivos:", err));

      res.json({
        material,
        petropolis: petropolisDados.dados,
        store: proezaDados,
        ...comparacao,
        resumo: {
          total_registros_petropolis: petropolisDados.dados.length,
          total_registros_proeza: proezaDados.length,
          total_divergencias: comparacao.divergencias.length,
          total_duplicados: comparacao.duplicados.length,
          total_ausentes_petropolis: comparacao.ausentes.petropolis.length,
          total_ausentes_proeza: comparacao.ausentes.proeza.length,
        },
      });
    } catch (error) {
      console.error("Erro detalhado:", error);
      res.status(500).send(`Erro ao processar: ${error.message}`);
    }
  }

}

module.exports = new UploadController();
