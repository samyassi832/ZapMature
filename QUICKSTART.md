# 🚀 Guia de Início Rápido - ZapMature

## Instalação em 3 Passos

### 1️⃣ Instalar Dependências
```bash
npm install
```

### 2️⃣ Configurar API da IA (Opcional mas Recomendado)

Para conversas naturais com IA, configure a chave da API Gemini:

1. Obtenha sua chave gratuita em: https://makersuite.google.com/app/apikey
2. Copie o arquivo `.env.example` para `.env`
3. Adicione sua chave:
```env
GEMINI_API_KEY=sua_chave_aqui
```

**Nota**: Mesmo sem API key, o sistema funciona com templates pré-definidos.

### 3️⃣ Iniciar o Sistema
```bash
npm start
```

Acesse: **http://localhost:3000**

---

## 📱 Criar Primeira Sessão

1. Clique em **"➕ Nova Sessão"**
2. Digite um nome (ex: "Chip 1")
3. Escaneie o QR Code com seu WhatsApp
4. Aguarde a conexão ✅

---

## 🤖 Iniciar Conversas com IA

### Opção 1: Conversas Automáticas entre Números

1. Conecte pelo menos 2 números diferentes
2. Clique em **"🚀 Iniciar Conversações"** na seção de conversações
3. Os números começarão a conversar entre si automaticamente!

**O que acontece:**
- ✅ IA gera conversas naturais em português
- ✅ Troca de mensagens, áudios e imagens
- ✅ Delays aleatórios simulando digitação
- ✅ Contextos coerentes entre mensagens

### Opção 2: Maturação com Contatos

1. Na sessão conectada, clique em **"➕ Contato"**
2. Adicione números externos (amigos, outros chips, etc.)
3. Clique em **"🚀 Maturar"**
4. Configure os parâmetros e inicie

---

## ⚙️ Configurações Importantes

### Parâmetros de Conversação
```javascript
{
  messagesPerConversation: 10,  // Mensagens por conversa
  minDelay: 5000,                // 5 segundos entre msgs
  maxDelay: 30000,               // 30 segundos no máximo
  includeVoice: true,            // Incluir áudios
  includeImages: true,           // Incluir imagens
  voiceProbability: 0.15,        // 15% de chance de áudio
  imageProbability: 0.1          // 10% de chance de imagem
}
```

### Parâmetros de Maturação
```javascript
{
  messagesPerDay: 20,            // Msgs de texto/dia
  voiceMessagesPerDay: 3,        // Áudios/dia
  imageMessagesPerDay: 2,        // Imagens/dia
  workingHoursStart: 8,          // Início (8h)
  workingHoursEnd: 22            // Término (22h)
}
```

---

## 🎨 Gerando Mídia com IA

### Imagens Automáticas
O sistema gera imagens automaticamente usando:
- **Pollinations AI** (API gratuita)
- Prompts contextuais gerados pela IA
- Imagens realistas para conversas

### Áudios Automáticos
Mensagens de voz são criadas com:
- **Google TTS** (Text-to-Speech)
- Voz em português brasileiro
- Scripts naturais gerados pela IA

---

## 📊 Monitoramento

### Dashboard em Tempo Real
- 📱 Total de sessões conectadas
- ✅ Números ativos
- 🔄 Processos de maturação ativos
- 💬 Total de mensagens enviadas

### Detalhes de Sessão
Clique em **"📊 Detalhes"** para ver:
- Lista de contatos
- Histórico de mensagens
- Registro de atividades
- Estatísticas de maturação

### Conversações Ativas
Acompanhe em tempo real:
- Quais números estão conversando
- Progresso de cada conversa
- Assunto da conversação
- Quantidade de mensagens trocadas

---

## 🔒 Segurança e Boas Práticas

### ✅ Recomendações
1. **Não exagere**: Não envie centenas de mensagens por dia
2. **Varie os contatos**: Converse com pessoas diferentes
3. **Respeite horários**: Mantenha horário comercial ativado
4. **Use delays**: Mantenha delays realistas (5-30 segundos)
5. **Aguarde maturação**: Deixe o chip "esquentar" por alguns dias

### ⚠️ Limites do WhatsApp
- **Novos números**: Máximo 10-15 msgs/dia nos primeiros dias
- **Números antigos**: Até 50-100 msgs/dia após maturação
- **Conteúdo**: Varie o tipo de mensagem (texto, voz, imagem)
- **Grupos**: Comece devagar com 2-3 mensagens em grupos

### 🛡️ Evite Bloqueios
- ❌ Não envie spam ou mensagens repetidas
- ❌ Não adicione muitos contatos de uma vez
- ❌ Não use o mesmo número em múltiplos dispositivos
- ✅ Mantenha conversas naturais e contextuais
- ✅ Aguarde respostas antes de continuar

---

## 🚨 Solução Rápida de Problemas

### QR Code não aparece
```bash
# Reinstalar dependências
npm install

# Limpar sessões
rm -rf sessions/
rm -rf .wwebjs_auth/
```

### Conversas não iniciam
1. Verifique se tem 2+ números conectados
2. Confirme que GEMINI_API_KEY está configurada (opcional)
3. Veja os logs do servidor para erros

### Imagens/Áudios não são gerados
- Sem API key: Sistema usa fallback (menos variado)
- Com API key: Imagens e áudios são gerados automaticamente
- Verifique conexão com internet

### Sessão desconecta
```bash
# Apagar dados da sessão específica
rm -rf sessions/session-[ID]/
```

---

## 🎯 Casos de Uso

### 1. Maturar Chip Novo
```
Dia 1-3:   5-10 mensagens/dia com contatos próximos
Dia 4-7:   10-20 mensagens/dia, adicionar áudios
Dia 8-14:  20-30 mensagens/dia, incluir imagens
Dia 15+:   Chip maturado, use normalmente
```

### 2. Conversas entre Múltiplos Chips
```
- Conecte 3-5 números diferentes
- Inicie conversações automáticas
- Deixe rodando por 2-3 horas/dia
- Números conversarão naturalmente entre si
```

### 3. Testes de Número
```
- Adicione 1-2 contatos de teste
- Configure 5 msgs/dia
- Monitore se há bloqueios
- Aumente gradualmente
```

---

## 📈 Níveis de Maturação

### Nível 0-10: Chip Novo 🌱
- Mensagens simples
- Poucos contatos
- Delays longos (30s-1min)

### Nível 11-50: Aquecendo 🔥
- Variedade de mensagens
- Conversas mais longas
- Delays médios (10-30s)

### Nível 51-100: Maturando ⭐
- Todos os tipos de mídia
- Múltiplos contatos
- Delays naturais (5-15s)

### Nível 100+: Chip Maduro 💎
- Uso livre
- Sem restrições
- Comportamento normal

---

## 🆘 Suporte

### Logs do Sistema
```bash
# Ver logs em tempo real
npm start

# Os logs mostram:
# - Conexões de sessões
# - Mensagens enviadas
# - Conversas iniciadas
# - Erros detalhados
```

### Arquivos Importantes
- `zapmature.db` - Banco de dados (faça backup!)
- `sessions/` - Dados de autenticação WhatsApp
- `media/` - Imagens e áudios gerados

---

## 💡 Dicas Pro

1. **Use IA**: Configure GEMINI_API_KEY para conversas mais naturais
2. **Múltiplos Números**: Quanto mais números, melhor a maturação
3. **Monitore**: Acompanhe o dashboard regularmente
4. **Backup**: Salve o arquivo `zapmature.db` periodicamente
5. **Gradual**: Aumente a atividade aos poucos
6. **Realista**: Simule comportamento humano real

---

## 🎉 Pronto!

Agora você tem um sistema completo de maturação com:
- ✅ IA para conversas naturais
- ✅ Geração automática de mídia
- ✅ Conversas entre números
- ✅ Maturação inteligente
- ✅ Monitoramento em tempo real

**Bom proveito! 🚀**
