const { HfInference } = require('@huggingface/inference');
const { CohereClient } = require('cohere-ai');
const Replicate = require('replicate');
const Anthropic = require('@anthropic-ai/sdk');

class EnhancedAIService {
    constructor() {
        // Initialize Hugging Face
        this.huggingface = process.env.HUGGINGFACE_API_KEY ? 
            new HfInference(process.env.HUGGINGFACE_API_KEY) : null;
        
        // Initialize Cohere
        this.cohere = process.env.COHERE_API_KEY ? 
            new CohereClient({ token: process.env.COHERE_API_KEY }) : null;
        
        // Initialize Replicate
        this.replicate = process.env.REPLICATE_API_TOKEN ? 
            new Replicate({ auth: process.env.REPLICATE_API_TOKEN }) : null;
        
        // Initialize Anthropic Claude
        this.anthropic = process.env.ANTHROPIC_API_KEY ? 
            new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY }) : null;
        
        console.log('🤖 Enhanced AI Service initialized with multiple platforms');
    }

    async generateMarketingContent(industry, contentType, platform = 'auto') {
        const results = [];
        
        // Try multiple AI platforms for best results
        const platforms = this.getAvailablePlatforms(platform);
        
        for (const aiPlatform of platforms) {
            try {
                const content = await this.generateWithPlatform(aiPlatform, industry, contentType);
                if (content) {
                    results.push({
                        platform: aiPlatform,
                        content: content,
                        confidence: this.calculateConfidence(aiPlatform, content)
                    });
                }
            } catch (error) {
                console.log(`❌ ${aiPlatform} failed: ${error.message}`);
            }
        }
        
        // Return the best result
        if (results.length > 0) {
            const best = results.sort((a, b) => b.confidence - a.confidence)[0];
            return {
                success: true,
                content: best.content,
                platform: best.platform,
                alternatives: results.slice(1, 3), // Top 3 alternatives
                industry: industry,
                contentType: contentType
            };
        }
        
        return this.getFallbackContent(industry, contentType);
    }

    async generateOptimizedAdCopy(industry, targetAudience, platform = 'auto') {
        const prompt = `Create highly converting ad copy for ${industry} targeting ${targetAudience}. Focus on diesel fuel supply benefits, reliability, and competitive pricing. Include strong call-to-action.`;
        
        return await this.generateMarketingContent(industry, 'ad_copy', platform);
    }

    async generatePersonalizedEmail(leadData, campaignType) {
        const industry = leadData.industry || 'general';
        const prompt = `Generate personalized email for ${leadData.firstName} at ${leadData.company} in ${industry} industry. Position: ${leadData.position}. Campaign: ${campaignType}. Focus on diesel fuel solutions.`;
        
        return await this.generateMarketingContent(industry, 'personalized_email');
    }

    async generateSocialMediaCampaign(industry, platforms = ['facebook', 'twitter', 'linkedin']) {
        const campaign = {
            industry: industry,
            platforms: platforms,
            posts: []
        };
        
        for (const platform of platforms) {
            const result = await this.generateMarketingContent(industry, `social_${platform}`);
            if (result.success) {
                campaign.posts.push({
                    platform: platform,
                    content: result.content,
                    aiPlatform: result.platform,
                    hashtags: this.generateHashtags(industry, platform)
                });
            }
        }
        
        return {
            success: true,
            campaign: campaign,
            generatedAt: new Date().toISOString()
        };
    }

    async generateIndustryInsights(industry) {
        const insights = [];
        
        // Get insights from multiple platforms
        const platforms = this.getAvailablePlatforms('auto');
        
        for (const platform of platforms.slice(0, 3)) { // Use top 3 platforms
            try {
                const insight = await this.generateInsightWithPlatform(platform, industry);
                if (insight) {
                    insights.push({
                        platform: platform,
                        insight: insight,
                        type: this.categorizeInsight(insight)
                    });
                }
            } catch (error) {
                console.log(`❌ Insight generation failed for ${platform}: ${error.message}`);
            }
        }
        
        return {
            success: true,
            industry: industry,
            insights: insights,
            summary: this.summarizeInsights(insights)
        };
    }

    async generateConversionOptimization(campaignData) {
        const prompt = `Analyze this campaign data and provide optimization suggestions: ${JSON.stringify(campaignData)}. Focus on improving click-through rates and conversions for diesel fuel marketing.`;
        
        const platforms = this.getAvailablePlatforms('auto');
        
        for (const platform of platforms) {
            try {
                const optimization = await this.generateOptimizationWithPlatform(platform, campaignData);
                if (optimization) {
                    return {
                        success: true,
                        platform: platform,
                        optimizations: optimization,
                        priority: this.calculateOptimizationPriority(optimization)
                    };
                }
            } catch (error) {
                console.log(`❌ Optimization failed for ${platform}: ${error.message}`);
            }
        }
        
        return this.getFallbackOptimization();
    }

    // Private methods
    getAvailablePlatforms(preferred = 'auto') {
        const platforms = [];
        
        if (this.anthropic) platforms.push('anthropic');
        if (this.huggingface) platforms.push('huggingface');
        if (this.cohere) platforms.push('cohere');
        if (this.replicate) platforms.push('replicate');
        
        return platforms;
    }

    async generateWithPlatform(platform, industry, contentType) {
        const prompts = this.getPrompts(industry, contentType);
        
        switch (platform) {
            case 'anthropic':
                return await this.generateWithAnthropic(prompts.main);
            case 'huggingface':
                return await this.generateWithHuggingFace(prompts.main);
            case 'cohere':
                return await this.generateWithCohere(prompts.main);
            case 'replicate':
                return await this.generateWithReplicate(prompts.main);
            default:
                throw new Error(`Unknown platform: ${platform}`);
        }
    }

    async generateWithAnthropic(prompt) {
        if (!this.anthropic) throw new Error('Anthropic not configured');
        
        const message = await this.anthropic.messages.create({
            model: "claude-3-haiku-20240307",
            max_tokens: 300,
            messages: [{ role: "user", content: prompt }]
        });
        
        return message.content[0].text;
    }

    async generateWithHuggingFace(prompt) {
        if (!this.huggingface) throw new Error('Hugging Face not configured');
        
        try {
            const response = await this.huggingface.textGeneration({
                model: 'microsoft/DialoGPT-medium',
                inputs: prompt,
                parameters: { max_new_tokens: 250 }
            });
            
            return response.generated_text;
        } catch (error) {
            // Fallback to a simpler model
            const response = await this.huggingface.textGeneration({
                model: 'facebook/bart-large-cnn',
                inputs: prompt,
                parameters: { max_new_tokens: 200 }
            });
            
            return response.generated_text;
        }
    }

    async generateWithCohere(prompt) {
        if (!this.cohere) throw new Error('Cohere not configured');
        
        const response = await this.cohere.generate({
            model: 'command',
            prompt: prompt,
            max_tokens: 300,
            temperature: 0.7
        });
        
        return response.generations[0].text;
    }

    async generateWithReplicate(prompt) {
        if (!this.replicate) throw new Error('Replicate not configured');
        
        const output = await this.replicate.run(
            "meta/meta-llama-3-8b-instruct",
            {
                input: {
                    prompt: prompt,
                    max_new_tokens: 250,
                    temperature: 0.7
                }
            }
        );
        
        return output.join('');
    }

    getPrompts(industry, contentType) {
        const baseContext = `Premium diesel fuel supply for ${industry} industry. Reliable delivery, competitive rates, 24/7 support.`;
        
        const prompts = {
            social: `${baseContext} Create engaging social media post with hashtags. Focus on reliability and cost savings.`,
            ad_copy: `${baseContext} Create compelling ad copy with strong call-to-action. Emphasize quality and service.`,
            email: `${baseContext} Write professional email highlighting benefits for ${industry} businesses.`,
            blog: `${baseContext} Create blog post title and outline about diesel fuel solutions for ${industry}.`,
            landing_page: `${baseContext} Write landing page headline and key benefits for ${industry} clients.`
        };
        
        return {
            main: prompts[contentType] || prompts.social,
            context: baseContext
        };
    }

    calculateConfidence(platform, content) {
        // Simple confidence scoring based on platform and content quality
        const platformScores = {
            'anthropic': 0.95,
            'cohere': 0.90,
            'huggingface': 0.85,
            'replicate': 0.88
        };
        
        const contentScore = this.assessContentQuality(content);
        
        return (platformScores[platform] || 0.8) * contentScore;
    }

    assessContentQuality(content) {
        if (!content || content.length < 50) return 0.5;
        if (content.length > 500) return 0.7;
        
        // Check for marketing keywords
        const keywords = ['premium', 'reliable', 'delivery', 'competitive', 'diesel', 'fuel'];
        const foundKeywords = keywords.filter(keyword => 
            content.toLowerCase().includes(keyword.toLowerCase())
        ).length;
        
        return Math.min(1.0, 0.6 + (foundKeywords * 0.1));
    }

    generateHashtags(industry, platform) {
        const baseTags = ['#DieselFuel', '#FuelSupply', '#Malaysia'];
        const industryTags = {
            'factories': ['#Manufacturing', '#Factory', '#Industrial'],
            'construction': ['#Construction', '#Building', '#Contractor'],
            'agriculture': ['#Agriculture', '#Farming', '#Estate'],
            'marine': ['#Marine', '#Shipping', '#Port'],
            'logistics': ['#Logistics', '#Transport', '#Fleet']
        };
        
        return [...baseTags, ...(industryTags[industry] || [])].slice(0, 5);
    }

    getFallbackContent(industry, contentType) {
        const fallbacks = {
            social: `Premium diesel fuel supply for ${industry} industry. Reliable delivery, competitive rates. Contact us today! #DieselFuel #${industry}`,
            ad_copy: `High-quality diesel fuel for ${industry} businesses. Unmatched reliability and service. Get your quote today!`,
            email: `Subject: Premium Diesel Fuel Solutions for Your ${industry} Business\n\nWe offer reliable diesel fuel supply with competitive pricing and exceptional service.`,
            blog: `Top Diesel Fuel Solutions for ${industry} Industry - Complete Guide`,
            landing_page: `Your Trusted Diesel Fuel Partner for ${industry} Industry`
        };
        
        return {
            success: true,
            content: fallbacks[contentType] || fallbacks.social,
            platform: 'fallback',
            industry: industry,
            contentType: contentType
        };
    }

    async testAllPlatforms() {
        const results = {};
        const platforms = this.getAvailablePlatforms();
        
        for (const platform of platforms) {
            try {
                const test = await this.generateWithPlatform(platform, 'factories', 'social');
                results[platform] = {
                    success: true,
                    sample: test.substring(0, 100) + '...',
                    status: '✅ Working'
                };
            } catch (error) {
                results[platform] = {
                    success: false,
                    error: error.message,
                    status: '❌ Failed'
                };
            }
        }
        
        return results;
    }
}

module.exports = EnhancedAIService;
