# 🚀 Guia de Hospedagem na Hostinger via GitHub

Este projeto é uma aplicação full-stack de alta performance desenvolvida com **React (Vite)** no frontend e **Express (Node.js)** no backend. Para hospedá-lo com sucesso na Hostinger utilizando a integração com o GitHub, siga as instruções abaixo:

---

## 📋 Pré-requisitos
1. Um repositório no **GitHub** com o código da sua aplicação.
2. Uma conta na **Hostinger** com um plano que suporte Node.js (como planos de Hospedagem VPS ou planos Cloud que incluam o painel de aplicativos Node.js).
3. Sua chave de API do Gemini (`GEMINI_API_KEY`).

---

## ⚙️ Ajustes de Configuração Já Realizados
* **Porta Dinâmica:** O arquivo `server.ts` foi atualizado para utilizar a porta configurada dinamicamente pelo Hostinger (`process.env.PORT`) ou usar a porta padrão `3000` em ambiente local.
* **Build Otimizada:** O comando `npm run build` compila o frontend e agrupa o servidor TypeScript em um único arquivo de produção super rápido em `dist/server.cjs`.

---

## 🛠️ Passo a Passo para Implantação (hPanel da Hostinger)

### Passo 1: Conectar o GitHub à Hostinger
1. Acesse o **hPanel** da Hostinger.
2. Vá até a seção **Avançado** > **Git**.
3. Insira o link do seu repositório do GitHub (por exemplo, `https://github.com/seu-usuario/seu-repositorio.git`).
4. Selecione a branch principal (geralmente `main` ou `master`).
5. Clique em **Criar** para clonar e configurar o repositório na sua hospedagem.
6. Copie a URL do **WebHook** fornecida pela Hostinger e adicione-a nas configurações do seu repositório no GitHub (*Settings > Webhooks*) para habilitar a implantação automática a cada `push`.

### Passo 2: Configurar o Aplicativo Node.js no Painel
Se você estiver usando a ferramenta de gerenciamento de aplicativos Node.js da Hostinger:
1. No painel, configure o **Caminho do Aplicativo (Application root)** para a pasta onde seu projeto foi clonado.
2. Configure o **Arquivo de Inicialização (Application startup file)** para:
   ```text
   dist/server.cjs
   ```
3. Defina a versão do Node.js (recomendado: **Node.js 18 ou superior**).

### Passo 3: Configurar Variáveis de Ambiente
Na seção de **Variáveis de Ambiente** do seu painel Hostinger (ou criando um arquivo `.env` na raiz do diretório do seu servidor na Hostinger), adicione a seguinte chave:
```env
GEMINI_API_KEY=sua_chave_aqui
NODE_ENV=production
```

### Passo 4: Rodar o Script de Instalação e Build
Você precisará rodar a build inicial. Você pode fazer isso conectando-se via **SSH** ao seu servidor Hostinger e executando na pasta raiz do projeto:
```bash
# 1. Instalar dependências de produção e desenvolvimento
npm install

# 2. Compilar o frontend React e agrupar o backend Express
npm run build
```

---

## 🐧 Implantação em Servidor VPS (Alternativa Avançada com PM2)
Se estiver utilizando um servidor VPS limpo na Hostinger:

1. **Acesse a VPS via SSH:**
   ```bash
   ssh root@seu_ip_vps
   ```
2. **Instale o Node.js, NPM e PM2:**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   sudo npm install -y -g pm2
   ```
3. **Clone o repositório e compile:**
   ```bash
   git clone https://github.com/seu-usuario/seu-repositorio.git
   cd seu-repositorio
   npm install
   npm run build
   ```
4. **Configure as variáveis de ambiente:**
   Crie um arquivo `.env` na raiz do projeto:
   ```env
   GEMINI_API_KEY=sua_chave_real_da_api_gemini
   NODE_ENV=production
   PORT=3000
   ```
5. **Inicie o aplicativo usando o PM2:**
   ```bash
   pm2 start dist/server.cjs --name "gerador-pedagogico"
   pm2 save
   pm2 startup
   ```

---

## 💾 Armazenamento dos Feedbacks
* O sistema cria e gerencia o arquivo `feedbacks.json` automaticamente na raiz do servidor para armazenar as notas e depoimentos dos professores.
* Certifique-se de que o usuário do Node.js tenha **permissão de escrita** no diretório do projeto.
