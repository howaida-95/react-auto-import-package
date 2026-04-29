import { withReactAutoImportWebpack } from "../../dist/webpack.js";

/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack(config) {
    return withReactAutoImportWebpack(config);
  }
};

export default nextConfig;
