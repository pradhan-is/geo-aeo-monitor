const siteUrl = 'https://www.abc-corp.com';

module.exports = {
    siteUrl,
    changefreq: 'daily',
    priority: 0.7,
    generateRobotsTxt: true,
    robotsTxtOptions: {
        policies: [
            {
                userAgent: '*',
                allow: '/',
                disallow: ['/api/'],
            },
        ],
        additionalSitemaps: [
            `${siteUrl}/sitemap.xml`,
        ],
    },
    exclude: [
        '/api/*',
        '/404',
    ],
}
