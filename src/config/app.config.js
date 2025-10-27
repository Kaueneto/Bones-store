const path = require("path");

const config = {
  port: 3000,
  uploadsDir: path.join(
    process.pkg ? path.dirname(process.execPath) : process.cwd(),
    "uploads"
  ),
  publicDir: path.join(
    process.pkg ? path.dirname(process.execPath) : process.cwd(),
    "public"
  ),
  materiais: {
    validos: ["osso", "papelao", "plastico", "oleo"],
    precos: {
      osso: 0.4,
      papelao: 1.5,
      plastico: 0.3,
      oleo: 0.6,
    },
  },
};

module.exports = config;
