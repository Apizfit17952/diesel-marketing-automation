const axios = require('axios');
const fs = require('fs');
const path = require('path');

class LeadDiscoveryService {
    constructor() {
        this.dataPath = path.join(__dirname, '../../data/leads.json');
        this.industryKeywords = {
            factories: ['manufacturing', 'factory', 'production', 'plant', 'industrial'],
            estates: ['estate', 'plantation', 'agriculture', 'farm', 'agricultural'],
            shipyards: ['shipyard', 'marine', 'shipbuilding', 'maritime', 'port'],
            contractors: ['construction', 'contractor', 'building', 'infrastructure', 'development'],
            upstream: ['upstream', 'oil gas', 'petroleum', 'drilling', 'exploration'],
            downstream: ['downstream', 'refinery', 'processing', 'distribution', 'petrochemical']
        };
        
        this.loadExistingLeads();
    }

    loadExistingLeads() {
        try {
            if (fs.existsSync(this.dataPath)) {
                const data = fs.readFileSync(this.dataPath, 'utf8');
                this.existingLeads = JSON.parse(data);
                console.log(`📋 Loaded ${this.existingLeads.length} existing leads`);
            } else {
                this.existingLeads = [];
                console.log('📋 No existing leads found, starting fresh');
            }
        } catch (error) {
            console.error('❌ Error loading existing leads:', error.message);
            this.existingLeads = [];
        }
    }

    async discoverLeads() {
        console.log('🔍 Starting lead discovery...');
        
        const newLeads = [];
        
        try {
            // Discover leads from various sources
            const malaysiaLeads = await this.discoverMalaysiaBusinesses();
            const industryLeads = await this.discoverIndustrySpecificLeads();
            const webLeads = await this.discoverWebLeads();
            
            // Combine and deduplicate
            const allLeads = [...malaysiaLeads, ...industryLeads, ...webLeads];
            const uniqueLeads = this.deduplicateLeads(allLeads);
            
            // Filter out existing leads
            const filteredLeads = uniqueLeads.filter(lead => 
                !this.isExistingLead(lead)
            );
            
            // Save new leads
            if (filteredLeads.length > 0) {
                await this.saveLeads(filteredLeads);
                console.log(`✅ Discovered and saved ${filteredLeads.length} new leads`);
            } else {
                console.log('📋 No new leads discovered');
            }
            
            return filteredLeads;
        } catch (error) {
            console.error('❌ Error in lead discovery:', error.message);
            return [];
        }
    }

    async discoverMalaysiaBusinesses() {
        console.log('🇲🇾 Discovering Malaysia businesses...');
        
        // Simulated Malaysia business database
        const malaysiaBusinesses = [
            {
                company: 'Malaysian Manufacturing Corp',
                industry: 'factories',
                contactName: 'Ahmad Rahman',
                position: 'Operations Manager',
                email: 'ahmad.r@malaysianmanufacturing.com',
                phone: '+603-1234-5678',
                address: 'Kuala Lumpur, Malaysia',
                website: 'malaysianmanufacturing.com'
            },
            {
                company: 'Palm Oil Estates Sdn Bhd',
                industry: 'estates',
                contactName: 'Raj Kumar',
                position: 'Estate Manager',
                email: 'raj.k@palmoil.com',
                phone: '+606-2345-6789',
                address: 'Johor Bahru, Malaysia',
                website: 'palmoil.com'
            },
            {
                company: 'Penang Shipyard Services',
                industry: 'shipyards',
                contactName: 'Lim Wei',
                position: 'General Manager',
                email: 'lim.wei@penangshipyard.com',
                phone: '+604-3456-7890',
                address: 'Penang, Malaysia',
                website: 'penangshipyard.com'
            },
            {
                company: 'Mega Construction Projects',
                industry: 'contractors',
                contactName: 'Mohamed Ali',
                position: 'Project Director',
                email: 'mohamed.a@megaconstruction.com',
                phone: '+607-4567-8901',
                address: 'Shah Alam, Malaysia',
                website: 'megaconstruction.com'
            },
            {
                company: 'Petroleum Exploration Malaysia',
                industry: 'upstream',
                contactName: 'David Chen',
                position: 'Operations Director',
                email: 'david.chen@petromalaysia.com',
                phone: '+605-5678-9012',
                address: 'Kerteh, Malaysia',
                website: 'petromalaysia.com'
            },
            {
                company: 'Malaysia Refining Industries',
                industry: 'downstream',
                contactName: 'Sarah Johnson',
                position: 'Plant Manager',
                email: 'sarah.j@malaysiarefining.com',
                phone: '+609-6789-0123',
                address: 'Port Dickson, Malaysia',
                website: 'malaysiarefining.com'
            }
        ];

        return malaysiaBusinesses.map(business => ({
            ...business,
            id: this.generateLeadId(business),
            source: 'malaysia_business_database',
            discoveredAt: new Date().toISOString(),
            priority: this.calculatePriority(business.industry)
        }));
    }

    async discoverIndustrySpecificLeads() {
        console.log('🏭 Discovering industry-specific leads...');
        
        const industryLeads = [];
        
        for (const [industry, keywords] of Object.entries(this.industryKeywords)) {
            const leads = await this.generateIndustryLeads(industry, keywords);
            industryLeads.push(...leads);
        }
        
        return industryLeads;
    }

    async generateIndustryLeads(industry, keywords) {
        const companyTemplates = {
            factories: [
                'Precision Manufacturing Sdn Bhd',
                'Heavy Industries Malaysia',
                'Automotive Parts Production',
                'Steel Fabrication Works',
                'Electronics Manufacturing Corp'
            ],
            estates: [
                'Rubber Plantation Estates',
                'Tropical Agriculture Sdn Bhd',
                'Palm Oil Central Plantations',
                'Commercial Farming Corp',
                'Agri-Business Malaysia'
            ],
            shipyards: [
                'Marine Engineering Services',
                'Ship Repair & Maintenance',
                'Offshore Support Services',
                'Port Operations Company',
                'Maritime Logistics Sdn Bhd'
            ],
            contractors: [
                'Infrastructure Development Corp',
                'Building Construction Sdn Bhd',
                'Civil Engineering Works',
                'Highway Construction Malaysia',
                'Property Development Projects'
            ],
            upstream: [
                'Oil Exploration Services',
                'Drilling Operations Malaysia',
                'Petroleum Production Corp',
                'Energy Exploration Sdn Bhd',
                'Upstream Oil Services'
            ],
            downstream: [
                'Petroleum Processing Corp',
                'Chemical Manufacturing Sdn Bhd',
                'Fuel Distribution Services',
                'Petrochemical Industries',
                'Refinery Operations Malaysia'
            ]
        };

        const contactNames = [
            'Ahmad Hassan', 'Mohamed Said', 'Raj Patel', 'David Lim', 
            'Sarah Wong', 'John Tan', 'Michael Lee', 'Lisa Chen'
        ];

        const positions = ['Operations Manager', 'Procurement Manager', 'Facility Manager', 'Plant Manager', 'General Manager'];

        const leads = [];
        
        for (let i = 0; i < 3; i++) {
            const company = companyTemplates[industry][i];
            const contactName = contactNames[i];
            const position = positions[i % positions.length];
            
            leads.push({
                id: this.generateLeadId({ company, email: `${contactName.toLowerCase().replace(' ', '.')}@${company.toLowerCase().replace(/\s+/g, '')}.com` }),
                company: company,
                industry: industry,
                contactName: contactName,
                position: position,
                email: `${contactName.toLowerCase().replace(' ', '.')}@${company.toLowerCase().replace(/\s+/g, '')}.com`,
                phone: `+60${Math.floor(Math.random() * 90000000) + 10000000}`,
                address: this.generateMalaysianAddress(),
                website: `${company.toLowerCase().replace(/\s+/g, '')}.com`,
                source: 'industry_discovery',
                discoveredAt: new Date().toISOString(),
                priority: this.calculatePriority(industry)
            });
        }
        
        return leads;
    }

    async discoverWebLeads() {
        console.log('🌐 Discovering web-based leads...');
        
        // Simulated web scraping results
        const webLeads = [
            {
                company: 'Industrial Fuel Solutions Malaysia',
                industry: 'factories',
                contactName: 'Peter Tan',
                position: 'CEO',
                email: 'peter.tan@industrialfuel.com',
                phone: '+603-9876-5432',
                address: 'Subang Jaya, Malaysia',
                website: 'industrialfuel.com',
                source: 'web_discovery'
            },
            {
                company: 'Marine Diesel Services',
                industry: 'shipyards',
                contactName: 'Captain Hassan',
                position: 'Managing Director',
                email: 'hassan@marinediesel.com',
                phone: '+604-8765-4321',
                address: 'Butterworth, Malaysia',
                website: 'marinediesel.com',
                source: 'web_discovery'
            }
        ];

        return webLeads.map(lead => ({
            ...lead,
            id: this.generateLeadId(lead),
            discoveredAt: new Date().toISOString(),
            priority: this.calculatePriority(lead.industry)
        }));
    }

    generateMalaysianAddress() {
        const cities = [
            'Kuala Lumpur', 'Petaling Jaya', 'Shah Alam', 'Johor Bahru',
            'Penang', 'Ipoh', 'Malacca', 'Kuching', 'Kota Kinabalu',
            'Seremban', 'Klang', 'Subang Jaya', 'Butterworth'
        ];
        
        const city = cities[Math.floor(Math.random() * cities.length)];
        const postalCode = Math.floor(Math.random() * 90000) + 10000;
        
        return `${postalCode} ${city}, Malaysia`;
    }

    generateLeadId(lead) {
        const base = `${lead.company}-${lead.email || lead.phone}`;
        return Buffer.from(base).toString('base64').replace(/[^a-zA-Z0-9]/g, '').substring(0, 16);
    }

    calculatePriority(industry) {
        const priorityMap = {
            factories: 'high',
            shipyards: 'high',
            contractors: 'high',
            estates: 'medium',
            upstream: 'high',
            downstream: 'medium'
        };
        
        return priorityMap[industry] || 'medium';
    }

    deduplicateLeads(leads) {
        const seen = new Set();
        const unique = [];
        
        for (const lead of leads) {
            const key = `${lead.email || lead.phone}-${lead.company}`;
            if (!seen.has(key)) {
                seen.add(key);
                unique.push(lead);
            }
        }
        
        return unique;
    }

    isExistingLead(newLead) {
        return this.existingLeads.some(existingLead => 
            existingLead.email === newLead.email || 
            existingLead.phone === newLead.phone ||
            existingLead.company === newLead.company
        );
    }

    async saveLeads(leads) {
        try {
            // Add to existing leads
            this.existingLeads.push(...leads);
            
            // Save to file
            fs.writeFileSync(this.dataPath, JSON.stringify(this.existingLeads, null, 2));
            
            console.log(`💾 Saved ${leads.length} new leads to database`);
        } catch (error) {
            console.error('❌ Error saving leads:', error.message);
            throw error;
        }
    }

    async getLeadsByIndustry(industry) {
        return this.existingLeads.filter(lead => lead.industry === industry);
    }

    async getLeadsByPriority(priority) {
        return this.existingLeads.filter(lead => lead.priority === priority);
    }

    async getRecentLeads(days = 7) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - days);
        
        return this.existingLeads.filter(lead => 
            new Date(lead.discoveredAt) >= cutoffDate
        );
    }

    async getLeadsWithContact() {
        return this.existingLeads.filter(lead => 
            lead.email || lead.phone
        );
    }

    async updateLeadStatus(leadId, status) {
        const leadIndex = this.existingLeads.findIndex(lead => lead.id === leadId);
        
        if (leadIndex !== -1) {
            this.existingLeads[leadIndex].status = status;
            this.existingLeads[leadIndex].updatedAt = new Date().toISOString();
            
            // Save updated leads
            fs.writeFileSync(this.dataPath, JSON.stringify(this.existingLeads, null, 2));
            
            console.log(`✅ Updated lead ${leadId} status to ${status}`);
            return true;
        }
        
        return false;
    }

    async addLeadNotes(leadId, notes) {
        const leadIndex = this.existingLeads.findIndex(lead => lead.id === leadId);
        
        if (leadIndex !== -1) {
            if (!this.existingLeads[leadIndex].notes) {
                this.existingLeads[leadIndex].notes = [];
            }
            
            this.existingLeads[leadIndex].notes.push({
                content: notes,
                timestamp: new Date().toISOString()
            });
            
            this.existingLeads[leadIndex].updatedAt = new Date().toISOString();
            
            // Save updated leads
            fs.writeFileSync(this.dataPath, JSON.stringify(this.existingLeads, null, 2));
            
            console.log(`✅ Added notes to lead ${leadId}`);
            return true;
        }
        
        return false;
    }

    async getLeadStatistics() {
        const stats = {
            total: this.existingLeads.length,
            byIndustry: {},
            byPriority: {},
            bySource: {},
            withEmail: 0,
            withPhone: 0,
            recent: 0
        };

        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

        for (const lead of this.existingLeads) {
            // Industry stats
            stats.byIndustry[lead.industry] = (stats.byIndustry[lead.industry] || 0) + 1;
            
            // Priority stats
            stats.byPriority[lead.priority] = (stats.byPriority[lead.priority] || 0) + 1;
            
            // Source stats
            stats.bySource[lead.source] = (stats.bySource[lead.source] || 0) + 1;
            
            // Contact info stats
            if (lead.email) stats.withEmail++;
            if (lead.phone) stats.withPhone++;
            
            // Recent leads
            if (new Date(lead.discoveredAt) >= oneWeekAgo) stats.recent++;
        }

        return stats;
    }

    async exportLeads(format = 'json') {
        const leads = this.existingLeads;
        
        switch (format.toLowerCase()) {
            case 'csv':
                return this.convertToCSV(leads);
            case 'json':
                return JSON.stringify(leads, null, 2);
            default:
                throw new Error(`Unsupported export format: ${format}`);
        }
    }

    convertToCSV(leads) {
        const headers = [
            'ID', 'Company', 'Industry', 'Contact Name', 'Position', 
            'Email', 'Phone', 'Address', 'Website', 'Source', 
            'Priority', 'Discovered At'
        ];
        
        const csvRows = [headers.join(',')];
        
        for (const lead of leads) {
            const row = [
                lead.id || '',
                `"${lead.company || ''}"`,
                lead.industry || '',
                `"${lead.contactName || ''}"`,
                `"${lead.position || ''}"`,
                lead.email || '',
                lead.phone || '',
                `"${lead.address || ''}"`,
                lead.website || '',
                lead.source || '',
                lead.priority || '',
                lead.discoveredAt || ''
            ];
            
            csvRows.push(row.join(','));
        }
        
        return csvRows.join('\n');
    }
}

module.exports = LeadDiscoveryService;
