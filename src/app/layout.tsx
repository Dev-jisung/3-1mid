import { Footer, Layout, Navbar } from "nextra-theme-docs";
import { Head } from "nextra/components";
import { getPageMap } from "nextra/page-map";
import "nextra-theme-docs/style.css";
import "katex/dist/katex.min.css";
import "./globals.css";

export const metadata = {
  // Define your metadata here
  // For more information on metadata API, see: https://nextjs.org/docs/app/building-your-application/optimizing/metadata
};

const footer = <Footer>MIT {new Date().getFullYear()} © Nextra.</Footer>;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      // Not required, but good for SEO
      lang="en"
      // Required to be set
      dir="ltr"
      // Suggested by `next-themes` package https://github.com/pacocoursey/next-themes#with-app
      suppressHydrationWarning
    >
      <Head
      // ... Your additional head options
      >
        {/* Your additional tags should be passed as `children` of `<Head>` element */}
      </Head>
      <body>
        <Layout
          // banner={banner}
          navbar={
            <Navbar
              logo={
                <div className="flex items-center group cursor-pointer select-none">
                  <span className="text-xl font-bold tracking-tighter transition-colors duration-300">
                    {/* 이름 부분은 기본 색상 (다크모드 대응) */}
                    <span className="text-3xl text-zinc-900 dark:text-white">
                      jisung
                    </span>

                    {/* 점(.)부터 wiki까지 파란색 포인트 + 글로우 효과 */}
                    <span className="text-3xl text-blue-500 drop-shadow-[0_0_8px_rgba(59,130,246,0.4)] transition-all duration-300 group-hover:drop-shadow-[0_0_12px_rgba(59,130,246,0.6)]">
                      .wiki
                    </span>
                  </span>
                </div>
              }
              projectLink="https://github.com/Dev-jisung"
            />
          }
          pageMap={await getPageMap()}
          // docsRepositoryBase="https://github.com/shuding/nextra/tree/main/docs"
          footer={footer}
          // ... Your additional layout options
        >
          {children}
        </Layout>
      </body>
    </html>
  );
}
