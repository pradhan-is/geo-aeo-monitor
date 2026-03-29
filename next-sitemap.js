const siteUrl = 'https://www.pradhan.is';

module.exports = {
    siteUrl,
    changefreq: 'daily',
    priority: 0.7,
    generateRobotsTxt: true,
    robotsTxtOptions: {
        policies: [
            { userAgent: '*', allow: '/', disallow: '/app/' },
        ],
        additionalSitemaps: [
            siteUrl + '/sitemap.xml',
        ],
    },
    exclude: [
        '/app/*',
        '/api/*',
    ],
}
