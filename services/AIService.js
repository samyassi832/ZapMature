const axios = require('axios');

class AIService {
    constructor(apiKey = null) {
        this.apiKey = apiKey || process.env.GEMINI_API_KEY;
        this.baseURL = 'https://generativelanguage.googleapis.com/v1beta';
    }

    // Generate natural conversation message
    async generateConversationMessage(context, previousMessages = []) {
        if (!this.apiKey) {
            // Fallback to templates if no API key
            return this.generateFallbackMessage(context);
        }

        try {
            const prompt = this.buildConversationPrompt(context, previousMessages);

            const response = await axios.post(
                `${this.baseURL}/models/gemini-pro:generateContent?key=${this.apiKey}`,
                {
                    contents: [{
                        parts: [{
                            text: prompt
                        }]
                    }],
                    generationConfig: {
                        temperature: 0.9,
                        topK: 40,
                        topP: 0.95,
                        maxOutputTokens: 150,
                    }
                }
            );

            const text = response.data.candidates[0].content.parts[0].text;
            return this.cleanMessage(text);
        } catch (error) {
            console.error('Error generating message with AI:', error.message);
            return this.generateFallbackMessage(context);
        }
    }

    // Generate image prompt and description
    async generateImagePrompt(context) {
        if (!this.apiKey) {
            return {
                prompt: 'A beautiful landscape with mountains and sunset',
                description: 'Paisagem bonita'
            };
        }

        try {
            const prompt = `Gere uma descrição curta (máximo 10 palavras) em português de uma imagem que seria natural enviar em uma conversa casual do WhatsApp sobre: ${context}. 
      
      Responda apenas com a descrição, sem explicações adicionais.`;

            const response = await axios.post(
                `${this.baseURL}/models/gemini-pro:generateContent?key=${this.apiKey}`,
                {
                    contents: [{
                        parts: [{
                            text: prompt
                        }]
                    }],
                    generationConfig: {
                        temperature: 0.8,
                        maxOutputTokens: 50,
                    }
                }
            );

            const description = response.data.candidates[0].content.parts[0].text.trim();

            return {
                prompt: description,
                description: description
            };
        } catch (error) {
            console.error('Error generating image prompt:', error.message);
            return {
                prompt: 'A casual photo for WhatsApp',
                description: 'Foto casual'
            };
        }
    }

    // Generate natural audio script
    async generateAudioScript(context) {
        if (!this.apiKey) {
            return this.generateFallbackAudioScript();
        }

        try {
            const prompt = `Gere uma frase curta e natural (máximo 15 palavras) em português brasileiro que alguém diria em uma mensagem de áudio casual do WhatsApp sobre: ${context}.
      
      Deve soar natural, como uma pessoa falando casualmente. Sem pontuação excessiva.
      Responda apenas com a frase, sem aspas ou explicações.`;

            const response = await axios.post(
                `${this.baseURL}/models/gemini-pro:generateContent?key=${this.apiKey}`,
                {
                    contents: [{
                        parts: [{
                            text: prompt
                        }]
                    }],
                    generationConfig: {
                        temperature: 0.9,
                        maxOutputTokens: 100,
                    }
                }
            );

            return response.data.candidates[0].content.parts[0].text.trim();
        } catch (error) {
            console.error('Error generating audio script:', error.message);
            return this.generateFallbackAudioScript();
        }
    }

    // Generate conversation topic
    async generateConversationTopic() {
        const topics = [
            'o final de semana',
            'o trabalho',
            'o clima hoje',
            'algo interessante que aconteceu',
            'algum hobby ou interesse',
            'planos para os próximos dias',
            'alguma série ou filme',
            'esportes',
            'comida favorita',
            'viagens'
        ];

        return topics[Math.floor(Math.random() * topics.length)];
    }

    // Helper: Build conversation prompt
    buildConversationPrompt(context, previousMessages) {
        let prompt = `Você está tendo uma conversa casual no WhatsApp. Gere UMA mensagem curta e natural em português brasileiro.

Contexto: ${context}

`;

        if (previousMessages.length > 0) {
            prompt += 'Mensagens anteriores:\n';
            previousMessages.slice(-5).forEach(msg => {
                prompt += `- ${msg}\n`;
            });
            prompt += '\n';
        }

        prompt += `Regras:
- Responda com apenas UMA mensagem curta (máximo 20 palavras)
- Use linguagem casual e natural do WhatsApp
- Pode usar emojis ocasionalmente (mas não exagere)
- Não use formatação markdown
- Seja amigável e natural
- Responda apenas com a mensagem, sem aspas ou explicações

Mensagem:`;

        return prompt;
    }

    // Clean generated message
    cleanMessage(text) {
        return text
            .replace(/^["']|["']$/g, '') // Remove quotes
            .replace(/^\*\*|\*\*$/g, '') // Remove markdown bold
            .replace(/^Mensagem:\s*/i, '') // Remove "Mensagem:" prefix
            .trim();
    }

    // Fallback message generation
    generateFallbackMessage(context) {
        const templates = {
            greeting: [
                'Oi! Tudo bem?',
                'Olá! Como vai?',
                'E aí, beleza?',
                'Opa! Tudo certo?'
            ],
            response: [
                'Sim, com certeza!',
                'Que legal!',
                'Entendi!',
                'Verdade!',
                'Concordo!'
            ],
            question: [
                'E você, como está?',
                'Tudo tranquilo aí?',
                'Como foi seu dia?',
                'Fez algo legal hoje?'
            ],
            casual: [
                'Nossa, que massa!',
                'Sério? Não sabia!',
                'Interessante!',
                'Que bacana!',
                'Legal isso!'
            ]
        };

        const category = Object.keys(templates)[Math.floor(Math.random() * Object.keys(templates).length)];
        const messages = templates[category];
        return messages[Math.floor(Math.random() * messages.length)];
    }

    // Fallback audio script
    generateFallbackAudioScript() {
        const scripts = [
            'Oi, tudo bem? Só passando pra dar um alô',
            'E aí, beleza? Tá fazendo o quê?',
            'Cara, você não vai acreditar no que aconteceu',
            'Então, sobre aquilo que a gente conversou',
            'Opa, só confirmando aqui, tá tudo certo?'
        ];

        return scripts[Math.floor(Math.random() * scripts.length)];
    }

    // Check if API is configured
    isConfigured() {
        return !!this.apiKey;
    }
}

module.exports = AIService;
