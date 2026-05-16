# 🧪 Exemplos de Uso da API - ZapMature

## 🎯 Testes e Demonstrações

### 1️⃣ Criar e Conectar Sessões

```bash
# Criar primeira sessão
curl -X POST http://localhost:3000/api/sessions \
  -H "Content-Type: application/json" \
  -d '{"name": "Chip Principal"}'

# Resposta:
# {
#   "success": true,
#   "sessionId": "abc-123-def",
#   "message": "Session created. Waiting for QR code..."
# }

# Acessar navegador e escanear QR Code
# http://localhost:3000
```

### 2️⃣ Adicionar Contatos

```bash
# Adicionar contato à sessão
curl -X POST http://localhost:3000/api/sessions/abc-123-def/contacts \
  -H "Content-Type": application/json" \
  -d '{
    "number": "5511999999999",
    "name": "João Silva"
  }'
```

### 3️⃣ Enviar Mensagem Manual

```bash
# Enviar mensagem de texto
curl -X POST http://localhost:3000/api/sessions/abc-123-def/messages \
  -H "Content-Type: application/json" \
  -d '{
    "to": "5511999999999",
    "message": "Oi! Tudo bem?",
    "type": "text"
  }'
```

### 4️⃣ Iniciar Maturação

```bash
# Configurar e iniciar maturação
curl -X POST http://localhost:3000/api/sessions/abc-123-def/maturation/start \
  -H "Content-Type: application/json" \
  -d '{
    "messagesPerDay": 20,
    "voiceMessagesPerDay": 3,
    "imageMessagesPerDay": 2,
    "workingHoursStart": 8,
    "workingHoursEnd": 22,
    "workingHoursOnly": true
  }'
```

### 5️⃣ Iniciar Conversas entre 2 Números Específicos

```bash
# Conversa entre duas sessões específicas
curl -X POST http://localhost:3000/api/conversations/start \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId1": "abc-123-def",
    "sessionId2": "xyz-789-ghi",
    "config": {
      "messagesPerConversation": 15,
      "minDelay": 5000,
      "maxDelay": 20000,
      "includeVoice": true,
      "includeImages": true,
      "voiceProbability": 0.2,
      "imageProbability": 0.15
    }
  }'

# Resposta:
# {
#   "success": true,
#   "conversationId": "abc-123-def_xyz-789-ghi",
#   "message": "Conversation started"
# }
```

### 6️⃣ Iniciar Conversas entre TODOS os Números

```bash
# Inicia conversas automáticas entre todos os números conectados
curl -X POST http://localhost:3000/api/conversations/start-all \
  -H "Content-Type: application/json" \
  -d '{
    "messagesPerConversation": 10,
    "minDelay": 5000,
    "maxDelay": 30000,
    "includeVoice": true,
    "includeImages": true,
    "voiceProbability": 0.15,
    "imageProbability": 0.1
  }'

# Resposta:
# {
#   "success": true,
#   "count": 6,
#   "conversations": [
#     "session1_session2",
#     "session1_session3",
#     "session2_session3",
#     ...
#   ],
#   "message": "Started 6 conversations"
# }
```

### 7️⃣ Listar Conversas Ativas

```bash
# Ver todas as conversas em andamento
curl http://localhost:3000/api/conversations

# Resposta:
# [
#   {
#     "id": "abc-123_xyz-789",
#     "session1": "Chip 1",
#     "session2": "Chip 2",
#     "messageCount": 5,
#     "maxMessages": 10,
#     "topic": "o final de semana"
#   },
#   ...
# ]
```

### 8️⃣ Gerar Imagem com IA

```bash
# Gerar imagem para envio
curl -X POST http://localhost:3000/api/media/generate-image \
  -H "Content-Type: application/json" \
  -d '{
    "context": "paisagem bonita de praia ao pôr do sol"
  }'

# Resposta:
# {
#   "success": true,
#   "path": "/path/to/generated-image.jpg",
#   "description": "Praia ao pôr do sol dourado"
# }
```

### 9️⃣ Gerar Áudio com TTS

```bash
# Gerar mensagem de voz
curl -X POST http://localhost:3000/api/media/generate-audio \
  -H "Content-Type: application/json" \
  -d '{
    "context": "saudação amigável"
  }'

# Resposta:
# {
#   "success": true,
#   "path": "/path/to/generated-audio.mp3",
#   "script": "Oi, tudo bem? Como foi seu dia?"
# }
```

### 🔟 Monitorar Estatísticas

```bash
# Ver todas as sessões e status
curl http://localhost:3000/api/sessions

# Ver estatísticas de conversas
curl http://localhost:3000/api/conversations/stats

# Ver estatísticas de mídia gerada
curl http://localhost:3000/api/media/stats
```

---

## 🎭 Cenários Práticos

### Cenário 1: Farm de 5 Chips Conversando

```bash
# 1. Criar 5 sessões
for i in {1..5}; do
  curl -X POST http://localhost:3000/api/sessions \
    -H "Content-Type: application/json" \
    -d "{\"name\": \"Chip $i\"}"
done

# 2. Escanear QR Codes no navegador (http://localhost:3000)

# 3. Iniciar conversas entre todos
curl -X POST http://localhost:3000/api/conversations/start-all \
  -H "Content-Type: application/json" \
  -d '{
    "messagesPerConversation": 20,
    "minDelay": 10000,
    "maxDelay": 60000,
    "includeVoice": true,
    "includeImages": true
  }'

# Resultado: 10 conversas simultâneas (5 chips × 4 conversas cada)
```

### Cenário 2: Maturação Gradual de Chip Novo

```bash
# Dia 1-3: Conversas curtas
curl -X POST http://localhost:3000/api/conversations/start-all \
  -H "Content-Type: application/json" \
  -d '{
    "messagesPerConversation": 5,
    "minDelay": 30000,
    "maxDelay": 120000,
    "includeVoice": false,
    "includeImages": false
  }'

# Dia 4-7: Adicionar variedade
curl -X POST http://localhost:3000/api/conversations/start-all \
  -H "Content-Type: application/json" \
  -d '{
    "messagesPerConversation": 10,
    "minDelay": 20000,
    "maxDelay": 60000,
    "includeVoice": true,
    "includeImages": false
  }'

# Dia 8+: Atividade normal
curl -X POST http://localhost:3000/api/conversations/start-all \
  -H "Content-Type: application/json" \
  -d '{
    "messagesPerConversation": 15,
    "minDelay": 10000,
    "maxDelay": 40000,
    "includeVoice": true,
    "includeImages": true
  }'
```

### Cenário 3: Teste de Mídia

```bash
# Gerar 5 imagens diferentes
for context in "paisagem" "comida" "animais" "natureza" "pessoas"; do
  curl -X POST http://localhost:3000/api/media/generate-image \
    -H "Content-Type: application/json" \
    -d "{\"context\": \"$context\"}"
done

# Gerar 5 áudios diferentes
for context in "saudação" "pergunta" "resposta" "comentário" "despedida"; do
  curl -X POST http://localhost:3000/api/media/generate-audio \
    -H "Content-Type: application/json" \
    -d "{\"context\": \"$context\"}"
done
```

---

## 📊 Monitoramento em JavaScript

```javascript
// Conectar ao WebSocket
const socket = io('http://localhost:3000');

// Escutar eventos
socket.on('qr', (data) => {
  console.log('QR Code:', data.sessionId);
});

socket.on('session_ready', (data) => {
  console.log('Sessão conectada:', data.phoneNumber);
});

socket.on('message_received', (data) => {
  console.log('Mensagem recebida:', data);
});

// Solicitar atualização
socket.emit('request_session_update', 'session-id');
```

---

## 🔄 Automação com Node.js

```javascript
const axios = require('axios');

const API_URL = 'http://localhost:3000/api';

async function automateMaturation() {
  // 1. Criar sessão
  const session = await axios.post(`${API_URL}/sessions`, {
    name: 'Auto Chip'
  });
  
  const sessionId = session.data.sessionId;
  console.log('Sessão criada:', sessionId);
  
  // 2. Aguardar conexão (escanear QR manualmente)
  await new Promise(resolve => setTimeout(resolve, 30000));
  
  // 3. Adicionar contatos
  const contacts = [
    { number: '5511999999999', name: 'Contato 1' },
    { number: '5511888888888', name: 'Contato 2' }
  ];
  
  for (const contact of contacts) {
    await axios.post(`${API_URL}/sessions/${sessionId}/contacts`, contact);
    console.log('Contato adicionado:', contact.name);
  }
  
  // 4. Iniciar maturação
  await axios.post(`${API_URL}/sessions/${sessionId}/maturation/start`, {
    messagesPerDay: 15,
    voiceMessagesPerDay: 2,
    imageMessagesPerDay: 1,
    workingHoursStart: 9,
    workingHoursEnd: 21
  });
  
  console.log('Maturação iniciada!');
}

// Executar
automateMaturation();
```

---

## 🎯 Testes de Integração

```bash
# 1. Verificar se servidor está rodando
curl http://localhost:3000/api/sessions

# 2. Criar sessão de teste
curl -X POST http://localhost:3000/api/sessions \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Session"}'

# 3. Verificar se foi criada
curl http://localhost:3000/api/sessions

# 4. Testar geração de mídia
curl -X POST http://localhost:3000/api/media/generate-image \
  -d '{"context": "test"}'

# 5. Verificar stats
curl http://localhost:3000/api/media/stats
```

---

## 💡 Dicas de Teste

1. **Teste Local Primeiro**: Use 1-2 números para validar funcionalidade
2. **Monitore Logs**: Acompanhe `npm start` para ver atividade
3. **Use Postman**: Mais fácil que curl para testes complexos
4. **WebSocket**: Abra navegador para ver updates em tempo real
5. **Gradual**: Não inicie 100 conversas de uma vez

---

## 🚨 Troubleshooting API

```bash
# Erro 400: Dados inválidos
# Verifique JSON e campos obrigatórios

# Erro 404: Sessão não encontrada
# Use GET /api/sessions para ver IDs válidos

# Erro 500: Erro interno
# Veja logs do servidor (npm start)

# Timeout: Operação demorada
# Normal para geração de mídia, aguarde até 30s
```

---

## 📚 Referência Rápida

| Endpoint | Método | Descrição |
|----------|--------|-----------|
| `/api/sessions` | GET | Lista todas sessões |
| `/api/sessions` | POST | Cria nova sessão |
| `/api/sessions/:id` | DELETE | Remove sessão |
| `/api/sessions/:id/contacts` | POST | Adiciona contato |
| `/api/sessions/:id/maturation/start` | POST | Inicia maturação |
| `/api/conversations/start` | POST | Inicia conversa (2) |
| `/api/conversations/start-all` | POST | Inicia todas conversas |
| `/api/conversations` | GET | Lista conversas |
| `/api/conversations/:id/stop` | POST | Para conversa |
| `/api/media/generate-image` | POST | Gera imagem |
| `/api/media/generate-audio` | POST | Gera áudio |

---

**Pronto para testar e automatizar! 🚀**
