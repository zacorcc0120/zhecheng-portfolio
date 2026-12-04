export default function Home() {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const portfolioPath = `${basePath}/orbit-preview/index.html`;

  // GitHub Pages serves the exported HTML without a request-time redirect.
  return (
    <main id="main">
      <meta httpEquiv="refresh" content={`0;url=${portfolioPath}`} />
      <a href={portfolioPath}>打开作品集</a>
    </main>
  );
}
