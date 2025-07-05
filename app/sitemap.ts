export default async function sitemap() {
  const baseUrl = "https://www.scoolgui.com";

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
    },
  ];
}
