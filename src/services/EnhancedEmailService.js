const SendGridService = require('./SendGridService');
const MailchimpService = require('./MailchimpService');

class EnhancedEmailService {
    constructor() {
        this.sendGrid = new SendGridService();
        this.mailchimp = new MailchimpService();
        this.primaryService = this.selectPrimaryService();
        
        console.log(`✅ Enhanced Email Service initialized (Primary: ${this.primaryService})`);
    }

    selectPrimaryService() {
        // Priority order: SendGrid > Mailchimp > Fallback
        if (process.env.SENDGRID_API_KEY) {
            return 'sendgrid';
        } else if (process.env.MAILCHIMP_API_KEY) {
            return 'mailchimp';
        } else {
            return 'fallback';
        }
    }

    async sendCampaign(campaignData) {
        const { leads, subject, template, trackingUrl, service } = campaignData;
        
        console.log(`📧 Sending email campaign via ${service || this.primaryService}...`);
        
        switch (service || this.primaryService) {
            case 'sendgrid':
                return this.sendViaSendGrid(campaignData);
            case 'mailchimp':
                return this.sendViaMailchimp(campaignData);
            default:
                return this.sendViaFallback(campaignData);
        }
    }

    async sendViaSendGrid(campaignData) {
        const { leads, subject, template, trackingUrl } = campaignData;
        
        // Create HTML content
        const htmlContent = this.generateHTMLContent(template, trackingUrl);
        const textContent = this.generateTextContent(template, trackingUrl);
        
        const emails = leads.filter(lead => lead.email).map(lead => ({
            to: lead.email,
            subject: this.personalizeSubject(subject, lead),
            html: this.personalizeContent(htmlContent, lead),
            text: this.personalizeContent(textContent, lead)
        }));
        
        return this.sendGrid.sendBulkEmails(emails);
    }

    async sendViaMailchimp(campaignData) {
        const { leads, subject, template, trackingUrl } = campaignData;
        
        try {
            // Add contacts to Mailchimp
            const contactsResult = await this.mailchimp.addMultipleContacts(leads);
            
            // Create campaign
            const campaignResult = await this.mailchimp.createCampaign({
                title: `Diesel Supply - ${template}`,
                subject: subject,
                fromName: 'Diesel Fuel Supply',
                replyTo: process.env.SMTP_USER
            });
            
            if (campaignResult.success) {
                // Send campaign
                const sendResult = await this.mailchimp.sendCampaign(campaignResult.campaignId);
                
                return {
                    sent: contactsResult.added,
                    failed: contactsResult.failed,
                    campaignId: campaignResult.campaignId,
                    service: 'mailchimp'
                };
            }
            
            return contactsResult;
        } catch (error) {
            console.error('❌ Mailchimp campaign error:', error.message);
            return this.sendViaFallback(campaignData);
        }
    }

    async sendViaFallback(campaignData) {
        const { leads, subject, template, trackingUrl } = campaignData;
        
        // Use nodemailer as fallback
        const nodemailer = require('nodemailer');
        
        try {
            const transporter = nodemailer.createTransport({
                host: process.env.SMTP_HOST || 'smtp.gmail.com',
                port: parseInt(process.env.SMTP_PORT) || 587,
                secure: false,
                auth: {
                    user: process.env.SMTP_USER,
                    pass: process.env.SMTP_PASS
                }
            });

            let sent = 0;
            let failed = 0;
            const errors = [];

            for (const lead of leads.filter(lead => lead.email)) {
                try {
                    const htmlContent = this.generateHTMLContent(template, trackingUrl);
                    const textContent = this.generateTextContent(template, trackingUrl);
                    
                    await transporter.sendMail({
                        from: `"Diesel Fuel Supply" <${process.env.SMTP_USER}>`,
                        to: lead.email,
                        subject: this.personalizeSubject(subject, lead),
                        html: this.personalizeContent(htmlContent, lead),
                        text: this.personalizeContent(textContent, lead)
                    });
                    
                    sent++;
                    console.log(`✅ Fallback email sent to: ${lead.email}`);
                    
                    // Add delay to avoid spam filters
                    await this.delay(100);
                } catch (error) {
                    failed++;
                    errors.push({
                        email: lead.email,
                        error: error.message
                    });
                    console.error(`❌ Failed to send fallback email to ${lead.email}:`, error.message);
                }
            }

            return { sent, failed, errors, service: 'fallback' };
        } catch (error) {
            console.error('❌ Fallback email service error:', error.message);
            return { sent: 0, failed: leads.length, errors: [{ error: error.message }] };
        }
    }

    generateHTMLContent(template, trackingUrl) {
        const templates = {
            diesel_supply_offer: this.getDieselSupplyHTMLTemplate(),
            follow_up: this.getFollowUpHTMLTemplate(),
            special_offer: this.getSpecialOfferHTMLTemplate(),
            industry_specific: this.getIndustrySpecificHTMLTemplate()
        };
        
        return templates[template] || templates.diesel_supply_offer;
    }

    generateTextContent(template, trackingUrl) {
        const templates = {
            diesel_supply_offer: this.getDieselSupplyTextTemplate(),
            follow_up: this.getFollowUpTextTemplate(),
            special_offer: this.getSpecialOfferTextTemplate(),
            industry_specific: this.getIndustrySpecificTextTemplate()
        };
        
        return templates[template] || templates.diesel_supply_offer;
    }

    personalizeSubject(subject, lead) {
        return subject
            .replace(/\{\{company\}\}/g, lead.company || 'your business')
            .replace(/\{\{industry\}\}/g, lead.industry || 'your industry');
    }

    personalizeContent(content, lead) {
        const personalization = {
            firstName: lead.firstName || lead.contactName || 'Valued Customer',
            company: lead.company || lead.businessName || 'Your Business',
            industry: lead.industry || 'your industry',
            position: lead.position || lead.jobTitle || 'Manager',
            trackingUrl: `${trackingUrl}?source=email&lead=${lead.id || 'unknown'}&company=${encodeURIComponent(lead.company || '')}`
        };

        return content
            .replace(/\{\{firstName\}\}/g, personalization.firstName)
            .replace(/\{\{company\}\}/g, personalization.company)
            .replace(/\{\{industry\}\}/g, personalization.industry)
            .replace(/\{\{position\}\}/g, personalization.position)
            .replace(/\{\{trackingUrl\}\}/g, personalization.trackingUrl);
    }

    getDieselSupplyHTMLTemplate() {
        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Premium Diesel Fuel Supply</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .header { background: linear-gradient(135deg, #2c3e50, #34495e); color: white; padding: 30px; text-align: center; }
        .content { padding: 30px; max-width: 600px; margin: 0 auto; }
        .cta-button { 
            background: linear-gradient(135deg, #e74c3c, #c0392b); 
            color: white; 
            padding: 15px 30px; 
            text-decoration: none; 
            border-radius: 8px; 
            display: inline-block; 
            margin: 20px 0;
            font-weight: bold;
            box-shadow: 0 4px 15px rgba(231, 76, 60, 0.3);
        }
        .footer { background: #34495e; color: white; padding: 20px; text-align: center; font-size: 12px; }
        .highlight { background: #f39c12; color: white; padding: 3px 8px; border-radius: 4px; }
        .feature-box { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #3498db; }
    </style>
</head>
<body>
    <div class="header">
        <h1>🚛 Premium Diesel Fuel Supply</h1>
        <p>Reliable Fuel Solutions for Your Business</p>
    </div>
    
    <div class="content">
        <p>Dear {{firstName}},</p>
        
        <div class="feature-box">
            <p>Are you looking for <span class="highlight">reliable diesel fuel supply</span> for your <strong>{{company}}</strong> operations in the {{industry}} sector?</p>
        </div>
        
        <p>We specialize in providing premium diesel fuel to industrial clients across Malaysia, including:</p>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin: 20px 0;">
            <div>🏭 Factories & Manufacturing</div>
            <div>🌾 Agricultural Estates</div>
            <div>⚓ Shipyards & Marine</div>
            <div>🏗️ Construction Sites</div>
            <div>🛢️ Oil & Gas Operations</div>
            <div>📦 Distribution Centers</div>
        </div>
        
        <h3>Why Choose Us?</h3>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 20px 0;">
            <div>✅ <strong>Competitive Pricing</strong></div>
            <div>✅ <strong>Reliable Delivery</strong></div>
            <div>✅ <strong>Premium Quality</strong></div>
            <div>✅ <strong>24/7 Support</strong></div>
            <div>✅ <strong>Flexible Supply</strong></div>
            <div>✅ <strong>Emergency Service</strong></div>
        </div>
        
        <div style="text-align: center; margin: 30px 0; background: #e8f5e8; padding: 20px; border-radius: 8px;">
            <h3 style="color: #27ae60; margin-bottom: 15px;">Get Instant Quote</h3>
            <a href="{{trackingUrl}}" class="cta-button">Request Pricing & Delivery</a>
            <p style="margin-top: 10px; color: #27ae60;">📞 Call us: +60-123-456-789</p>
        </div>
        
        <p>As a {{position}} at {{company}}, you understand the importance of keeping operations running smoothly. Don't let fuel supply disruptions affect your productivity.</p>
        
        <p><strong>Contact us today</strong> for a customized fuel supply solution tailored to your specific needs.</p>
        
        <p>Best regards,<br>
        <strong>Diesel Fuel Supply Team</strong><br>
        📞 +60-123-456-789<br>
        ✉️ info@dieselsupply.com<br>
        🌐 www.dieselsupply.com</p>
    </div>
    
    <div class="footer">
        <p>This email was sent to {{firstName}} at {{company}}. If you no longer wish to receive these emails, please reply with "UNSUBSCRIBE".</p>
        <p>© 2026 Diesel Fuel Supply. All rights reserved. | Privacy Policy | Terms of Service</p>
    </div>
</body>
</html>`;
    }

    getDieselSupplyTextTemplate() {
        return `PREMIUM DIESEL FUEL SUPPLY

Dear {{firstName}},

Are you looking for reliable diesel fuel supply for your {{company}} operations in the {{industry}} sector?

We specialize in providing premium diesel fuel to industrial clients across Malaysia:

🏭 Factories & Manufacturing Plants
🌾 Agricultural Estates & Plantations  
⚓ Shipyards & Marine Operations
🏗️ Construction Sites & Contractors
🛢️ Oil & Gas Operations
📦 Distribution Centers

WHY CHOOSE US?
✅ Competitive Pricing - Market-competitive rates
✅ Reliable Delivery - On-time, every time
✅ Premium Quality - High-grade diesel fuel
✅ 24/7 Support - Round-the-clock service
✅ Flexible Supply - Custom delivery schedules
✅ Emergency Service - When you need it most

GET INSTANT QUOTE:
{{trackingUrl}}

📞 Call us: +60-123-456-789

As a {{position}} at {{company}}, you understand the importance of keeping operations running smoothly. Don't let fuel supply disruptions affect your productivity.

Contact us today for a customized fuel supply solution tailored to your specific needs.

Best regards,
Diesel Fuel Supply Team
📞 +60-123-456-789
✉️ info@dieselsupply.com
🌐 www.dieselsupply.com

---
This email was sent to {{firstName}} at {{company}}. If you no longer wish to receive these emails, please reply with "UNSUBSCRIBE".
© 2026 Diesel Fuel Supply. All rights reserved. | Privacy Policy | Terms of Service`;
    }

    getIndustrySpecificHTMLTemplate() {
        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Specialized Diesel Supply for {{industry}}</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .header { background: linear-gradient(135deg, #3498db, #2980b9); color: white; padding: 30px; text-align: center; }
        .content { padding: 30px; max-width: 600px; margin: 0 auto; }
        .cta-button { 
            background: linear-gradient(135deg, #27ae60, #229954); 
            color: white; 
            padding: 15px 30px; 
            text-decoration: none; 
            border-radius: 8px; 
            display: inline-block; 
            margin: 20px 0;
            font-weight: bold;
        }
        .industry-badge { 
            background: #e74c3c; 
            color: white; 
            padding: 10px 20px; 
            border-radius: 25px; 
            display: inline-block; 
            margin: 10px 0;
            font-weight: bold;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>🚛 Specialized Diesel Supply</h1>
        <p>Expert Fuel Solutions for {{industry}} Industry</p>
    </div>
    
    <div class="content">
        <p>Dear {{firstName}},</p>
        
        <div class="industry-badge">{{industry}} SPECIALISTS</div>
        
        <p>We understand the unique fuel requirements of {{company}} in the {{industry}} sector. Our specialized diesel supply service is designed to meet your specific operational needs.</p>
        
        <h3>Industry-Specific Benefits:</h3>
        <ul>
            <li>🎯 <strong>Specialized Knowledge</strong> - We understand {{industry}} operations</li>
            <li>⏰ <strong>Flexible Scheduling</strong> - Aligned with your operational hours</li>
            <li>📊 <strong>Volume Discounts</strong> - Special rates for {{industry}} businesses</li>
            <li>🚚 <strong>Specialized Delivery</strong> - Equipment suited for {{industry}} sites</li>
        </ul>
        
        <div style="text-align: center; margin: 30px 0;">
            <h3>Get Your {{industry}} Fuel Quote</h3>
            <a href="{{trackingUrl}}" class="cta-button">Request Industry Pricing</a>
        </div>
        
        <p>Let us show you why we're the preferred diesel supplier for {{industry}} companies across Malaysia.</p>
        
        <p>Best regards,<br>
        <strong>{{industry}} Fuel Specialists</strong><br>
        Diesel Fuel Supply Team</p>
    </div>
</body>
</html>`;
    }

    getIndustrySpecificTextTemplate() {
        return `SPECIALIZED DIESEL SUPPLY FOR {{industry}}

Dear {{firstName}},

{{industry}} SPECIALISTS

We understand the unique fuel requirements of {{company}} in the {{industry}} sector. Our specialized diesel supply service is designed to meet your specific operational needs.

INDUSTRY-SPECIFIC BENEFITS:
🎯 Specialized Knowledge - We understand {{industry}} operations
⏰ Flexible Scheduling - Aligned with your operational hours
📊 Volume Discounts - Special rates for {{industry}} businesses
🚚 Specialized Delivery - Equipment suited for {{industry}} sites

GET YOUR {{industry}} FUEL QUOTE:
{{trackingUrl}}

Let us show you why we're the preferred diesel supplier for {{industry}} companies across Malaysia.

Best regards,
{{industry}} Fuel Specialists
Diesel Fuel Supply Team`;
    }

    getFollowUpHTMLTemplate() {
        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Follow-up: Diesel Fuel Supply</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .header { background: #f39c12; color: white; padding: 20px; text-align: center; }
        .testimonial { background: #f8f9fa; padding: 20px; border-left: 4px solid #f39c12; margin: 20px 0; }
    </style>
</head>
<body>
    <div class="header">
        <h2>Follow-up: Diesel Fuel Supply Solutions</h2>
    </div>
    
    <div style="padding: 20px; max-width: 600px; margin: 0 auto;">
        <p>Dear {{firstName}},</p>
        
        <p>I hope this email finds you well. I'm following up on our previous email regarding diesel fuel supply for {{company}}.</p>
        
        <div class="testimonial">
            <h3>What Our Clients Say:</h3>
            <p>"Their delivery schedule is always on time, and the fuel quality is excellent. Highly recommended!" - Operations Manager, Manufacturing Plant</p>
        </div>
        
        <p>Many businesses in the {{industry}} sector have already benefited from our reliable fuel supply services.</p>
        
        <p><a href="{{trackingUrl}}" style="background: #3498db; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Schedule a Consultation</a></p>
        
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

WHAT OUR CLIENTS SAY:
"Their delivery schedule is always on time, and the fuel quality is excellent. Highly recommended!" - Operations Manager, Manufacturing Plant

Many businesses in the {{industry}} sector have already benefited from our reliable fuel supply services.

Schedule a consultation: {{trackingUrl}}

I'd be happy to discuss your specific requirements and provide a customized quote.

Best regards,
Diesel Fuel Supply Team`;
    }

    getSpecialOfferHTMLTemplate() {
        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Special Diesel Fuel Pricing</title>
    <style>
        .offer-box { background: linear-gradient(135deg, #e74c3c, #c0392b); color: white; padding: 30px; text-align: center; border-radius: 10px; }
        .offer-title { font-size: 2em; margin-bottom: 10px; }
    </style>
</head>
<body>
    <div style="padding: 20px; max-width: 600px; margin: 0 auto;">
        <div class="offer-box">
            <div class="offer-title">🔥 SPECIAL OFFOR</div>
            <h2>Save 15% on Your First Order!</h2>
            <p>Limited time offer for new clients in the {{industry}} sector</p>
        </div>
        
        <p>Dear {{firstName}},</p>
        
        <p>For a <strong>limited time only</strong>, we're offering special pricing on diesel fuel supply for new clients like {{company}}.</p>
        
        <h3>This Special Offer Includes:</h3>
        <ul>
            <li>✅ 15% discount on first delivery</li>
            <li>✅ Free delivery within Klang Valley</li>
            <li>✅ Priority scheduling</li>
            <li>✅ No minimum order requirement</li>
        </ul>
        
        <p><a href="{{trackingUrl}}" style="background: #27ae60; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: bold;">Claim Your Discount</a></p>
        
        <p><strong>Valid until the end of this month</strong> - Don't miss this opportunity!</p>
        
        <p>Best regards,<br>
        Diesel Fuel Supply Team</p>
    </div>
</body>
</html>`;
    }

    getSpecialOfferTextTemplate() {
        return `🔥 SPECIAL DIESEL FUEL PRICING - LIMITED TIME!

Dear {{firstName}},

FOR A LIMITED TIME ONLY, we're offering special pricing on diesel fuel supply for new clients like {{company}} in the {{industry}} sector.

SPECIAL OFFOR:
Save 15% on Your First Order!
Valid until the end of this month

THIS SPECIAL OFFER INCLUDES:
✅ 15% discount on first delivery
✅ Free delivery within Klang Valley  
✅ Priority scheduling
✅ No minimum order requirement

CLAIM YOUR DISCOUNT:
{{trackingUrl}}

Valid until the end of this month - Don't miss this opportunity!

Best regards,
Diesel Fuel Supply Team`;
    }

    async testAllServices() {
        const testEmail = 'test@example.com';
        const results = {};

        // Test SendGrid
        if (process.env.SENDGRID_API_KEY) {
            try {
                const sendGridResult = await this.sendGrid.sendTestEmail(testEmail);
                results.sendgrid = sendGridResult.success ? '✅ Working' : '❌ Failed';
            } catch (error) {
                results.sendgrid = '❌ Failed';
            }
        } else {
            results.sendgrid = '⚠️ Not configured';
        }

        // Test Mailchimp
        if (process.env.MAILCHIMP_API_KEY) {
            try {
                const mailchimpResult = await this.mailchimp.testConnection();
                results.mailchimp = mailchimpResult.success ? '✅ Working' : '❌ Failed';
            } catch (error) {
                results.mailchimp = '❌ Failed';
            }
        } else {
            results.mailchimp = '⚠️ Not configured';
        }

        // Test fallback
        if (process.env.SMTP_USER && process.env.SMTP_PASS) {
            results.fallback = '✅ Available';
        } else {
            results.fallback = '⚠️ Not configured';
        }

        return results;
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

module.exports = EnhancedEmailService;
