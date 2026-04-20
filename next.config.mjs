// next.config.mjs
import nextra from "nextra";

// 단순히 nextra를 초기화만 합니다.
const withNextra = nextra({
  latex: true,
  // contentDirBasePath: "/wiki",
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  // reactStrictMode: true,
  // // 기존에 넣으셨던 리다이렉트 설정
  // async redirects() {
  //   return [{ source: "/", destination: "/resources", permanent: true }];
  // },
};

export default withNextra(nextConfig);
