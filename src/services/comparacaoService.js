const path = require("path");
const xlsx = require("xlsx");
const { normalizarNumero } = require("../utils/formatters");

class ComparacaoService {
  compararPlanilhas(petropolis, proeza) {
    const mapPetropolis = {};
    const mapProeza = {};

    petropolis.dados.forEach((item) => {
      const chave = `${item.loja}_${item.data}`;
      mapPetropolis[chave] = normalizarNumero(item.peso);
    });

    proeza.forEach((item) => {
      const chave = `${item.loja}_${item.data}`;
      mapProeza[chave] = normalizarNumero(item.peso);
    });

    const divergencias = [];
    const ausentes = {
      petropolis: [],
      proeza: [],
    };

    proeza.forEach((item) => {
      const chave = `${item.loja}_${item.data}`;
      const pesoPetropolis = mapPetropolis[chave];
      const pesoProeza = normalizarNumero(item.peso);

      if (pesoPetropolis !== undefined) {
        if (Math.abs(pesoPetropolis - pesoProeza) > 0.01) {
          divergencias.push({
            loja: item.loja,
            data: item.data,
            peso_petropolis: pesoPetropolis.toFixed(2),
            peso_store: pesoProeza.toFixed(2),
            diferenca: (pesoProeza - pesoPetropolis).toFixed(2),
          });
        }
      } else {
        ausentes.petropolis.push({
          loja: item.loja,
          data: item.data,
          peso: pesoProeza.toFixed(2),
        });
      }
    });

    petropolis.dados.forEach((item) => {
      const chave = `${item.loja}_${item.data}`;
      if (!mapProeza[chave]) {
        ausentes.proeza.push({
          loja: item.loja,
          data: item.data,
          peso: item.peso.toFixed(2),
        });
      }
    });

    return {
      divergencias,
      ausentes,
      duplicados: petropolis.duplicados,
    };
  }

  gerarPlanilhaDivergencias(comparacao, material) {
    if (!comparacao) return null;

    const wb = xlsx.utils.book_new();

    if (comparacao.divergencias.length > 0) {
      const wsDivergencias = xlsx.utils.json_to_sheet(comparacao.divergencias);
      xlsx.utils.book_append_sheet(wb, wsDivergencias, "Divergências");
    }

    if (comparacao.duplicados.length > 0) {
      const wsDuplicados = xlsx.utils.json_to_sheet(comparacao.duplicados);
      xlsx.utils.book_append_sheet(wb, wsDuplicados, "Duplicados");
    }

    if (
      comparacao.ausentes.petropolis.length > 0 ||
      comparacao.ausentes.proeza.length > 0
    ) {
      const wsAusentesPetropolis = xlsx.utils.json_to_sheet(
        comparacao.ausentes.petropolis
      );
      const wsAusentesProeza = xlsx.utils.json_to_sheet(
        comparacao.ausentes.proeza
      );
      xlsx.utils.book_append_sheet(
        wb,
        wsAusentesPetropolis,
        "Ausentes na Petropolis"
      );
      xlsx.utils.book_append_sheet(wb, wsAusentesProeza, "Ausentes na Proeza");
    }

    const excelFileName = `divergencias_${material}_${
      new Date().toISOString().split("T")[0]
    }.xlsx`;
    xlsx.writeFile(wb, path.join("./uploads", excelFileName));

    return excelFileName;
  }
}

module.exports = new ComparacaoService();
