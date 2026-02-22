const AnalyticsService = require('./AnalyticsService');
const moment = require('moment');
const path = require('path');
const fs = require('fs');

class ReportGenerator {
    constructor() {
        this.analytics = new AnalyticsService();
    }

    async generateDailyReport() {
        console.log('📋 Generating daily marketing report...');
        
        try {
            const reportDate = moment().format('YYYY-MM-DD');
            
            // Gather all data
            const analytics = await this.analytics.getAnalytics();
            const geographicData = await this.analytics.getGeographicDistribution();
            const engagementTrends = await this.analytics.getEngagementTrends();
            
            // Generate report
            const report = {
                date: reportDate,
                generated_at: moment().format('YYYY-MM-DD HH:mm:ss'),
                summary: this.generateSummary(analytics),
                detailed_analytics: analytics,
                geographic_distribution: geographicData,
                engagement_trends: engagementTrends,
                recommendations: this.generateRecommendations(analytics),
                key_insights: this.generateKeyInsights(analytics, geographicData, engagementTrends)
            };
            
            // Save report to file
            await this.saveReportToFile(report);
            
            // Log summary
            this.logReportSummary(report);
            
            console.log('✅ Daily report generated successfully');
            return report;
        } catch (error) {
            console.error('❌ Error generating daily report:', error);
            throw error;
        }
    }

    generateSummary(analytics) {
        const { summary } = analytics;
        
        return {
            total_clicks: summary.total_clicks,
            total_conversions: summary.total_conversions,
            conversion_rate: `${summary.conversion_rate}%`,
            unique_visitors: summary.total_unique_visitors,
            top_performing_source: summary.top_source,
            top_performing_industry: summary.top_industry,
            performance_grade: this.calculatePerformanceGrade(summary.conversion_rate),
            trend_direction: this.calculateTrendDirection(analytics)
        };
    }

    calculatePerformanceGrade(conversionRate) {
        const rate = parseFloat(conversionRate);
        
        if (rate >= 5.0) return 'A+';
        if (rate >= 3.0) return 'A';
        if (rate >= 2.0) return 'B';
        if (rate >= 1.0) return 'C';
        if (rate >= 0.5) return 'D';
        return 'F';
    }

    calculateTrendDirection(analytics) {
        // Simple trend calculation based on source distribution
        const sources = Object.keys(analytics.by_source);
        if (sources.length === 0) return 'insufficient_data';
        
        // If we have multiple sources with decent performance, trend is positive
        const performingSources = sources.filter(source => 
            analytics.by_source[source].clicks >= 5
        );
        
        if (performingSources.length >= 3) return 'upward';
        if (performingSources.length >= 2) return 'stable';
        return 'downward';
    }

    generateRecommendations(analytics) {
        const recommendations = [];
        const { summary } = analytics;
        
        // Conversion rate recommendations
        if (parseFloat(summary.conversion_rate) < 2.0) {
            recommendations.push({
                priority: 'high',
                category: 'conversion_optimization',
                title: 'Improve Conversion Rate',
                description: `Current conversion rate is ${summary.conversion_rate}%. Consider optimizing landing page and ad creative.`,
                action_items: [
                    'A/B test ad copy and images',
                    'Improve landing page load speed',
                    'Add clear call-to-action buttons',
                    'Test different offers or incentives'
                ]
            });
        }
        
        // Source optimization recommendations
        if (summary.top_source !== 'N/A') {
            const topSourceData = analytics.by_source[summary.top_source];
            if (topSourceData && topSourceData.clicks > 20) {
                recommendations.push({
                    priority: 'medium',
                    category: 'budget_optimization',
                    title: `Scale ${summary.top_source} Campaigns`,
                    description: `${summary.top_source} is performing well with ${topSourceData.clicks} clicks. Consider increasing budget.`,
                    action_items: [
                        `Increase ${summary.top_source} budget by 20-30%`,
                        'Create additional ad variations',
                        'Expand targeting within this channel'
                    ]
                });
            }
        }
        
        // Industry focus recommendations
        if (summary.top_industry !== 'N/A' && summary.top_industry !== 'general') {
            recommendations.push({
                priority: 'medium',
                category: 'targeting_optimization',
                title: `Focus on ${summary.top_industry} Industry`,
                description: `${summary.top_industry} industry shows highest engagement. Create specialized content.`,
                action_items: [
                    `Develop industry-specific ad copy`,
                    'Create case studies for this industry',
                    'Adjust bidding strategy for industry keywords'
                ]
            });
        }
        
        // Traffic volume recommendations
        if (summary.total_clicks < 50) {
            recommendations.push({
                priority: 'high',
                category: 'traffic_generation',
                title: 'Increase Traffic Volume',
                description: `Total clicks (${summary.total_clicks}) are low. Need to increase reach.`,
                action_items: [
                    'Increase overall campaign budget',
                    'Expand keyword targeting',
                    'Add new advertising channels',
                    'Improve ad quality scores'
                ]
            });
        }
        
        return recommendations;
    }

    generateKeyInsights(analytics, geographicData, engagementTrends) {
        const insights = [];
        
        // Click volume insight
        const { summary } = analytics;
        if (summary.total_clicks > 100) {
            insights.push({
                type: 'positive',
                title: 'Strong Click Volume',
                description: `Generated ${summary.total_clicks} clicks, indicating good ad visibility and interest.`
            });
        } else if (summary.total_clicks < 20) {
            insights.push({
                type: 'concern',
                title: 'Low Click Volume',
                description: `Only ${summary.total_clicks} clicks generated. Consider increasing budget or expanding reach.`
            });
        }
        
        // Conversion insight
        if (parseFloat(summary.conversion_rate) > 3.0) {
            insights.push({
                type: 'positive',
                title: 'Excellent Conversion Rate',
                description: `Conversion rate of ${summary.conversion_rate}% is well above industry average.`
            });
        } else if (parseFloat(summary.conversion_rate) < 1.0) {
            insights.push({
                type: 'concern',
                title: 'Low Conversion Rate',
                description: `Conversion rate of ${summary.conversion_rate}% needs improvement through better targeting or landing page optimization.`
            });
        }
        
        // Geographic insight
        if (geographicData.length > 0) {
            const topCountry = geographicData[0];
            insights.push({
                type: 'informational',
                title: 'Top Geographic Market',
                description: `${topCountry.country} leads with ${topCountry.clicks} clicks. Consider geo-targeted campaigns.`
            });
        }
        
        // Multi-channel performance insight
        const sourceCount = Object.keys(analytics.by_source).length;
        if (sourceCount >= 3) {
            insights.push({
                type: 'positive',
                title: 'Diversified Traffic Sources',
                description: `Traffic coming from ${sourceCount} different sources shows good channel diversification.`
            });
        } else if (sourceCount === 1) {
            insights.push({
                type: 'concern',
                title: 'Single Source Dependency',
                description: 'Relying on only one traffic source. Consider diversifying marketing channels.'
            });
        }
        
        return insights;
    }

    async saveReportToFile(report) {
        const reportsDir = path.join(__dirname, '../../data/reports');
        
        // Create reports directory if it doesn't exist
        if (!fs.existsSync(reportsDir)) {
            fs.mkdirSync(reportsDir, { recursive: true });
        }
        
        const filename = `daily-report-${report.date}.json`;
        const filepath = path.join(reportsDir, filename);
        
        fs.writeFileSync(filepath, JSON.stringify(report, null, 2));
        console.log(`📁 Report saved to: ${filepath}`);
    }

    logReportSummary(report) {
        console.log('\n📊 DAILY MARKETING REPORT SUMMARY');
        console.log('=====================================');
        console.log(`📅 Date: ${report.date}`);
        console.log(`🖱️  Total Clicks: ${report.summary.total_clicks}`);
        console.log(`🎯 Total Conversions: ${report.summary.total_conversions}`);
        console.log(`📈 Conversion Rate: ${report.summary.conversion_rate}`);
        console.log(`👥 Unique Visitors: ${report.summary.unique_visitors}`);
        console.log(`🏆 Top Source: ${report.summary.top_performing_source}`);
        console.log(`🏭 Top Industry: ${report.summary.top_performing_industry}`);
        console.log(`⭐ Performance Grade: ${report.summary.performance_grade}`);
        console.log(`📊 Trend: ${report.summary.trend_direction}`);
        console.log(`💡 Key Insights: ${report.key_insights.length}`);
        console.log(`🎯 Recommendations: ${report.recommendations.length}`);
        console.log('=====================================\n');
    }

    async generateWeeklyReport() {
        console.log('📋 Generating weekly marketing report...');
        
        try {
            const reportDate = moment().format('YYYY-[W]WW');
            
            // Get weekly data (would need to modify analytics service for weekly range)
            const analytics = await this.analytics.getAnalytics('7days');
            const geographicData = await this.analytics.getGeographicDistribution();
            
            const weeklyReport = {
                type: 'weekly',
                date: reportDate,
                generated_at: moment().format('YYYY-MM-DD HH:mm:ss'),
                summary: this.generateSummary(analytics),
                detailed_analytics: analytics,
                geographic_distribution: geographicData,
                week_over_week_comparison: await this.generateWeekOverWeekComparison(),
                recommendations: this.generateRecommendations(analytics)
            };
            
            // Save weekly report
            const reportsDir = path.join(__dirname, '../../data/reports');
            const filename = `weekly-report-${reportDate}.json`;
            const filepath = path.join(reportsDir, filename);
            
            fs.writeFileSync(filepath, JSON.stringify(weeklyReport, null, 2));
            
            console.log('✅ Weekly report generated successfully');
            return weeklyReport;
        } catch (error) {
            console.error('❌ Error generating weekly report:', error);
            throw error;
        }
    }

    async generateWeekOverWeekComparison() {
        // This would compare current week with previous week
        // For now, return placeholder data
        return {
            clicks_change: '+15%',
            conversions_change: '+8%',
            conversion_rate_change: '-0.3%',
            budget_change: '+10%'
        };
    }
}

module.exports = ReportGenerator;
