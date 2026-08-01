# Contexto do Projeto: Desafio 1 - Leitura de Desenhos e Planilhas com IA

Este documento serve como repositório de contexto para a inteligência artificial da IDE (Antigravity). Ele resume todo o progresso técnico feito até o momento no desenvolvimento do Produto Mínimo Viável (MVP) para o **Desafio 1 (Estaleiro)** da Kodie Academy, bem como os próximos passos necessários para concluir a aplicação.

---

## 1. Contexto do Problema Operacional
No estaleiro, a equipe técnica recebe desenhos complexos e listas desestruturadas de materiais para a construção de rebocadores. O processo de triagem atual é manual, lento e suscetível a falhas humanas de digitação e omissão. 
O objetivo deste projeto é criar um assistente de conferência automatizado utilizando IA para ler dados desestruturados de um desenho técnico, estruturá-los, registrá-los em uma planilha e cruzá-los com a base de estoque atual para apoiar tomadas de decisão rápidas (sinalizando itens disponíveis, faltantes parciais ou compras necessárias).

---

## 2. O que já foi feito (Histórico de Execução)

### A. Estruturação da Planilha Base (Google Sheets)
Foi criada uma planilha estruturada com inteligência nativa para evitar sobrecarga no código back-end.
* **ID da Planilha:** `1X3uIdkca1cJnOvEovA9PinuPJBithXTgWMgA6SoEcWs`
* **Aba 1 ("Estoque"):** Funciona como a base de dados de inventário físico do estaleiro. Contém colunas para *Código, Descrição do Material, Qtd em Estoque* e *Unidade*. Já possui uma lista robusta com itens reais de construção naval (Ex: chapas de aço naval, tubos de cobre, eletrodos, tintas epóxi, cabos elétricos, etc.).
* **Aba 2 ("Conferência"):** Destinada a receber as inserções automáticas do script. Possui 6 colunas, sendo as 3 primeiras alimentadas via API e as 3 últimas calculadas via fórmulas em inglês:
    * **A:** Código (Preenchido pelo Script)
    * **B:** Material Extraído (Preenchido pelo Script)
    * **C:** Qtd Solicitada (Preenchido pelo Script)
    * **D:** Qtd em Estoque `[Fórmula: =IFERROR(VLOOKUP(A2, Estoque!A:C, 3, FALSE), 0)]`
    * **E:** Status `[Fórmula: =IF(A2="", "", IF(D2>=C2, "Disponível", IF(D2>0, "Faltante Parcial", "Solicitar Compra")))]`
    * **F:** Qtd a Comprar `[Fórmula: =IF(A2="", "", IF(C2-D2>0, C2-D2, 0))]`

### B. Infraestrutura e Permissões no Google Cloud Platform (GCP)
* **API Ativada:** *Google Sheets API* habilitada no console de desenvolvedor.
* **Autenticação:** Criada uma *Service Account* (Conta de Serviço) que atua como o robô de integração do projeto.
* **Chave gerada:** Arquivo de credenciais baixado e nomeado localmente como `credentials.json` para ser consumido pelo Node.js.
* **Permissão de Acesso:** O e-mail único da Conta de Serviço foi adicionado diretamente nas configurações de compartilhamento do Google Sheets com a atribuição de **Editor**, garantindo direitos de escrita.

### C. Desenvolvimento do Script de Automação (Back-End em Node.js)
Foi estruturado um script unificado contendo o SDK da inteligência artificial e as APIs do Google. Os principais componentes arquitetados foram:
1.  **Integração com Gemini API:** Utilização do modelo `gemini-1.5-flash` devido à sua agilidade e precisão para leitura e estruturação de texto.
2.  **Engenharia de Prompt Estruturada:** Prompt instruindo o Gemini a ler textos desestruturados, padronizar nomes técnicos e responder **exclusivamente** em formato JSON limpo (um array contendo objetos com chaves estritas: `codigo`, `descricao` e `quantidade`).
3.  **Injeção via Google API (`googleapis`):** Função que efetua o parse da resposta JSON da IA e utiliza o método `sheets.spreadsheets.values.append` com o parâmetro `USER_ENTERED` para salvar os dados nas colunas A, B e C da aba de Conferência, acionando as fórmulas automáticas do Sheets imediatamente.

---

## 3. Estrutura Atual do Código (Back-End)

```javascript
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { google } = require("googleapis");

// Configurações Globais
const GEMINI_API_KEY = "AIzaSyDsvQvBymRhhxHW1DjVQ5-DIXPQmB88f1c"; 
const SPREADSHEET_ID = "1X3uIdkca1cJnOvEovA9PinuPJBithXTgWMgA6SoEcWs";

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

// Autenticação da Service Account no Google Sheets
const auth = new google.auth.GoogleAuth({
  keyFile: "credentials.json",
  scopes: ["https://www.googleapis.com/auth/spreadsheets"],
});

// Função para anexar dados extraídos na Planilha
async function adicionarNaPlanilha(dados) {
  const authClient = await auth.getClient();
  const sheets = google.sheets({ version: "v4", auth: authClient });

  const valores = dados.map(item => [item.codigo, item.descricao, item.quantidade]);

  const request = {
    spreadsheetId: SPREADSHEET_ID,
    range: "Conferência!A:C",
    valueInputOption: "USER_ENTERED",
    insertDataOption: "INSERT_ROWS",
    resource: { values: valores },
  };

  try {
    await sheets.spreadsheets.values.append(request);
    console.log("Dados inseridos com sucesso na planilha!");
  } catch (error) {
    console.error("Erro ao inserir na planilha:", error);
  }
}

// Fluxo de execução Principal
async function executarFluxo(textoDoDesenho) {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `
  Você é um assistente de conferencia técnica de um estaleiro. 
  Sua tarefa é analisar o texto desestruturado extraído de um desenho técnico e identificar todos os materiais solicitados.

  Regras:
  1. Extraia o Código do item, a Descrição e a Quantidade solicitada.
  2. Padronize os nomes dos materiais para evitar pequenas diferenças de escrita.
  3. Retorne APENAS um array JSON válido contendo objetos com as chaves: "codigo", "descricao", "quantidade".
  NÃO inclua formatação markdown como \\`\\`\\`json no início ou no fim.

  Texto do desenho técnico:
  \${textoDoDesenho}
  `;

  try {
    console.log("1. Enviando documento para o Gemini analisar...");
    const result = await model.generateContent(prompt);
    const text = await result.response.text();
    
    const materiaisExtraidos = JSON.parse(text);
    console.log("2. Materiais extraídos pelo Gemini:", materiaisExtraidos);
    
    console.log("3. Enviando materiais para o Google Sheets...");
    await adicionarNaPlanilha(materiaisExtraidos);
    
    console.log("Fluxo concluído com sucesso!");
  } catch (error) {
    console.error("Erro no fluxo:", error);
  }
}

// Exemplo de payload para testes locais
const textoExemplo = `
  PROJETO REBOCADOR ALPHA - LISTA DE PEÇAS
  Necessário para montagem do casco: 
  - 20 unidades da chapa d aco naval 5 milimetros (cód: CH-001)
  - tb de cobre duas polegadas (código TB-020) qtd: 10 metros
  - Eletrodo E7018, trazer uns 50kg (EL-500)
`;

// Inicialização
executarFluxo(textoExemplo);
```

---

## 4. O que será feito ainda (Próximos Passos do MVP)

Para finalizar o projeto de acordo com os critérios de sucesso estabelecidos, a IA do Antigravity deve auxiliar no desenvolvimento das seguintes frentes:

1.  **Testes e Ajustes Finos de Prompt:**
    * Rodar o script localmente com payloads reais de listas de materiais para testar a resiliência do parser de JSON.
    * Aprimorar o prompt caso o Gemini apresente oscilações incluindo marcações de markdown (` ```json `) indesejadas, blindando a função `JSON.parse()`.
2.  **Mecanismo de Validação e Revisão Humana:**
    * Conforme apontado nos "Cuidados Importantes" do desafio original, a IA pode cometer erros de interpretação. É necessário estruturar no código uma etapa ou flag de revisão que permita ao usuário validar os dados inseridos antes de consolidá-los.
3.  **Desenvolvimento da Interface Visual (Substituindo o Lovable):**
    * Como optamos por codificar em vez de usar plataformas no-code, precisamos construir um front-end simples integrado à nossa IDE.
    * A interface deve consumir as informações tratadas na planilha (ou direto da execução) e renderizar uma tabela estilizada e limpa mostrando os materiais, quantidades e os status calculados ("Disponível", "Faltante Parcial", "Solicitar Compra"), tornando a apresentação simples e explicável para qualquer avaliador.
4.  **Refatoração e Organização do Projeto:**
    * Separar as responsabilidades do script em arquivos dedicados (ex: `geminiService.js`, `sheetsService.js`, `index.js`).
    * Implementar o uso de variáveis de ambiente (`dotenv`) para proteger dados sensíveis como a `GEMINI_API_KEY`.