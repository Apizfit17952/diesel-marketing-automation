const OpenAI = require('openai');

class OpenAIService {
    constructor() {
        this.apiKey = process.env.OPENAI_API_KEY;
        
        if (this.apiKey) {
            this.client = new OpenAI({
                apiKey: this.apiKey
            });
            console.log('✅ OpenAI service initialized');
        } else {
            console.warn('⚠️  OpenAI API key not found - using fallback mode');
            this.client = null;
        }
    }

    async generateMarketingContent(industry, contentType = 'social') {
        if (!this.client) {
            return this.generateFallbackContent(industry, contentType);
        }

        try {
            const prompts = {
                social: this.getSocialMediaPrompt(industry),
                email: this.getEmailPrompt(industry),
                ad_copy: this.getAdCopyPrompt(industry),
                blog: this.getBlogPrompt(industry),
                landing_page: this.getLandingPagePrompt(industry)
            };

            const prompt = prompts[contentType] || prompts.social;
            
            const response = await this.client.chat.completions.create({
                model: "gpt-3.5-turbo",
                messages: [
                    {
                        role: "system",
                        content: "You are an expert marketing copywriter specializing in B2B industrial fuel supply. Create compelling, professional content that drives conversions."
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                max_tokens: 500,
                temperature: 0.7
            });

            const content = response.choices[0].message.content;
            console.log(`✅ OpenAI generated ${contentType} content for ${industry}`);
            
            return {
                success: true,
                content: content,
                industry: industry,
                contentType: contentType,
                wordCount: content.split(' ').length
            };
        } catch (error) {
            console.error('❌ OpenAI API error:', error.message);
            return this.generateFallbackContent(industry, contentType);
        }
    }

    async generateIndustrySpecificCampaign(industry, targetAudience) {
        if (!this.client) {
            return this.generateFallbackCampaign(industry, targetAudience);
        }

        try {
            const prompt = `
Create a comprehensive marketing campaign for diesel fuel supply targeting ${industry}.

Target Audience: ${targetAudience}
Industry: ${industry}
Product: Premium diesel fuel supply
Business Location: Malaysia

Please generate:
1. Campaign title and slogan
2. Key selling points (3-5)
3. Email subject lines (3 options)
4. Social media posts (Facebook, Twitter, LinkedIn)
5. Ad copy for Google Ads
6. Call-to-action suggestions
7. Campaign duration recommendations
8. Budget allocation suggestions

Make it professional, compelling, and specific to the ${industry} industry in Malaysia.
            `;

            const response = await this.client.chat.completions.create({
                model: "gpt-3.5-turbo",
                messages: [
                    {
                        role: "system",
                        content: "You are a senior marketing strategist with expertise in B2B industrial marketing and fuel supply chains."
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                max_tokens: 1000,
                temperature: 0.6
            });

            const campaign = response.choices[0].message.content;
            console.log(`✅ OpenAI generated campaign for ${industry}`);
            
            return {
                success: true,
                campaign: campaign,
                industry: industry,
                targetAudience: targetAudience,
                generatedAt: new Date().toISOString()
            };
        } catch (error) {
            console.error('❌ OpenAI campaign generation error:', error.message);
            return this.generateFallbackCampaign(industry, targetAudience);
        }
    }

    async optimizeContent(content, objective = 'engagement') {
        if (!this.client) {
            return { success: false, error: 'OpenAI not available', originalContent: content };
        }

        try {
            const prompt = `
Optimize this marketing content for better ${objective}:

Original Content:
"${content}"

Please:
1. Improve clarity and impact
2. Add compelling language
3. Include relevant keywords
4. Optimize for the target audience
5. Maintain professional tone
6. Keep similar length (±20%)

Return only the optimized content without explanations.
            `;

            const response = await this.client.chat.completions.create({
                model: "gpt-3.5-turbo",
                messages: [
                    {
                        role: "system",
                        content: "You are an expert copyeditor specializing in marketing content optimization."
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                max_tokens: 600,
                temperature: 0.5
            });

            const optimizedContent = response.choices[0].message.content.trim();
            
            return {
                success: true,
                originalContent: content,
                optimizedContent: optimizedContent,
                objective: objective,
                improvement: 'AI-optimized for better ' + objective
            };
        } catch (error) {
            console.error('❌ OpenAI content optimization error:', error.message);
            return { success: false, error: error.message, originalContent: content };
        }
    }

    async generatePersonalizedEmail(leadData, campaignType = 'introductory') {
        if (!this.client) {
            return this.generateFallbackEmail(leadData, campaignType);
        }

        try {
            const prompt = `
Generate a personalized email for a diesel fuel supply campaign.

Lead Information:
- Name: ${leadData.firstName || leadData.contactName || 'Valued Customer'}
- Company: ${leadData.company || leadData.businessName || 'Their Company'}
- Industry: ${leadData.industry || 'Industrial'}
- Position: ${leadData.position || leadData.jobTitle || 'Manager'}
- Email: ${leadData.email || 'contact@example.com'}

Campaign Type: ${campaignType}
Business: Diesel Fuel Supply Company in Malaysia
Target: Promote premium diesel fuel supply services

Requirements:
1. Personalized greeting using their name and company
2. Industry-specific benefits and pain points
3. Professional and compelling tone
4. Clear call-to-action
5. 150-200 words
6. Include tracking placeholder: {{trackingUrl}}

Make it feel like it was written specifically for them and their industry.
            `;

            const response = await this.client.chat.completions.create({
                model: "gpt-3.5-turbo",
                messages: [
                    {
                        role: "system",
                        content: "You are an expert B2B email marketer specializing in personalized outreach for industrial fuel supply."
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                max_tokens: 400,
                temperature: 0.7
            });

            const emailContent = response.choices[0].message.content;
            
            return {
                success: true,
                emailContent: emailContent,
                leadData: leadData,
                campaignType: campaignType,
                personalized: true
            };
        } catch (error) {
            console.error('❌ OpenAI email generation error:', error.message);
            return this.generateFallbackEmail(leadData, campaignType);
        }
    }

    async analyzeCampaignPerformance(campaignData, metrics) {
        if (!this.client) {
            return this.generateFallbackAnalysis(campaignData, metrics);
        }

        try {
            const prompt = `
Analyze this diesel fuel marketing campaign performance and provide recommendations:

Campaign Details:
${JSON.stringify(campaignData, null, 2)}

Performance Metrics:
${JSON.stringify(metrics, null, 2)}

Please provide:
1. Overall performance assessment (Excellent/Good/Fair/Poor)
2. Key insights and observations
3. Top 3 strengths
4. Top 3 weaknesses
5. Specific recommendations for improvement
6. Budget optimization suggestions
7. Next steps and action items

Focus on conversion rates, cost-effectiveness, and ROI for B2B industrial fuel supply.
            `;

            const response = await this.client.chat.completions.create({
                model: "gpt-3.5-turbo",
                messages: [
                    {
                        role: "system",
                        content: "You are a marketing analytics expert specializing in B2B industrial campaigns and fuel supply marketing."
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                max_tokens: 800,
                temperature: 0.3
            });

            const analysis = response.choices[0].message.content;
            
            return {
                success: true,
                analysis: analysis,
                campaignData: campaignData,
                metrics: metrics,
                analyzedAt: new Date().toISOString()
            };
        } catch (error) {
            console.error('❌ OpenAI analysis error:', error.message);
            return this.generateFallbackAnalysis(campaignData, metrics);
        }
    }

    async generateSocialMediaVariations(baseContent, platforms = ['facebook', 'twitter', 'linkedin']) {
        if (!this.client) {
            return this.generateFallbackVariations(baseContent, platforms);
        }

        try {
            const prompt = `
Create platform-specific variations of this marketing content:

Base Content:
"${baseContent}"

Platforms: ${platforms.join(', ')}

Requirements:
- Facebook: 150-200 characters, engaging tone, include hashtags
- Twitter: 280 characters max, concise, include hashtags
- LinkedIn: Professional tone, 200-300 characters, business-focused

Product: Premium diesel fuel supply
Target: B2B industrial clients in Malaysia

Return the variations in this format:
Facebook: [content]
Twitter: [content]
LinkedIn: [content]
            `;

            const response = await this.client.chat.completions.create({
                model: "gpt-3.5-turbo",
                messages: [
                    {
                        role: "system",
                        content: "You are a social media marketing expert specializing in B2B industrial content."
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                max_tokens: 500,
                temperature: 0.6
            });

            const variations = response.choices[0].message.content;
            
            return {
                success: true,
                variations: variations,
                baseContent: baseContent,
                platforms: platforms
            };
        } catch (error) {
            console.error('❌ OpenAI variations error:', error.message);
            return this.generateFallbackVariations(baseContent, platforms);
        }
    }

    // Helper methods for prompts
    getSocialMediaPrompt(industry) {
        return `
Create compelling social media content for diesel fuel supply targeting ${industry} industry.

Requirements:
- 150-200 characters
- Professional but engaging tone
- Include relevant hashtags
- Focus on reliability and quality
- Call-to-action for inquiry

Industry: ${industry}
Product: Premium diesel fuel supply
Location: Malaysia
Target: Industrial businesses in ${industry}
        `;
    }

    getEmailPrompt(industry) {
        return `
Create a professional email subject line and preview for diesel fuel supply to ${industry} industry.

Requirements:
- Subject line: Under 50 characters, compelling
- Preview text: Under 100 characters, value-focused
- Address ${industry} specific pain points
- Emphasize reliability and cost-effectiveness
- Professional B2B tone

Industry: ${industry}
Product: Premium diesel fuel supply
Target: Decision makers in ${industry}
        `;
    }

    getAdCopyPrompt(industry) {
        return `
Create Google Ads copy for diesel fuel supply targeting ${industry} industry.

Requirements:
- Headline 1: Under 30 characters
- Headline 2: Under 30 characters  
- Description: Under 90 characters
- Focus on quality, reliability, and service
- Include call-to-action
- Malaysia-focused

Industry: ${industry}
Product: Premium diesel fuel supply
Target: ${industry} businesses in Malaysia
        `;
    }

    getBlogPrompt(industry) {
        return `
Create a blog post outline about diesel fuel supply for ${industry} industry.

Requirements:
- Catchy title
- 5-7 key points
- Industry-specific challenges and solutions
- SEO-friendly keywords
- Professional tone
- 300-400 words total outline

Industry: ${industry}
Topic: Diesel fuel supply solutions
Target: ${industry} professionals
        `;
    }

    getLandingPagePrompt(industry) {
        return `
Create landing page copy for diesel fuel supply targeting ${industry} industry.

Requirements:
- Hero section headline and subheadline
- 3-4 key benefits
- Social proof elements
- Call-to-action section
- Trust indicators
- Professional and persuasive tone

Industry: ${industry}
Product: Premium diesel fuel supply
Target: ${industry} decision makers
Goal: Generate qualified leads
        `;
    }

    // Fallback methods
    generateFallbackContent(industry, contentType) {
        const fallbackContent = {
            social: `Premium diesel fuel supply for ${industry} industry. Reliable delivery, competitive rates. Contact us today! #DieselFuel #${industry} #Malaysia`,
            email: `Subject: Reliable Diesel Fuel Supply for Your ${industry} Business\n\nWe provide premium diesel fuel with reliable delivery to ${industry} companies across Malaysia.`,
            ad_copy: `Premium Diesel Supply | ${industry} | Reliable Delivery | Contact Us Today`,
            blog: `Top Diesel Fuel Solutions for ${industry} Industry - Complete Guide`,
            landing_page: `Your Trusted Diesel Fuel Partner for ${industry} Industry`
        };

        return {
            success: true,
            content: fallbackContent[contentType] || fallbackContent.social,
            industry: industry,
            contentType: contentType,
            fallback: true
        };
    }

    generateFallbackCampaign(industry, targetAudience) {
        return {
            success: true,
            campaign: `Campaign for ${industry} targeting ${targetAudience}\n\nTitle: Premium Diesel Fuel Supply for ${industry}\n\nKey Points:\n1. Reliable delivery service\n2. Competitive pricing\n3. Premium quality fuel\n4. 24/7 support\n5. Industry-specific solutions\n\nNext Steps: Launch targeted email and social media campaign.`,
            industry: industry,
            targetAudience: targetAudience,
            fallback: true
        };
    }

    generateFallbackEmail(leadData, campaignType) {
        const template = `
Dear ${leadData.firstName || 'Valued Customer'},

I hope this email finds you well. As a ${leadData.position || 'manager'} at ${leadData.company || 'your company'}, I wanted to reach out regarding your diesel fuel supply needs.

We specialize in providing premium diesel fuel to ${leadData.industry || 'industrial'} businesses across Malaysia with reliable delivery and competitive pricing.

I'd love to discuss how we can support your operations. Please feel free to reach out or visit our tracking page: {{trackingUrl}}

Best regards,
Diesel Fuel Supply Team
        `;

        return {
            success: true,
            emailContent: template.trim(),
            leadData: leadData,
            campaignType: campaignType,
            fallback: true
        };
    }

    generateFallbackAnalysis(campaignData, metrics) {
        return {
            success: true,
            analysis: `Campaign Analysis Summary:\n\nPerformance: Fair\n\nStrengths:\n1. Consistent messaging\n2. Targeted approach\n3. Multiple channels\n\nAreas for Improvement:\n1. Increase engagement rates\n2. Optimize budget allocation\n3. Enhance call-to-action\n\nRecommendations:\n- Focus on high-performing channels\n- A/B test email subject lines\n- Improve social media engagement\n- Monitor conversion rates closely`,
            campaignData: campaignData,
            metrics: metrics,
            fallback: true
        };
    }

    generateFallbackVariations(baseContent, platforms) {
        const variations = {};
        
        platforms.forEach(platform => {
            switch (platform) {
                case 'facebook':
                    variations.facebook = `${baseContent} #DieselFuel #IndustrialSupply #Malaysia`;
                    break;
                case 'twitter':
                    variations.twitter = `${baseContent.substring(0, 200)}... #DieselFuel #Malaysia`;
                    break;
                case 'linkedin':
                    variations.linkedin = `${baseContent} Professional diesel fuel solutions for industrial businesses.`;
                    break;
                default:
                    variations[platform] = baseContent;
            }
        });

        return {
            success: true,
            variations: variations,
            baseContent: baseContent,
            platforms: platforms,
            fallback: true
        };
    }

    async testConnection() {
        if (!this.client) {
            return { success: false, error: 'API key not configured' };
        }

        try {
            const response = await this.client.chat.completions.create({
                model: "gpt-3.5-turbo",
                messages: [
                    {
                        role: "user",
                        content: "Say 'Connection test successful' if you can read this."
                    }
                ],
                max_tokens: 10
            });

            return { 
                success: true, 
                message: response.choices[0].message.content,
                model: "gpt-3.5-turbo"
            };
        } catch (error) {
            console.error('❌ OpenAI connection test failed:', error.message);
            return { success: false, error: error.message };
        }
    }
}

module.exports = OpenAIService;
