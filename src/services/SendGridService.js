const sendgrid = require('@sendgrid/mail');

class SendGridService {
    constructor() {
        this.apiKey = process.env.SENDGRID_API_KEY;
        this.fromEmail = process.env.SMTP_USER || 'noreply@dieselsupply.com';
        
        if (this.apiKey) {
            sendgrid.setApiKey(this.apiKey);
            console.log('✅ SendGrid service initialized');
        } else {
            console.warn('⚠️  SendGrid API key not found - using fallback');
        }
    }

    async sendEmail(emailData) {
        if (!this.apiKey) {
            console.log('🔄 SendGrid not configured, using fallback email service');
            return this.sendFallbackEmail(emailData);
        }

        const { to, subject, html, text, from } = emailData;
        
        try {
            const msg = {
                to: to,
                from: from || this.fromEmail,
                subject: subject,
                html: html,
                text: text
            };

            const response = await sendgrid.send(msg);
            console.log(`✅ SendGrid email sent to: ${to}`);
            return { success: true, messageId: response[0].headers['x-message-id'] };
        } catch (error) {
            console.error('❌ SendGrid error:', error.message);
            return { success: false, error: error.message };
        }
    }

    async sendBulkEmails(emailList) {
        const results = {
            sent: 0,
            failed: 0,
            errors: []
        };

        for (const emailData of emailList) {
            try {
                const result = await this.sendEmail(emailData);
                if (result.success) {
                    results.sent++;
                } else {
                    results.failed++;
                    results.errors.push({
                        email: emailData.to,
                        error: result.error
                    });
                }
                
                // Rate limiting: 100ms delay between emails
                await this.delay(100);
            } catch (error) {
                results.failed++;
                results.errors.push({
                    email: emailData.to,
                    error: error.message
                });
            }
        }

        return results;
    }

    async sendFallbackEmail(emailData) {
        // Fallback to nodemailer if SendGrid not configured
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

            const { to, subject, html, text } = emailData;
            
            await transporter.sendMail({
                from: `"Diesel Fuel Supply" <${process.env.SMTP_USER}>`,
                to: to,
                subject: subject,
                html: html,
                text: text
            });

            console.log(`✅ Fallback email sent to: ${to}`);
            return { success: true, fallback: true };
        } catch (error) {
            console.error('❌ Fallback email error:', error.message);
            return { success: false, error: error.message };
        }
    }

    async createTemplate(templateData) {
        if (!this.apiKey) {
            return { success: false, error: 'SendGrid not configured' };
        }

        try {
            const template = {
                name: templateData.name,
                generation: 'dynamic'
            };

            const response = await sendgrid.request({
                method: 'POST',
                url: '/v3/templates',
                body: template
            });

            console.log(`✅ SendGrid template created: ${templateData.name}`);
            return { success: true, templateId: response.body.id };
        } catch (error) {
            console.error('❌ Error creating SendGrid template:', error.message);
            return { success: false, error: error.message };
        }
    }

    async sendTemplateEmail(to, templateId, templateData) {
        if (!this.apiKey) {
            return { success: false, error: 'SendGrid not configured' };
        }

        try {
            const msg = {
                to: to,
                from: this.fromEmail,
                templateId: templateId,
                dynamicTemplateData: templateData
            };

            const response = await sendgrid.send(msg);
            console.log(`✅ SendGrid template email sent to: ${to}`);
            return { success: true, messageId: response[0].headers['x-message-id'] };
        } catch (error) {
            console.error('❌ Error sending template email:', error.message);
            return { success: false, error: error.message };
        }
    }

    async getDeliveryStats(messageId) {
        if (!this.apiKey) {
            return { status: 'not_configured' };
        }

        try {
            const response = await sendgrid.request({
                method: 'GET',
                url: `/v3/messages/${messageId}`
            });

            return {
                status: response.body.status,
                opens: response.body.opens_count || 0,
                clicks: response.body.clicks_count || 0,
                last_event: response.body.last_event_time
            };
        } catch (error) {
            console.error('❌ Error getting delivery stats:', error.message);
            return { status: 'error', error: error.message };
        }
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    async sendTestEmail(to) {
        const testEmail = {
            to: to,
            subject: '🧪 Test Email - Diesel Marketing Automation',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #2c3e50;">🚛 Test Email</h2>
                    <p>This is a test email from your Diesel Marketing Automation system.</p>
                    <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <h3>System Status: ✅ Active</h3>
                        <p>Your email marketing system is working correctly!</p>
                    </div>
                    <p>Best regards,<br>Diesel Marketing Automation Team</p>
                </div>
            `,
            text: 'Test Email - Your Diesel Marketing Automation system is working correctly!'
        };

        return this.sendEmail(testEmail);
    }
}

module.exports = SendGridService;
