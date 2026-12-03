/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    const apiBase = process.env.API_URL || 'http://localhost:5000';
    return [
      {
        source: '/api/:path*',
        destination: `${apiBase}/api/:path*`
      },
      {
        source: '/uploads/:path*',
        destination: `${apiBase}/uploads/:path*`
      }
    ];
  }
};

module.exports = nextConfig;
