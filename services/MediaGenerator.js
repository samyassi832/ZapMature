const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class MediaGenerator {
    constructor(aiService) {
        this.aiService = aiService;
        this.mediaDir = path.join(__dirname, '..', 'media');
        this.ensureDirectories();
    }

    ensureDirectories() {
        ['images', 'audio'].forEach(dir => {
            const fullPath = path.join(this.mediaDir, dir);
            if (!fs.existsSync(fullPath)) {
                fs.mkdirSync(fullPath, { recursive: true });
            }
        });
    }

    // Generate image using AI
    async generateImage(context = 'casual scene') {
        try {
            // Get image prompt from AI
            const { prompt, description } = await this.aiService.generateImagePrompt(context);

            console.log(`🎨 Generating image: ${description}`);

            // Use Pollinations AI (free API) for image generation
            const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=800&height=600&nologo=true`;

            const response = await axios.get(imageUrl, {
                responseType: 'arraybuffer',
                timeout: 30000
            });

            const filename = `${uuidv4()}.jpg`;
            const filepath = path.join(this.mediaDir, 'images', filename);

            fs.writeFileSync(filepath, response.data);

            console.log(`✅ Image generated: ${filename}`);

            return {
                path: filepath,
                description: description
            };
        } catch (error) {
            console.error('Error generating image:', error.message);

            // Return a placeholder or existing image
            return this.getRandomExistingImage();
        }
    }

    // Generate audio using TTS
    async generateAudio(context = 'greeting') {
        try {
            // Get script from AI
            const script = await this.aiService.generateAudioScript(context);

            console.log(`🎤 Generating audio: "${script}"`);

            // Use Google TTS API (free tier)
            const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(script)}&tl=pt-BR&client=tw-ob`;

            const response = await axios.get(ttsUrl, {
                responseType: 'arraybuffer',
                headers: {
                    'User-Agent': 'Mozilla/5.0'
                },
                timeout: 15000
            });

            const filename = `${uuidv4()}.mp3`;
            const filepath = path.join(this.mediaDir, 'audio', filename);

            fs.writeFileSync(filepath, response.data);

            console.log(`✅ Audio generated: ${filename}`);

            return {
                path: filepath,
                script: script
            };
        } catch (error) {
            console.error('Error generating audio:', error.message);

            // Return existing audio or null
            return this.getRandomExistingAudio();
        }
    }

    // Get random existing image
    getRandomExistingImage() {
        const imagesDir = path.join(this.mediaDir, 'images');

        if (!fs.existsSync(imagesDir)) {
            return null;
        }

        const images = fs.readdirSync(imagesDir).filter(f =>
            f.endsWith('.jpg') || f.endsWith('.png') || f.endsWith('.jpeg')
        );

        if (images.length === 0) {
            return null;
        }

        const randomImage = images[Math.floor(Math.random() * images.length)];

        return {
            path: path.join(imagesDir, randomImage),
            description: 'Image from library'
        };
    }

    // Get random existing audio
    getRandomExistingAudio() {
        const audioDir = path.join(this.mediaDir, 'audio');

        if (!fs.existsSync(audioDir)) {
            return null;
        }

        const audios = fs.readdirSync(audioDir).filter(f =>
            f.endsWith('.mp3') || f.endsWith('.ogg') || f.endsWith('.wav')
        );

        if (audios.length === 0) {
            return null;
        }

        const randomAudio = audios[Math.floor(Math.random() * audios.length)];

        return {
            path: path.join(audioDir, randomAudio),
            script: 'Audio from library'
        };
    }

    // Create a simple placeholder image (colored square with text)
    async createPlaceholderImage(text) {
        try {
            // Use a simple placeholder service
            const colors = ['FF6B6B', '4ECDC4', '45B7D1', 'FFA07A', '98D8C8', 'F7DC6F'];
            const color = colors[Math.floor(Math.random() * colors.length)];

            const url = `https://via.placeholder.com/800x600/${color}/FFFFFF?text=${encodeURIComponent(text)}`;

            const response = await axios.get(url, {
                responseType: 'arraybuffer',
                timeout: 10000
            });

            const filename = `placeholder_${uuidv4()}.jpg`;
            const filepath = path.join(this.mediaDir, 'images', filename);

            fs.writeFileSync(filepath, response.data);

            return {
                path: filepath,
                description: text
            };
        } catch (error) {
            console.error('Error creating placeholder:', error.message);
            return null;
        }
    }

    // Clean old media files (keep only last 100 of each type)
    cleanOldMedia() {
        ['images', 'audio'].forEach(type => {
            const dir = path.join(this.mediaDir, type);

            if (!fs.existsSync(dir)) return;

            const files = fs.readdirSync(dir)
                .map(file => ({
                    name: file,
                    path: path.join(dir, file),
                    time: fs.statSync(path.join(dir, file)).mtime.getTime()
                }))
                .sort((a, b) => b.time - a.time);

            // Keep only the 100 most recent files
            if (files.length > 100) {
                files.slice(100).forEach(file => {
                    try {
                        fs.unlinkSync(file.path);
                        console.log(`🗑️ Deleted old ${type} file: ${file.name}`);
                    } catch (error) {
                        console.error(`Error deleting file ${file.name}:`, error.message);
                    }
                });
            }
        });
    }

    // Get media statistics
    getMediaStats() {
        const stats = {
            images: 0,
            audio: 0
        };

        ['images', 'audio'].forEach(type => {
            const dir = path.join(this.mediaDir, type);
            if (fs.existsSync(dir)) {
                stats[type] = fs.readdirSync(dir).length;
            }
        });

        return stats;
    }
}

module.exports = MediaGenerator;
