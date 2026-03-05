const siteUrl = 'https://www.pradhan.is';

module.exports = {
    siteUrl,
    changefreq: 'daily',
    priority: 0.7,
    generateRobotsTxt: true,
    robotsTxtOption: {
        policies: [
            {userAgent: "*", "allow": "/"}
        ]
    },
    exclude: [
        ".env",
        ".next"
    ]
}