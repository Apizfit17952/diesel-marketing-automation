const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const moment = require('moment');

class AnalyticsService {
    constructor() {
        this.dbPath = path.join(__dirname, '../../data/marketing.db');
        this.initDatabase();
    }

    initDatabase() {
        this.db = new sqlite3.Database(this.dbPath);
        
        this.db.serialize(() => {
            this.db.run(`
                CREATE TABLE IF NOT EXISTS clicks (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                    source TEXT,
                    industry TEXT,
                    country TEXT,
                    city TEXT,
                    ip_address TEXT,
                    user_agent TEXT,
                    referrer TEXT,
                    converted BOOLEAN DEFAULT FALSE
                )
            `);
            
            this.db.run(`
                CREATE TABLE IF NOT EXISTS campaigns (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    campaign_name TEXT,
                    platform TEXT,
                    industry TEXT,
                    budget REAL,
                    clicks INTEGER DEFAULT 0,
                    conversions INTEGER DEFAULT 0,
                    cost_per_click REAL,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `);
            
            this.db.run(`
                CREATE TABLE IF NOT EXISTS daily_stats (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    date DATE,
                    total_clicks INTEGER DEFAULT 0,
                    total_conversions INTEGER DEFAULT 0,
                    unique_visitors INTEGER DEFAULT 0,
                    top_source TEXT,
                    top_industry TEXT,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `);
        });
    }

    async trackClick(queryParams) {
        const { source, industry, country, city, ip, user_agent, referrer } = queryParams;
        
        return new Promise((resolve, reject) => {
            const stmt = this.db.prepare(`
                INSERT INTO clicks (source, industry, country, city, ip_address, user_agent, referrer)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `);
            
            stmt.run([source, industry, country, city, ip, user_agent, referrer], function(err) {
                if (err) {
                    reject(err);
                } else {
                    console.log(`📊 Click tracked: ${source} - ${industry || 'general'}`);
                    resolve(this.lastID);
                }
            });
            
            stmt.finalize();
        });
    }

    async getAnalytics(dateRange = '7days') {
        const startDate = moment().subtract(7, 'days').format('YYYY-MM-DD');
        
        return new Promise((resolve, reject) => {
            const query = `
                SELECT 
                    source,
                    industry,
                    COUNT(*) as clicks,
                    COUNT(DISTINCT ip_address) as unique_visitors,
                    SUM(CASE WHEN converted = 1 THEN 1 ELSE 0 END) as conversions
                FROM clicks 
                WHERE timestamp >= ?
                GROUP BY source, industry
                ORDER BY clicks DESC
            `;
            
            this.db.all(query, [startDate], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    const analytics = this.processAnalyticsData(rows);
                    resolve(analytics);
                }
            });
        });
    }

    processAnalyticsData(rawData) {
        const totalClicks = rawData.reduce((sum, row) => sum + row.clicks, 0);
        const totalConversions = rawData.reduce((sum, row) => sum + row.conversions, 0);
        const totalUniqueVisitors = rawData.reduce((sum, row) => sum + row.unique_visitors, 0);
        
        // Group by source
        const sourceData = rawData.reduce((acc, row) => {
            if (!acc[row.source]) {
                acc[row.source] = { clicks: 0, conversions: 0, unique_visitors: 0 };
            }
            acc[row.source].clicks += row.clicks;
            acc[row.source].conversions += row.conversions;
            acc[row.source].unique_visitors += row.unique_visitors;
            return acc;
        }, {});
        
        // Group by industry
        const industryData = rawData.reduce((acc, row) => {
            const industry = row.industry || 'general';
            if (!acc[industry]) {
                acc[industry] = { clicks: 0, conversions: 0, unique_visitors: 0 };
            }
            acc[industry].clicks += row.clicks;
            acc[industry].conversions += row.conversions;
            acc[industry].unique_visitors += row.unique_visitors;
            return acc;
        }, {});
        
        // Find top performers
        const topSource = Object.entries(sourceData).sort((a, b) => b[1].clicks - a[1].clicks)[0];
        const topIndustry = Object.entries(industryData).sort((a, b) => b[1].clicks - a[1].clicks)[0];
        
        return {
            summary: {
                total_clicks: totalClicks,
                total_conversions: totalConversions,
                total_unique_visitors: totalUniqueVisitors,
                conversion_rate: totalClicks > 0 ? (totalConversions / totalClicks * 100).toFixed(2) : 0,
                top_source: topSource ? topSource[0] : 'N/A',
                top_industry: topIndustry ? topIndustry[0] : 'N/A'
            },
            by_source: sourceData,
            by_industry: industryData,
            detailed_data: rawData
        };
    }

    async recordCampaignPerformance(campaignData) {
        const { campaignName, platform, industry, budget, clicks, conversions, costPerClick } = campaignData;
        
        return new Promise((resolve, reject) => {
            const stmt = this.db.prepare(`
                INSERT OR REPLACE INTO campaigns 
                (campaign_name, platform, industry, budget, clicks, conversions, cost_per_click, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
            `);
            
            stmt.run([campaignName, platform, industry, budget, clicks, conversions, costPerClick], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve(this.lastID);
                }
            });
            
            stmt.finalize();
        });
    }

    async getGeographicDistribution() {
        return new Promise((resolve, reject) => {
            const query = `
                SELECT 
                    country,
                    city,
                    COUNT(*) as clicks,
                    COUNT(DISTINCT ip_address) as unique_visitors
                FROM clicks 
                WHERE timestamp >= datetime('now', '-7 days')
                GROUP BY country, city
                ORDER BY clicks DESC
                LIMIT 20
            `;
            
            this.db.all(query, [], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    async getEngagementTrends() {
        return new Promise((resolve, reject) => {
            const query = `
                SELECT 
                    DATE(timestamp) as date,
                    source,
                    COUNT(*) as clicks,
                    COUNT(DISTINCT ip_address) as unique_visitors
                FROM clicks 
                WHERE timestamp >= datetime('now', '-30 days')
                GROUP BY DATE(timestamp), source
                ORDER BY date DESC, clicks DESC
            `;
            
            this.db.all(query, [], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    async updateConversion(clickId, converted = true) {
        return new Promise((resolve, reject) => {
            this.db.run(
                'UPDATE clicks SET converted = ? WHERE id = ?',
                [converted, clickId],
                function(err) {
                    if (err) {
                        reject(err);
                    } else {
                        resolve(this.changes);
                    }
                }
            );
        });
    }

    close() {
        if (this.db) {
            this.db.close();
        }
    }
}

module.exports = AnalyticsService;
