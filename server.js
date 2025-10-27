const express = require("express");
const path = require("path");
const fs = require("fs");
const { exec } = require("child_process");
const config = require("./src/config/app.config");
const uploadRoutes = require("./src/routes/uploadRoutes");
const pageRoutes = require("./src/routes/pageRoutes");


const getAppPath = () => {
  return process.pkg ? path.dirname(process.execPath) : __dirname;
};

const app = express();


if (!fs.existsSync(config.uploadsDir)) {
  fs.mkdirSync(config.uploadsDir, { recursive: true });
}

// middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(getAppPath()));
app.use("/uploads", express.static(config.uploadsDir));

// rrotas
app.use("/", pageRoutes);
app.use("/api", uploadRoutes);

//function p abrir o navegador 
function abrirNavegador(url) {
  let comando;
  switch (process.platform) {
    case "win32":
      comando = `start ${url}`;
      break;
    case "darwin":
      comando = `open ${url}`;
      break;
    default:
      comando = `xdg-open ${url}`;
  }

  exec(comando, (error) => {
    if (error) {
      console.error("Não foi possível abrir o navegador automaticamente.");
      console.log(`Por favor, acesse: http://localhost:${config.port}`);
    }
  });
}

//inicia o servidor
app.listen(config.port, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${config.port}`);
  console.log("Abrindo o navegador...");
  setTimeout(() => {
    abrirNavegador(`http://localhost:${config.port}`);
  }, 1000);
});
