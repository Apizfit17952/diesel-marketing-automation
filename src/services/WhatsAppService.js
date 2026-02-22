const twilio = require('twilio');

class WhatsAppService {
    constructor() {
        this.client = null;
        this.initializeClient();
    }

    initializeClient() {
        try {
            this.client = twilio(
                process.env.TWILIO_ACCOUNT_SID,
                process.env.TWILIO_AUTH_TOKEN
            );
            
            this.fromNumber = process.env.TWILIO_PHONE_NUMBER;
            console.log('✅ WhatsApp service initialized');
        } catch (error) {
            console.warn('⚠️  WhatsApp service initialization failed:', error.message);
            this.client = null;
        }
    }

    async sendBulkMessages(messageData) {
        const { leads, message } = messageData;
        
        if (!this.client) {
            console.log('🔄 Simulating WhatsApp campaign (no Twilio credentials)');
            return this.simulateWhatsAppCampaign(messageData);
        }

        const results = {
            sent: 0,
            failed: 0,
            errors: []
        };

        console.log(`📱 Sending WhatsApp messages to ${leads.length} leads...`);

        for (const lead of leads) {
            try {
                const personalizedMessage = this.personalizeMessage(message, lead);
                
                await this.client.messages.create({
                    body: personalizedMessage,
                    from: `whatsapp:${this.fromNumber}`,
                    to: `whatsapp:${lead.phone}`
                });

                results.sent++;
                console.log(`✅ WhatsApp message sent to: ${lead.phone}`);
                
                // Add delay to avoid rate limiting
                await this.delay(1000);
                
            } catch (error) {
                results.failed++;
                results.errors.push({
                    phone: lead.phone,
                    error: error.message
                });
                console.error(`❌ Failed to send WhatsApp message to ${lead.phone}:`, error.message);
            }
        }

        console.log(`📊 WhatsApp campaign completed: ${results.sent} sent, ${results.failed} failed`);
        return results;
    }

    simulateWhatsAppCampaign(messageData) {
        const { leads, message } = messageData;
        
        console.log(`🔄 Simulating WhatsApp campaign:`);
        console.log(`   Message: ${message}`);
        console.log(`   Leads: ${leads.length}`);
        
        leads.forEach((lead, index) => {
            console.log(`   ${index + 1}. ${lead.phone} - ${lead.company || 'N/A'}`);
        });
        
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({
                    sent: leads.length,
                    failed: 0,
                    errors: [],
                    simulated: true
                });
            }, 3000);
        });
    }

    personalizeMessage(message, lead) {
        const personalization = {
            firstName: lead.firstName || lead.contactName || 'Sir/Madam',
            company: lead.company || lead.businessName || 'your business',
            industry: lead.industry || 'your industry'
        };

        return message
            .replace(/\{\{firstName\}\}/g, personalization.firstName)
            .replace(/\{\{company\}\}/g, personalization.company)
            .replace(/\{\{industry\}\}/g, personalization.industry);
    }

    async sendPromotionalMessage(leads, promotionType = 'general') {
        const messages = {
            general: `🚛 Premium diesel fuel supply available for your business. Get competitive rates and reliable delivery. Contact us for immediate service!`,
            special_offer: `🔥 SPECIAL OFFER: 15% discount on your first diesel fuel delivery! Limited time only. Reliable supply for factories, estates, and construction sites. Reply "QUOTE" for pricing.`,
            follow_up: `📞 Following up on diesel fuel supply for {{company}}. Are you looking to optimize your fuel costs? We offer competitive rates and reliable delivery. Reply "INFO" for details.`,
            urgent: `⚡ URGENT: Need diesel fuel supply? We offer emergency delivery services. Available 24/7 for factories and construction sites. Reply "URGENT" for immediate assistance.`
        };

        const message = messages[promotionType] || messages.general;
        
        return this.sendBulkMessages({
            leads: leads,
            message: message
        });
    }

    async sendIndustrySpecificMessage(leads, industry) {
        const industryMessages = {
            factories: `🏭 Diesel fuel supply for manufacturing plants. Reliable delivery to keep your production running smoothly. Competitive pricing for bulk orders. Reply "FACTORY" for quote.`,
            estates: `🌾 Agricultural diesel fuel for estates and plantations. Specialized delivery schedules for farming operations. Best rates for agricultural sector. Reply "ESTATE" for pricing.`,
            shipyards: `⚓ Marine diesel fuel for shipyards and marine operations. High-quality marine diesel with prompt delivery. Serving maritime industry across Malaysia. Reply "MARINE" for details.`,
            contractors: `🏗️ Construction diesel fuel for contractors and building sites. On-site delivery available. Flexible scheduling for project timelines. Reply "CONSTRUCTION" for quote.`,
            upstream: `🛢️ Diesel fuel for upstream oil & gas operations. Specialized fuel solutions for drilling and exploration sites. Reply "UPSTREAM" for technical specs.`,
            downstream: `🏭 Diesel fuel for downstream operations and refineries. High-volume supply capabilities. Consistent quality guaranteed. Reply "DOWNSTREAM" for bulk pricing.`
        };

        const message = industryMessages[industry] || industryMessages.general;
        
        return this.sendBulkMessages({
            leads: leads,
            message: message
        });
    }

    async sendLocationBasedMessage(leads, location) {
        const message = `📍 Diesel fuel delivery available in ${location} area! We serve local businesses with reliable fuel supply. Get competitive rates and fast delivery to your location. Reply "${location.toUpperCase()}" for local pricing.`;
        
        return this.sendBulkMessages({
            leads: leads,
            message: message
        });
    }

    async sendInteractiveMessage(leads, options) {
        const { title, questions, trackingUrl } = options;
        
        const message = `❓ ${title}

${questions.map((q, i) => `${i + 1}. ${q}`).join('\n')}

Reply with your choice number (1-${questions.length}) or visit ${trackingUrl} for more information.`;

        return this.sendBulkMessages({
            leads: leads,
            message: message
        });
    }

    async handleIncomingMessage(from, body) {
        console.log(`📨 Incoming WhatsApp message from ${from}: ${body}`);
        
        const response = this.generateAutoResponse(body);
        
        if (response) {
            try {
                await this.client.messages.create({
                    body: response,
                    from: `whatsapp:${this.fromNumber}`,
                    to: `whatsapp:${from}`
                });
                
                console.log(`✅ Auto-response sent to ${from}`);
                return { success: true, response };
            } catch (error) {
                console.error(`❌ Failed to send auto-response:`, error.message);
                return { success: false, error: error.message };
            }
        }
        
        return { success: true, message: 'No auto-response needed' };
    }

    generateAutoResponse(message) {
        const lowerMessage = message.toLowerCase().trim();
        
        const responses = {
            'quote': `📋 Thank you for your interest! To provide you with an accurate quote, please share:
• Your monthly diesel consumption (liters)
• Delivery location
• Required delivery frequency
• Industry type

Our team will respond within 2 hours with competitive pricing.`,
            
            'info': `ℹ️ DIESEL FUEL SUPPLY SERVICES:
• Premium grade diesel fuel
• Reliable delivery (24/7 available)
• Competitive pricing
• Serving all industries
• Bulk and small orders
• Emergency delivery available

Reply "QUOTE" for pricing or call +60-123-456-789`,
            
            'urgent': `🚨 EMERGENCY DELIVERY AVAILABLE!
We provide 24/7 emergency diesel fuel delivery.
• Response time: 2-4 hours
• Available for all locations
• Premium pricing for emergency service

Call NOW: +60-123-456-789
Or reply with your location and required quantity.`,
            
            'factory': `🏭 FACTORY DIESEL SUPPLY:
We specialize in manufacturing plant fuel supply:
• Bulk delivery (1000L+)
• Scheduled deliveries
• On-site storage solutions
• Competitive industrial pricing

Reply with your monthly consumption for a quote.`,
            
            'estate': `🌾 AGRICULTURAL DIESEL SUPPLY:
Specialized fuel for estates and plantations:
• Agricultural diesel rates
• Flexible delivery schedules
• Rural area delivery
• Bulk discounts available

Share your estate size and location for pricing.`,
            
            'marine': `⚓ MARINE DIESEL SUPPLY:
High-quality marine diesel for shipyards:
• Marine grade diesel
• Prompt delivery to ports
• Bulk marine fuel supply
• Industry compliance guaranteed

Reply with vessel type and fuel requirements.`,
            
            'construction': `🏗️ CONSTRUCTION DIESEL SUPPLY:
Construction site fuel solutions:
• On-site delivery
• Project-based pricing
• Heavy equipment fuel
• Flexible scheduling

Share project location and equipment count for quote.`,
            
            'price': `💰 PRICING INFORMATION:
Our diesel fuel prices are competitive and vary based on:
• Order volume
• Delivery location
• Industry type
• Delivery frequency

Reply "QUOTE" with your requirements for exact pricing.`,
            
            'delivery': `🚚 DELIVERY INFORMATION:
We offer flexible delivery options:
• Standard delivery (24-48 hours)
• Express delivery (same day)
• Emergency delivery (2-4 hours)
• Scheduled deliveries (weekly/monthly)

Reply with your location and urgency level.`,
            
            'contact': `📞 CONTACT INFORMATION:
Phone: +60-123-456-789
Email: info@dieselsupply.com
Website: dieselsupply.com

Business hours: Monday-Saturday, 8AM-6PM
Emergency: 24/7 available

How can we help you today?`
        };

        // Check for exact matches first
        if (responses[lowerMessage]) {
            return responses[lowerMessage];
        }

        // Check for partial matches
        for (const [key, response] of Object.entries(responses)) {
            if (lowerMessage.includes(key)) {
                return response;
            }
        }

        // Default response
        return `👋 Thank you for your message! 

For diesel fuel supply:
• Reply "QUOTE" for pricing
• Reply "INFO" for services
• Reply "URGENT" for emergency delivery
• Call +60-123-456-789 for immediate assistance

We'll respond promptly to your inquiry!`;
    }

    async sendTestMessage(to) {
        if (!this.client) {
            console.log('🔄 Simulating test WhatsApp message to:', to);
            return { success: true, simulated: true };
        }

        try {
            await this.client.messages.create({
                body: '🧪 Test message from Diesel Marketing Automation system',
                from: `whatsapp:${this.fromNumber}`,
                to: `whatsapp:${to}`
            });
            
            console.log('✅ Test WhatsApp message sent successfully to:', to);
            return { success: true };
        } catch (error) {
            console.error('❌ Failed to send test WhatsApp message:', error.message);
            return { success: false, error: error.message };
        }
    }

    async getDeliveryStatus(messageSid) {
        if (!this.client) {
            return { status: 'simulated', simulated: true };
        }

        try {
            const message = await this.client.messages(messageSid).fetch();
            return {
                status: message.status,
                errorCode: message.errorCode,
                errorMessage: message.errorMessage,
                dateCreated: message.dateCreated,
                dateUpdated: message.dateUpdated
            };
        } catch (error) {
            console.error('❌ Failed to get message status:', error.message);
            return { status: 'error', error: error.message };
        }
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

module.exports = WhatsAppService;
