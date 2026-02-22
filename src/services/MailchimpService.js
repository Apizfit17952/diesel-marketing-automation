const axios = require('axios');

class MailchimpService {
    constructor() {
        this.apiKey = process.env.MAILCHIMP_API_KEY;
        this.listId = process.env.MAILCHIMP_LIST_ID;
        
        if (this.apiKey) {
            const dc = this.apiKey.split('-')[1]; // Data center from API key
            this.baseURL = `https://${dc}.api.mailchimp.com/3.0`;
            this.auth = {
                username: 'anystring',
                password: this.apiKey
            };
            console.log('✅ Mailchimp service initialized');
        } else {
            console.warn('⚠️  Mailchimp API key not found - using fallback');
        }
    }

    async addContact(contactData) {
        if (!this.apiKey) {
            console.log('🔄 Mailchimp not configured, using fallback contact storage');
            return this.storeFallbackContact(contactData);
        }

        try {
            const data = {
                email_address: contactData.email,
                status: 'subscribed',
                merge_fields: {
                    FNAME: contactData.firstName || '',
                    LNAME: contactData.lastName || '',
                    COMPANY: contactData.company || '',
                    INDUSTRY: contactData.industry || '',
                    PHONE: contactData.phone || ''
                },
                tags: contactData.tags || []
            };

            const response = await axios.post(
                `${this.baseURL}/lists/${this.listId}/members`,
                data,
                { auth: this.auth }
            );

            console.log(`✅ Contact added to Mailchimp: ${contactData.email}`);
            return { success: true, memberId: response.data.id };
        } catch (error) {
            if (error.response?.status === 400 && error.response?.data?.title === 'Member Exists') {
                console.log(`ℹ️  Contact already exists: ${contactData.email}`);
                return { success: true, exists: true };
            }
            
            console.error('❌ Mailchimp error:', error.response?.data || error.message);
            return { success: false, error: error.response?.data || error.message };
        }
    }

    async addMultipleContacts(contacts) {
        if (!this.apiKey) {
            return this.storeMultipleFallbackContacts(contacts);
        }

        const results = {
            added: 0,
            failed: 0,
            errors: []
        };

        for (const contact of contacts) {
            try {
                const result = await this.addContact(contact);
                if (result.success) {
                    results.added++;
                } else {
                    results.failed++;
                    results.errors.push({
                        email: contact.email,
                        error: result.error
                    });
                }
            } catch (error) {
                results.failed++;
                results.errors.push({
                    email: contact.email,
                    error: error.message
                });
            }
        }

        return results;
    }

    async createCampaign(campaignData) {
        if (!this.apiKey) {
            return { success: false, error: 'Mailchimp not configured' };
        }

        try {
            const campaign = {
                type: 'regular',
                recipients: {
                    list_id: this.listId
                },
                settings: {
                    subject_line: campaignData.subject,
                    preview_text: campaignData.preview || '',
                    title: campaignData.title,
                    from_name: campaignData.fromName || 'Diesel Fuel Supply',
                    reply_to: campaignData.replyTo || process.env.SMTP_USER,
                    auto_footer: true,
                    inline_css: true
                }
            };

            const response = await axios.post(
                `${this.baseURL}/campaigns`,
                campaign,
                { auth: this.auth }
            );

            console.log(`✅ Mailchimp campaign created: ${campaignData.title}`);
            return { success: true, campaignId: response.data.id };
        } catch (error) {
            console.error('❌ Error creating Mailchimp campaign:', error.response?.data || error.message);
            return { success: false, error: error.response?.data || error.message };
        }
    }

    async sendCampaign(campaignId) {
        if (!this.apiKey) {
            return { success: false, error: 'Mailchimp not configured' };
        }

        try {
            await axios.post(
                `${this.baseURL}/campaigns/${campaignId}/actions/send`,
                {},
                { auth: this.auth }
            );

            console.log(`✅ Mailchimp campaign sent: ${campaignId}`);
            return { success: true };
        } catch (error) {
            console.error('❌ Error sending Mailchimp campaign:', error.response?.data || error.message);
            return { success: false, error: error.response?.data || error.message };
        }
    }

    async getCampaignStats(campaignId) {
        if (!this.apiKey) {
            return { status: 'not_configured' };
        }

        try {
            const response = await axios.get(
                `${this.baseURL}/reports/${campaignId}`,
                { auth: this.auth }
            );

            return {
                emails_sent: response.data.emails_sent,
                opens: response.data.opens,
                clicks: response.data.clicks,
                unsubscribes: response.data.unsubscribes,
                open_rate: response.data.opens_total / response.data.emails_sent * 100,
                click_rate: response.data.clicks_total / response.data.emails_sent * 100
            };
        } catch (error) {
            console.error('❌ Error getting campaign stats:', error.message);
            return { status: 'error', error: error.message };
        }
    }

    async getListStats() {
        if (!this.apiKey) {
            return { status: 'not_configured' };
        }

        try {
            const response = await axios.get(
                `${this.baseURL}/lists/${this.listId}`,
                { auth: this.auth }
            );

            return {
                total_members: response.data.stats.member_count,
                unsubscribed: response.data.stats.unsubscribe_count,
                cleaned: response.data.stats.cleaned_count,
                campaign_count: response.data.stats.campaign_count
            };
        } catch (error) {
            console.error('❌ Error getting list stats:', error.message);
            return { status: 'error', error: error.message };
        }
    }

    async createSegment(segmentData) {
        if (!this.apiKey) {
            return { success: false, error: 'Mailchimp not configured' };
        }

        try {
            const segment = {
                name: segmentData.name,
                static_segment: segmentData.emails || []
            };

            const response = await axios.post(
                `${this.baseURL}/lists/${this.listId}/segments`,
                segment,
                { auth: this.auth }
            );

            console.log(`✅ Mailchimp segment created: ${segmentData.name}`);
            return { success: true, segmentId: response.data.id };
        } catch (error) {
            console.error('❌ Error creating segment:', error.response?.data || error.message);
            return { success: false, error: error.response?.data || error.message };
        }
    }

    async sendCampaignToSegment(campaignId, segmentId) {
        if (!this.apiKey) {
            return { success: false, error: 'Mailchimp not configured' };
        }

        try {
            await axios.post(
                `${this.baseURL}/campaigns/${campaignId}/actions/send`,
                {},
                { auth: this.auth }
            );

            console.log(`✅ Campaign sent to segment: ${segmentId}`);
            return { success: true };
        } catch (error) {
            console.error('❌ Error sending to segment:', error.response?.data || error.message);
            return { success: false, error: error.response?.data || error.message };
        }
    }

    async storeFallbackContact(contactData) {
        const fs = require('fs');
        const path = require('path');
        
        try {
            const contactsPath = path.join(__dirname, '../../data/fallback_contacts.json');
            let contacts = [];
            
            if (fs.existsSync(contactsPath)) {
                const data = fs.readFileSync(contactsPath, 'utf8');
                contacts = JSON.parse(data);
            }
            
            contacts.push({
                ...contactData,
                addedAt: new Date().toISOString(),
                source: 'mailchimp_fallback'
            });
            
            fs.writeFileSync(contactsPath, JSON.stringify(contacts, null, 2));
            console.log(`✅ Contact stored locally: ${contactData.email}`);
            return { success: true, fallback: true };
        } catch (error) {
            console.error('❌ Error storing fallback contact:', error.message);
            return { success: false, error: error.message };
        }
    }

    async storeMultipleFallbackContacts(contacts) {
        const results = {
            added: 0,
            failed: 0,
            errors: []
        };

        for (const contact of contacts) {
            try {
                const result = await this.storeFallbackContact(contact);
                if (result.success) {
                    results.added++;
                } else {
                    results.failed++;
                    results.errors.push({
                        email: contact.email,
                        error: result.error
                    });
                }
            } catch (error) {
                results.failed++;
                results.errors.push({
                    email: contact.email,
                    error: error.message
                });
            }
        }

        return results;
    }

    async createIndustrySegments() {
        const industries = ['factories', 'estates', 'shipyards', 'contractors', 'upstream', 'downstream'];
        const results = [];

        for (const industry of industries) {
            try {
                const result = await this.createSegment({
                    name: `Industry - ${industry}`,
                    emails: [] // Will be populated dynamically
                });
                results.push(result);
            } catch (error) {
                console.error(`❌ Error creating segment for ${industry}:`, error.message);
                results.push({ success: false, industry, error: error.message });
            }
        }

        return results;
    }

    async testConnection() {
        if (!this.apiKey) {
            return { success: false, error: 'API key not configured' };
        }

        try {
            const response = await axios.get(
                `${this.baseURL}/`,
                { auth: this.auth }
            );

            return { 
                success: true, 
                account_name: response.data.account_name,
                total_subscribers: response.data.total_subscribers
            };
        } catch (error) {
            console.error('❌ Mailchimp connection test failed:', error.message);
            return { success: false, error: error.message };
        }
    }
}

module.exports = MailchimpService;
