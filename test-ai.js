// Test AI Configuration
require('dotenv').config();
const AIService = require('./services/AIService');

async function testAI() {
    const aiService = new AIService();

    console.log('\n🤖 Testando configuração da IA...\n');

    // Verificar se está configurado
    if (!aiService.isConfigured()) {
        console.log('❌ GEMINI_API_KEY não encontrada!');
        console.log('📝 Configure no arquivo .env');
        console.log('🔑 Obtenha sua chave: https://makersuite.google.com/app/apikey\n');
        return;
    }

    console.log('✅ API Key configurada!\n');

    try {
        // Testar geração de mensagem
        console.log('📝 Testando geração de mensagem...');
        const message = await aiService.generateConversationMessage('conversa casual', []);
        console.log('✅ Mensagem gerada:', message);
        console.log('');

        // Testar geração de prompt de imagem
        console.log('🖼️ Testando geração de prompt de imagem...');
        const imagePrompt = await aiService.generateImagePrompt('paisagem bonita');
        console.log('✅ Prompt gerado:', imagePrompt.description);
        console.log('');

        // Testar geração de script de áudio
        console.log('🎤 Testando geração de script de áudio...');
        const audioScript = await aiService.generateAudioScript('saudação');
        console.log('✅ Script gerado:', audioScript);
        console.log('');

        console.log('🎉 Todos os testes passaram! IA funcionando perfeitamente!\n');

    } catch (error) {
        console.error('❌ Erro ao testar IA:', error.message);
        console.log('\n💡 Verifique se:');
        console.log('   1. A chave da API está correta');
        console.log('   2. Você tem internet ativa');
        console.log('   3. A API do Gemini está funcionando\n');
    }
}

testAI();
