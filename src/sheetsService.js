const { google } = require("googleapis");
const path = require("path");

class SheetsService {
  constructor() {
    let authOptions = {
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    };

    if (process.env.GOOGLE_CREDENTIALS) {
      authOptions.credentials = JSON.parse(process.env.GOOGLE_CREDENTIALS);
    } else {
      authOptions.keyFile = path.join(__dirname, "..", "credentials.json");
    }

    this.auth = new google.auth.GoogleAuth(authOptions);
  }

  async adicionarNaPlanilha(dados) {
    const authClient = await this.auth.getClient();
    const sheets = google.sheets({ version: "v4", auth: authClient });

    const valores = dados.map(item => [item.codigo, item.descricao, item.quantidade]);

    const request = {
      spreadsheetId: process.env.SPREADSHEET_ID,
      range: "Conferência!A:C",
      valueInputOption: "USER_ENTERED",
      insertDataOption: "INSERT_ROWS",
      resource: { values: valores },
    };

    try {
      await sheets.spreadsheets.values.append(request);
      console.log("Dados inseridos com sucesso na planilha!");
      return true;
    } catch (error) {
      console.error("Erro ao inserir na planilha:", error);
      throw error;
    }
  }

  async lerPlanilha() {
    const authClient = await this.auth.getClient();
    const sheets = google.sheets({ version: "v4", auth: authClient });

    try {
      const response = await sheets.spreadsheets.values.get({
        spreadsheetId: process.env.SPREADSHEET_ID,
        range: "Conferência!A2:F",
      });

      const rows = response.data.values || [];
      
      return rows
        .filter(row => row[0]) // Filtra linhas onde a coluna Código está vazia
        .map(row => ({
          codigo: row[0] || "",
          descricao: row[1] || "",
          qtdSolicitada: Number(row[2]) || 0,
          qtdEstoque: Number(row[3]) || 0,
          status: row[4] || "",
          qtdComprar: Number(row[5]) || 0,
        }));
    } catch (error) {
      console.error("Erro ao ler dados da planilha:", error);
      throw error;
    }
  }
}

module.exports = new SheetsService();
