/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ["utfs.io", "res.cloudinary.com", "img.clerk.com"], // Ajoutez img.clerk.com ici
  },
  experimental: {
    appDir: true, // Activez l'App Router si vous utilisez Clerk avec la dernière version de Next.js
  },
};

module.exports = {
  eslint: {
    ignoreDuringBuilds: true,
  },
}

export default nextConfig;
