const siteUrl = 'https://www.santoshpradhan.com';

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