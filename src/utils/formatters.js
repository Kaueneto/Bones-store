/**
 * extrair o numero de uma string - extrair o numero da loja na planilha 2
 * @param {string} texto - Texto contendo o numero da loja
 * @returns {string} numero da loja extraído
 */
function extrairNumeroLoja(texto) {
  if (!texto) return "";
  const match = texto.match(/\d+/);
  return match ? match[0] : "";
}

/**
 * Normaliza um numero, tratando diferentes formatos
 * @param {string|number} valor - Valor a ser normalizado
 * @returns {number} Valor normalizado
 */
function normalizarNumero(valor) {
  if (typeof valor === "number") return valor;
  if (!valor) return 0;

  // Remove todos os caracteres exceto números, vírgula e ponto
  const numeroLimpo = valor
    .toString()
    .replace(/[^\d.,]/g, "")
    .replace(",", ".");

  return parseFloat(numeroLimpo) || 0;
}

module.exports = {
  extrairNumeroLoja,
  normalizarNumero,
};
