# 🌱 ZapMature - Sistema de Maturação de Chips WhatsApp

Sistema profissional para maturação de chips WhatsApp, permitindo gerenciar múltiplas sessões, trocar mensagens automaticamente e simular comportamento humano para evitar bloqueios.

## ✨ Características

- 📱 **Múltiplas Sessões**: Gerencie vários números de WhatsApp simultaneamente
- 🔐 **Autenticação por QR Code**: Conexão fácil e segura via WhatsApp Web
- 🤖 **Automação Inteligente**: Simula comportamento humano com delays e variações
- 💬 **Múltiplos Tipos de Mensagem**: Texto, voz, imagens
- 📊 **Dashboard em Tempo Real**: Monitore todas as atividades
- ⏰ **Agendamento**: Configure horários de trabalho e limites diários
- 📈 **Níveis de Maturação**: Acompanhe o progresso de cada chip
- 🎨 **Interface Premium**: Design moderno e responsivo

## 🚀 Começando

### Pré-requisitos

- Node.js 16+ instalado
- Navegador Chrome/Chromium (usado pelo Puppeteer)

### Instalação

1. **Instale as dependências:**
```bash
npm install
```

2. **Configure as variáveis de ambiente:**
```bash
copy .env.example .env
```

3. **Inicie o servidor:**
```bash
npm start
```

4. **Acesse o sistema:**
```
http://localhost:3000
```

## 📖 Como Usar

### 1. Criar uma Nova Sessão

1. Clique no botão "**➕ Nova Sessão**" no cabeçalho
2. Digite um nome para identificar a sessão (ex: "Chip 1", "Número Comercial")
3. Clique em "**Criar Sessão**"
4. Aguarde o QR Code ser gerado

### 2. Conectar WhatsApp

1. Abra o WhatsApp no seu celular
2. Vá em **Configurações → Aparelhos conectados → Conectar aparelho**
3. Escaneie o QR Code exibido na tela
4. Aguarde a confirmação de conexão

### 3. Adicionar Contatos

1. Na sessão conectada, clique em "**➕ Contato**"
2. Digite o número com DDD (ex: 11999999999)
3. Digite o nome do contato
4. Clique em "**Adicionar**"

### 4. Configurar Maturação

1. Clique em "**🚀 Maturar**" na sessão desejada
2. Configure os parâmetros:
   - **Mensagens por dia**: Quantidade de mensagens de texto
   - **Mensagens de voz por dia**: Quantidade de áudios
   - **Imagens por dia**: Quantidade de imagens
   - **Horário de início/término**: Período de atividade
3. Clique em "**Iniciar Maturação**"

### 5. Monitorar Atividades

- Visualize estatísticas em tempo real no dashboard
- Acompanhe mensagens enviadas em cada sessão
- Veja o nível de maturação de cada chip
- Acesse detalhes completos clicando em "**📊 Detalhes**"

## 🎯 Funcionalidades Detalhadas

### Sistema de Maturação

O sistema simula comportamento humano para evitar detecção:

- ✅ **Delays Aleatórios**: Entre 3-10 minutos entre mensagens
- ✅ **Horários de Trabalho**: Respeita horário comercial configurado
- ✅ **Simulação de Digitação**: Adiciona delay antes de enviar
- ✅ **Conversas Naturais**: Templates variados de mensagens
- ✅ **Follow-up Aleatório**: 30% de chance de mensagem complementar
- ✅ **Múltiplos Tipos**: Alterna entre texto, voz e imagens

### Templates de Mensagens

O sistema inclui templates pré-configurados:

- **Saudações**: "Oi! Tudo bem?", "Olá! Como vai?"
- **Conversa Casual**: "Que legal!", "Interessante!"
- **Vida Cotidiana**: "Como foi seu dia?", "Algum plano pro fim de semana?"
- **Respostas**: "Sim, com certeza!", "Perfeito!"

### Níveis de Maturação

O sistema calcula automaticamente o nível baseado em:
- Quantidade de mensagens enviadas
- Variedade de tipos de mensagem
- Distribuição temporal
- Interações com diferentes contatos

## 🗂️ Estrutura do Projeto

```
ZapMature/
├── database/
│   └── DatabaseManager.js      # Gerenciador SQLite
├── services/
│   ├── WhatsAppManager.js      # Gerenciador de sessões WhatsApp
│   └── MaturationEngine.js     # Motor de maturação
├── public/
│   ├── css/
│   │   └── styles.css          # Estilos premium
│   ├── js/
│   │   └── app.js              # App frontend
│   └── index.html              # Interface principal
├── media/
│   ├── images/                 # Imagens para envio
│   └── audio/                  # Áudios para envio
├── sessions/                   # Dados de sessões WhatsApp
├── server.js                   # Servidor Express + Socket.IO
├── package.json                # Dependências
└── README.md                   # Documentação
```

## 🎨 Adicionando Mídias Personalizadas

### Imagens

1. Crie a pasta `media/images/` se não existir
2. Adicione arquivos `.jpg`, `.png` ou `.jpeg`
3. O sistema selecionará aleatoriamente para envio

### Áudios

1. Crie a pasta `media/audio/` se não existir
2. Adicione arquivos `.mp3`, `.ogg` ou `.wav`
3. Serão enviados como mensagens de voz

## ⚙️ Configurações Avançadas

### Variáveis de Ambiente (.env)

```env
PORT=3000                    # Porta do servidor
NODE_ENV=development         # Ambiente
SESSION_TIMEOUT=300000       # Timeout de sessão (5 min)
MESSAGE_DELAY_MIN=3000       # Delay mínimo entre msgs (3 seg)
MESSAGE_DELAY_MAX=10000      # Delay máximo entre msgs (10 seg)
```

### Parâmetros de Maturação

```javascript
{
  messagesPerDay: 20,         // Mensagens de texto por dia
  voiceMessagesPerDay: 3,     // Mensagens de voz por dia
  imageMessagesPerDay: 2,     // Imagens por dia
  minDelay: 180000,           // Delay mínimo (3 min)
  maxDelay: 600000,           // Delay máximo (10 min)
  workingHoursOnly: true,     // Apenas em horário de trabalho
  workingHoursStart: 8,       // Hora inicial
  workingHoursEnd: 22,        // Hora final
  conversationProbability: 0.7 // 70% chance de conversação
}
```

## 🔒 Segurança

- ✅ Dados de sessão criptografados localmente
- ✅ Sem armazenamento de mensagens em nuvem
- ✅ Autenticação via QR Code oficial do WhatsApp
- ✅ Conexão direta com WhatsApp Web (sem intermediários)

## ⚠️ Avisos Importantes

1. **Uso Responsável**: Este sistema é para fins de maturação legítima de chips. Não use para spam.
2. **Limites do WhatsApp**: Respeite os limites da plataforma para evitar bloqueios.
3. **Contatos Reais**: Adicione apenas contatos que você conhece.
4. **Backup**: Mantenha backup regular do arquivo `zapmature.db`.

## 🐛 Solução de Problemas

### QR Code não aparece
- Verifique se o Chrome/Chromium está instalado
- Reinicie o servidor
- Limpe a pasta `sessions/`

### Sessão desconecta frequentemente
- Verifique sua conexão de internet
- Não use o mesmo número em outro dispositivo
- Aumente o `SESSION_TIMEOUT`

### Mensagens não são enviadas
- Verifique se há contatos cadastrados
- Confira se está dentro do horário configurado
- Veja os logs do servidor para erros

## 📊 API REST

### Sessões

```http
GET    /api/sessions           # Listar todas as sessões
POST   /api/sessions           # Criar nova sessão
GET    /api/sessions/:id       # Detalhes da sessão
DELETE /api/sessions/:id       # Excluir sessão
```

### Contatos

```http
GET    /api/sessions/:id/contacts     # Listar contatos
POST   /api/sessions/:id/contacts     # Adicionar contato
```

### Mensagens

```http
GET    /api/sessions/:id/messages     # Histórico de mensagens
POST   /api/sessions/:id/messages     # Enviar mensagem
```

### Maturação

```http
POST   /api/sessions/:id/maturation/start   # Iniciar maturação
POST   /api/sessions/:id/maturation/stop    # Parar maturação
GET    /api/sessions/:id/maturation/status  # Status da maturação
```

## 🐧 Deploy em Linux com Nginx

Este guia explica como configurar o ZapMature em um servidor Ubuntu/Debian usando Nginx como proxy reverso e PM2 para gerenciamento de processos.

### 1. Preparar o Servidor

Instale as dependências necessárias:

```bash
# Atualizar pacotes
sudo apt update && sudo apt upgrade -y

# Instalar Node.js (versão 18.x recomendada)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Instalar Nginx
sudo apt install -y nginx

# Instalar dependências do Chrome (necessário para Puppeteer)
sudo apt install -y gconf-service libasound2 libatk1.0-0 libc6 libccairo2 libcups2 libdbus-1-3 libexpat1 libfontconfig1 libgcc1 libgconf-2-4 libgdk-pixbuf2.0-0 libglib2.0-0 libgtk-3-0 libnspr4 libpango-1.0-0 libpangocairo-1.0-0 libstdc++6 libx11-6 libx11-xcb1 libxcb1 libxcomposite1 libxcursor1 libxdamage1 libxext6 libxfixes3 libxi6 libxrandr2 libxrender1 libxss1 libxtst6 ca-certificates fonts-liberation libappindicator1 libnss3 lsb-release xdg-utils wget

# Instalar PM2 globalmente
sudo npm install -g pm2
```

### 2. Instalar a Aplicação

```bash
# Clone ou copie os arquivos para o servidor (ex: /var/www/zapmature)
mkdir -p /var/www/zapmature
# (Copie os arquivos via SFTP ou Git clone aqui)

cd /var/www/zapmature

# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env
nano .env
# Edite o .env conforme necessário (GEMINI_API_KEY, etc)
```

### 3. Configurar PM2

O PM2 manterá sua aplicação rodando em segundo plano e reiniciará automaticamente em caso de falhas.

```bash
# Iniciar a aplicação
pm2 start server.js --name "zapmature"

# Salvar a lista de processos para reiniciar no boot
pm2 save
pm2 startup
```

### 4. Configurar Nginx

Crie um arquivo de configuração para o site:

```bash
sudo nano /etc/nginx/sites-available/zapmature
```

Adicione o seguinte conteúdo (ajuste o `server_name`):

```nginx
server {
    listen 80;
    server_name seu-dominio.com; # Ou IP do servidor

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        
        # Timeouts aumentados para WebSocket
        proxy_read_timeout 86400s;
        proxy_send_timeout 86400s;
    }
}
```

Ative o site e reinicie o Nginx:

```bash
sudo ln -s /etc/nginx/sites-available/zapmature /etc/nginx/sites-enabled/
sudo nginx -t # Testar configuração
sudo systemctl restart nginx
```

### 5. Configurar SSL (HTTPS)

Recomendado para segurança, especialmente para uso do WebSocket.

```bash
# Instalar Certbot
sudo apt install -y certbot python3-certbot-nginx

# Gerar certificado
sudo certbot --nginx -d seu-dominio.com
```

### ✅ Pronto!

Sua aplicação estará acessível em `https://seu-dominio.com`.

---

## 🔮 Próximas Funcionalidades

- [ ] Importação de contatos em massa (CSV)
- [ ] Respostas automáticas inteligentes
- [ ] Análise de sentimento
- [ ] Exportação de relatórios
- [ ] API para integração externa
- [ ] Suporte a grupos
- [ ] Agendamento de mensagens específicas

## 📝 Licença

MIT License - Veja o arquivo LICENSE para detalhes.

## 🤝 Contribuindo

Contribuições são bem-vindas! Por favor:

1. Faça um Fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📧 Suporte

Para suporte e dúvidas, abra uma issue no GitHub.

---

**Desenvolvido com ❤️ para maturação profissional de chips WhatsApp**
