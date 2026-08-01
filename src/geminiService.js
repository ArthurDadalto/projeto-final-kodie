const { GoogleGenerativeAI } = require("@google/generative-ai");

class GeminiService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }

  async processarDesenho(textoDoDesenho) {
    const model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
    Você é um assistente de conferencia técnica de um estaleiro. 
    Sua tarefa é analisar o texto desestruturado extraído de um desenho técnico e identificar todos os materiais solicitados.

    Regras:
    1. Extraia o Código do item, a Descrição e a Quantidade solicitada.
    2. Padronize os nomes dos materiais para evitar pequenas diferenças de escrita.
    3. Retorne APENAS um array JSON válido contendo objetos com as chaves: "codigo", "descricao", "quantidade".
    NÃO inclua formatação markdown como \`\`\`json no início ou no fim.

    Texto do desenho técnico:
    ${textoDoDesenho}
    `;

    console.log("1. Enviando documento para o Gemini analisar...");
    const result = await model.generateContent(prompt);
    const text = await result.response.text();
    
    // Tratamento adicional para garantir blindagem do JSON.parse
    const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    const materiaisExtraidos = JSON.parse(cleanedText);
    return materiaisExtraidos;
  }
}

module.exports = new GeminiService();
