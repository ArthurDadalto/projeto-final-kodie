# 🚢 Assistente de Gestão de Suprimentos - Desafio 1

Um assistente inteligente desenvolvido para estaleiros, projetado para automatizar a extração e conferência de listas de materiais a partir de textos desestruturados (como desenhos técnicos). Utilizando a inteligência artificial do **Google Gemini**, o sistema lê, padroniza e integra os dados extraídos diretamente com o **Google Sheets**, cruzando os pedidos com o estoque físico para auxiliar na tomada de decisão.

## ✨ Funcionalidades

- **Extração com IA (Gemini 1.5 Flash):** Processamento de textos livres e desenhos técnicos para identificar códigos, descrições e quantidades de peças solicitadas.
- **Integração Nativa com Google Sheets:** Inserção automática dos materiais identificados em uma planilha estruturada e centralizada.
- **Validação de Estoque Dinâmica:** A planilha possui inteligência (fórmulas) que cruza a solicitação do usuário com o inventário, gerando status automáticos como "Disponível", "Faltante Parcial" ou "Solicitar Compra".
- **Interface Web:** Um painel moderno que exibe o resultado do processamento da IA e o panorama completo e em tempo real do estoque.
- **Pronto para a Nuvem:** Configurado com `.gitignore`, variáveis de ambiente e `vercel.json` para ser facilmente implantado como aplicação _Serverless_ na Vercel.

## 🚀 Tecnologias Utilizadas

- **Linguagem Principal:** JavaScript (Node.js)
- **Framework Back-end:** Express.js
- **Inteligência Artificial:** SDK `@google/generative-ai`
- **Banco de Dados / Planilha:** Google Sheets API v4 (`googleapis`)
- **Front-end:** HTML, CSS, JavaScript (Vanilla)
- **Hospedagem / Deploy:** Vercel

## 📋 Pré-requisitos

Para rodar este projeto localmente, você precisará:

- [Node.js](https://nodejs.org/) instalado (recomendado v18 ou superior).
- Uma chave de API gerada no [Google AI Studio (Gemini)](https://aistudio.google.com/app/apikey).
- Uma **Service Account** (Conta de Serviço) criada no [Google Cloud Console](https://console.cloud.google.com/) com a API do Google Sheets ativada, para gerar o seu arquivo de credenciais.

## 🔧 Variáveis de Ambiente e Credenciais

1. Crie um arquivo `.env` na raiz do projeto com as seguintes chaves:

```env
PORT=3000
GEMINI_API_KEY=sua_chave_de_api_do_gemini
SPREADSHEET_ID=id_da_sua_planilha_no_google_sheets
```

2. Baixe o arquivo JSON da sua Service Account do Google Cloud e renomeie-o para `credentials.json`, colocando-o também na raiz do projeto.
   > **Aviso de Segurança:** Os arquivos `.env` e `credentials.json` são privados e não devem ser enviados para o seu repositório Git. O arquivo `.gitignore` do projeto já está configurado para protegê-los.

## 💻 Como Rodar Localmente

1. Clone o repositório:

```bash
git clone https://github.com/SEU_USUARIO/NOME_DO_REPOSITORIO.git
cd NOME_DO_REPOSITORIO
```

2. Instale as dependências:

```bash
npm install
```

3. Inicie o servidor:

```bash
npm run dev
```

4. Abra no seu navegador o endereço: `http://localhost:3000`

## ☁️ Como Fazer o Deploy (Vercel)

1. Conecte o repositório do seu GitHub à sua conta da [Vercel](https://vercel.com/new).
2. Durante a etapa de configuração de importação, acesse a seção **Environment Variables** e adicione as variáveis:
   - `GEMINI_API_KEY`: _Sua chave da API_
   - `SPREADSHEET_ID`: _ID da Planilha_
   - `GOOGLE_CREDENTIALS`: _Cole o conteúdo completo em texto do seu arquivo `credentials.json` aqui_
3. Clique em **Deploy**. A Vercel utilizará o arquivo `vercel.json` para configurar corretamente as rotas do seu back-end e front-end automaticamente.

## 🤝 Sobre

Desenvolvido como solução técnica para o **Desafio 1 (Estaleiro)** da Kodie Academy por Arthur Dadalto de Carli.
