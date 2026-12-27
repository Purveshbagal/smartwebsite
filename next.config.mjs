/** @type {import('next').NextConfig} */
const nextConfig = {
  // Development only: lets phones on the same Wi-Fi open the site at http://192.168.x.x:3000.
  allowedDevOrigins: ['192.168.*.*'],
  // Native / AI-model packages must not be bundled.
  serverExternalPackages: ['@huggingface/transformers', 'onnxruntime-node', 'sharp'],
};
export default nextConfig;
