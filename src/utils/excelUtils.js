/**
 * Converte uma data do Excel para formato brasileiro
 * @param {number|string} excelDate - Data no formato do Excel
 * @returns {string} Data no formato DD/MM/YYYY
 */
function excelDateToJSDate(excelDate) {
  if (!excelDate) return "";

  try {
    // Excel usa um sistema de número serial onde 1 = 01/01/1900 - 25569 é o número de dias entre 01/01/1900 e 01/01/1970 
    const date = new Date((excelDate - 25569) * 86400 * 1000);

    if (isNaN(date.getTime())) return "";

    return date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  } catch (error) {
    console.error("Erro ao converter data do Excel:", error);
    return "";
  }
}

/**
 * Valida se uma string está no formato de data brasileiro
 * @param {string} dateStr - String de data a ser validada
 * @returns {boolean} True se for uma data válida
 */
function isValidBrazilianDate(dateStr) {
  if (!dateStr) return false;
  return /^\d{2}\/\d{2}\/\d{4}$/.test(dateStr); 
}

module.exports = {
  excelDateToJSDate,
  isValidBrazilianDate,
};
