const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

class EmailCampaignService {
    constructor() {
        this.transporter = null;
        this.initializeTransporter();
        this.templates = this.loadTemplates();
    }

    initializeTransporter() {
        try {
            this.transporter = nodemailer.createTransporter({
                host: process.env.SMTP_HOST,
                port: parseInt(process.env.SMTP_PORT) || 587,
                secure: false,
                auth: {
                    user: process.env.SMTP_USER,
                    pass: process.env.SMTP_PASS
                }
            });
            
            console.log('✅ Email service initialized');
        } catch (error) {
            console.warn('⚠️  Email service initialization failed:', error.message);
            this.transporter = null;
        }
    }

    loadTemplates() {
        const templates = {
            diesel_supply_offer: {
                subject: 'Premium Diesel Fuel Supply for Your Business',
                html: this.getDieselSupplyTemplate(),
                text: this.getDieselSupplyTextTemplate()
            },
            follow_up: {
                subject: 'Follow-up: Diesel Fuel Supply Solutions',
                html: this.getFollowUpTemplate(),
                text: this.getFollowUpTextTemplate()
            },
            special_offer: {
                subject: 'Special Diesel Fuel Pricing - Limited Time',
                html: this.getSpecialOfferTemplate(),
                text: this.getSpecialOfferTextTemplate()
            }
        };
        
        return templates;
    }

    async sendCampaign(campaignData) {
        const { leads, subject, template, trackingUrl } = campaignData;
        
        if (!this.transporter) {
            console.log('🔄 Simulating email campaign (no SMTP credentials)');
            return this.simulateEmailCampaign(campaignData);
        }

        const templateData = this.templates[template];
        if (!templateData) {
            throw new Error(`Template not found: ${template}`);
        }

        const results = {
            sent: 0,
            failed: 0,
            errors: []
        };

        console.log(`📧 Sending email campaign to ${leads.length} leads...`);

        for (const lead of leads) {
            try {
                const personalizedEmail = this.personalizeEmail(templateData, lead, trackingUrl);
                
                await this.transporter.sendMail({
                    from: `"Diesel Fuel Supply" <${process.env.SMTP_USER}>`,
                    to: lead.email,
                    subject: personalizedEmail.subject,
                    html: personalizedEmail.html,
                    text: personalizedEmail.text,
                    headers: {
                        'X-Priority': '1',
                        'X-Mailer': 'Diesel Marketing Automation'
                    }
                });

                results.sent++;
                console.log(`✅ Email sent to: ${lead.email}`);
                
                // Add delay to avoid spam filters
                await this.delay(100);
                
            } catch (error) {
                results.failed++;
                results.errors.push({
                    email: lead.email,
                    error: error.message
                });
                console.error(`❌ Failed to send email to ${lead.email}:`, error.message);
            }
        }

        console.log(`📊 Email campaign completed: ${results.sent} sent, ${results.failed} failed`);
        return results;
    }

    simulateEmailCampaign(campaignData) {
        const { leads, template, trackingUrl } = campaignData;
        
        console.log(`🔄 Simulating email campaign:`);
        console.log(`   Template: ${template}`);
        console.log(`   Leads: ${leads.length}`);
        console.log(`   Tracking URL: ${trackingUrl}`);
        
        leads.forEach((lead, index) => {
            console.log(`   ${index + 1}. ${lead.email} - ${lead.company || 'N/A'}`);
        });
        
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({
                    sent: leads.length,
                    failed: 0,
                    errors: [],
                    simulated: true
                });
            }, 2000);
        });
    }

    personalizeEmail(template, lead, trackingUrl) {
        const personalization = {
            firstName: lead.firstName || lead.contactName || 'Valued Customer',
            company: lead.company || lead.businessName || 'Your Business',
            industry: lead.industry || 'your industry',
            position: lead.position || lead.jobTitle || 'Manager',
            trackingUrl: `${trackingUrl}?source=email&lead=${lead.id || 'unknown'}`
        };

        const html = template.html
            .replace(/\{\{firstName\}\}/g, personalization.firstName)
            .replace(/\{\{company\}\}/g, personalization.company)
            .replace(/\{\{industry\}\}/g, personalization.industry)
            .replace(/\{\{position\}\}/g, personalization.position)
            .replace(/\{\{trackingUrl\}\}/g, personalization.trackingUrl);

        const text = template.text
            .replace(/\{\{firstName\}\}/g, personalization.firstName)
            .replace(/\{\{company\}\}/g, personalization.company)
            .replace(/\{\{industry\}\}/g, personalization.industry)
            .replace(/\{\{position\}\}/g, personalization.position)
            .replace(/\{\{trackingUrl\}\}/g, personalization.trackingUrl);

        return {
            subject: template.subject,
            html,
            text
        };
    }

    getDieselSupplyTemplate() {
        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Premium Diesel Fuel Supply</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .header { background: #2c3e50; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; max-width: 600px; margin: 0 auto; }
        .cta-button { 
            background: #e74c3c; 
            color: white; 
            padding: 12px 24px; 
            text-decoration: none; 
            border-radius: 5px; 
            display: inline-block; 
            margin: 20px 0;
        }
        .footer { background: #34495e; color: white; padding: 20px; text-align: center; font-size: 12px; }
        .highlight { background: #f39c12; color: white; padding: 2px 6px; border-radius: 3px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>🚛 Premium Diesel Fuel Supply</h1>
        <p>Reliable Fuel Solutions for Your Business</p>
    </div>
    
    <div class="content">
        <p>Dear {{firstName}},</p>
        
        <p>Are you looking for a <span class="highlight">reliable diesel fuel supplier</span> for your <strong>{{company}}</strong> operations in the {{industry}} sector?</p>
        
        <p>We specialize in providing premium diesel fuel to industrial clients across Malaysia, including:</p>
        
        <ul>
            <li>🏭 Factories & Manufacturing Plants</li>
            <li>🌾 Agricultural Estates & Plantations</li>
            <li>⚓ Shipyards & Marine Operations</li>
            <li>🏗️ Construction Sites & Contractors</li>
            <li>🛢️ Oil & Gas Operations</li>
        </ul>
        
        <h3>Why Choose Us?</h3>
        <ul>
            <li>✅ <strong>Competitive Pricing</strong> - Market-competitive rates</li>
            <li>✅ <strong>Reliable Delivery</strong> - On-time, every time</li>
            <li>✅ <strong>Premium Quality</strong> - High-grade diesel fuel</li>
            <li>✅ <strong>24/7 Support</strong> - Round-the-clock service</li>
            <li>✅ <strong>Flexible Supply</strong> - Custom delivery schedules</li>
        </ul>
        
        <div style="text-align: center; margin: 30px 0;">
            <a href="{{trackingUrl}}" class="cta-button">Get Instant Quote</a>
            <p><small>Click for competitive pricing and delivery options</small></p>
        </div>
        
        <p>As a {{position}} at {{company}}, you understand the importance of keeping operations running smoothly. Don't let fuel supply disruptions affect your productivity.</p>
        
        <p><strong>Contact us today</strong> for a customized fuel supply solution tailored to your specific needs.</p>
        
        <p>Best regards,<br>
        <strong>Diesel Fuel Supply Team</strong><br>
        📞 +60-123-456-789<br>
        ✉️ info@dieselsupply.com</p>
    </div>
    
    <div class="footer">
        <p>This email was sent to {{firstName}} at {{company}}. If you no longer wish to receive these emails, please reply with "UNSUBSCRIBE".</p>
        <p>© 2026 Diesel Fuel Supply. All rights reserved.</p>
    </div>
</body>
</html>`;
    }

    getDieselSupplyTextTemplate() {
        return `PREMIUM DIESEL FUEL SUPPLY

Dear {{firstName}},

Are you looking for a reliable diesel fuel supplier for your {{company}} operations in the {{industry}} sector?

We specialize in providing premium diesel fuel to industrial clients across Malaysia:

🏭 Factories & Manufacturing Plants
🌾 Agricultural Estates & Plantations  
⚓ Shipyards & Marine Operations
🏗️ Construction Sites & Contractors
🛢️ Oil & Gas Operations

Why Choose Us?
✅ Competitive Pricing - Market-competitive rates
✅ Reliable Delivery - On-time, every time
✅ Premium Quality - High-grade diesel fuel
✅ 24/7 Support - Round-the-clock service
✅ Flexible Supply - Custom delivery schedules

Get an instant quote: {{trackingUrl}}

As a {{position}} at {{company}}, you understand the importance of keeping operations running smoothly. Don't let fuel supply disruptions affect your productivity.

Contact us today for a customized fuel supply solution tailored to your specific needs.

Best regards,
Diesel Fuel Supply Team
📞 +60-123-456-789
✉️ info@dieselsupply.com

---
This email was sent to {{firstName}} at {{company}}. If you no longer wish to receive these emails, please reply with "UNSUBSCRIBE".
© 2026 Diesel Fuel Supply. All rights reserved.`;
    }

    getFollowUpTemplate() {
        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Follow-up: Diesel Fuel Supply</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
    <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2>Follow-up: Diesel Fuel Supply Solutions</h2>
        
        <p>Dear {{firstName}},</p>
        
        <p>I hope this email finds you well. I'm following up on our previous email regarding diesel fuel supply for {{company}}.</p>
        
        <p>Many businesses in the {{industry}} sector have already benefited from our reliable fuel supply services. Here's what they're saying:</p>
        
        <blockquote style="border-left: 4px solid #e74c3c; padding-left: 20px; margin: 20px 0;">
            <p>"Their delivery schedule is always on time, and the fuel quality is excellent. Highly recommended!" - Operations Manager, Manufacturing Plant</p>
        </blockquote>
        
        <p>Are you ready to optimize your fuel supply chain?</p>
        
        <p><a href="{{trackingUrl}}" style="background: #e74c3c; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Schedule a Consultation</a></p>
        
        <p>I'd be happy to discuss your specific requirements and provide a customized quote.</p>
        
        <p>Best regards,<br>
        Diesel Fuel Supply Team</p>
    </div>
</body>
</html>`;
    }

    getFollowUpTextTemplate() {
        return `FOLLOW-UP: DIESEL FUEL SUPPLY SOLUTIONS

Dear {{firstName}},

I hope this email finds you well. I'm following up on our previous email regarding diesel fuel supply for {{company}}.

Many businesses in the {{industry}} sector have already benefited from our reliable fuel supply services. Here's what they're saying:

"Their delivery schedule is always on time, and the fuel quality is excellent. Highly recommended!" - Operations Manager, Manufacturing Plant

Are you ready to optimize your fuel supply chain?

Schedule a consultation: {{trackingUrl}}

I'd be happy to discuss your specific requirements and provide a customized quote.

Best regards,
Diesel Fuel Supply Team`;
    }

    getSpecialOfferTemplate() {
        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Special Diesel Fuel Pricing</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
    <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #e74c3c;">🔥 Special Diesel Fuel Pricing - Limited Time!</h2>
        
        <p>Dear {{firstName}},</p>
        
        <p>For a <strong>limited time only</strong>, we're offering special pricing on diesel fuel supply for new clients in the {{industry}} sector.</p>
        
        <div style="background: #f39c12; color: white; padding: 20px; border-radius: 5px; text-align: center; margin: 20px 0;">
            <h3>SPECIAL OFFOR</h3>
            <p style="font-size: 24px; margin: 10px 0;">Save 15% on Your First Order!</p>
            <p>Valid until the end of this month</p>
        </div>
        
        <p>This special offer includes:</p>
        <ul>
            <li>✅ 15% discount on first delivery</li>
            <li>✅ Free delivery within Klang Valley</li>
            <li>✅ Priority scheduling</li>
            <li>✅ No minimum order requirement</li>
        </ul>
        
        <p><a href="{{trackingUrl}}" style="background: #e74c3c; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Claim Your Discount</a></p>
        
        <p>Don't miss this opportunity to save on your fuel costs while enjoying our premium service.</p>
        
        <p>Best regards,<br>
        Diesel Fuel Supply Team</p>
    </div>
</body>
</html>`;
    }

    getSpecialOfferTextTemplate() {
        return `🔥 SPECIAL DIESEL FUEL PRICING - LIMITED TIME!

Dear {{firstName}},

For a LIMITED TIME ONLY, we're offering special pricing on diesel fuel supply for new clients in the {{industry}} sector.

SPECIAL OFFOR:
Save 15% on Your First Order!
Valid until the end of this month

This special offer includes:
✅ 15% discount on first delivery
✅ Free delivery within Klang Valley  
✅ Priority scheduling
✅ No minimum order requirement

Claim your discount: {{trackingUrl}}

Don't miss this opportunity to save on your fuel costs while enjoying our premium service.

Best regards,
Diesel Fuel Supply Team`;
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async sendTestEmail(to) {
        if (!this.transporter) {
            console.log('🔄 Simulating test email to:', to);
            return { success: true, simulated: true };
        }

        try {
            await this.transporter.sendMail({
                from: `"Diesel Fuel Supply" <${process.env.SMTP_USER}>`,
                to: to,
                subject: 'Test Email - Diesel Marketing Automation',
                html: '<h1>Test Email</h1><p>This is a test email from the Diesel Marketing Automation system.</p>',
                text: 'Test Email - This is a test email from the Diesel Marketing Automation system.'
            });
            
            console.log('✅ Test email sent successfully to:', to);
            return { success: true };
        } catch (error) {
            console.error('❌ Failed to send test email:', error.message);
            return { success: false, error: error.message };
        }
    }
}

module.exports = EmailCampaignService;
