require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const geminiService = require("./geminiService");
const sheetsService = require("./sheetsService");

const app = express();
app.use(cors());
app.use(express.json());

// Servir os arquivos estáticos do front-end
app.use(express.static(path.join(__dirname, "..", "public")));

// Endpoint para receber o texto, extrair materiais e salvar na planilha
app.post("/api/processar", async (req, res) => {
  const { textoDoDesenho } = req.body;
  if (!textoDoDesenho) {
    return res.status(400).json({ error: "O texto do desenho é obrigatório" });
  }

  try {
    const materiaisExtraidos = await geminiService.processarDesenho(textoDoDesenho);
    console.log("2. Materiais extraídos pelo Gemini:", materiaisExtraidos);
    
    console.log("3. Enviando materiais para o Google Sheets...");
    await sheetsService.adicionarNaPlanilha(materiaisExtraidos);
    
    res.json({ message: "Fluxo concluído com sucesso!", data: materiaisExtraidos });
  } catch (error) {
    res.status(500).json({ error: "Erro interno no servidor", details: error.message });
  }
});

// Endpoint para ler os materiais diretamente da planilha em tempo real
app.get("/api/materiais", async (req, res) => {
  try {
    const dados = await sheetsService.lerPlanilha();
    res.json(dados);
  } catch (error) {
    res.status(500).json({ error: "Erro interno ao ler planilha", details: error.message });
  }
});

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
  });
}

module.exports = app;
