/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // firebasestorage: images from before prisma/migrate-uploads.ts was run
    domains: ["firebasestorage.googleapis.com", "images.unsplash.com", "cdn.pixabay.com" ,'promptpay.io']
  }
};

export default nextConfig;
