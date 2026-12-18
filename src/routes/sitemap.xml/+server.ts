import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ url }) => {
	const baseUrl = process.env.ORIGIN ?? url.origin;
	const pages = [
		{ path: '/', changefreq: 'weekly', priority: '1.0' },
		{ path: '/register', changefreq: 'monthly', priority: '0.6' },
		{ path: '/login', changefreq: 'monthly', priority: '0.5' }
	];

	const urlsXml = pages
		.map(
			(p) => `  <url>
    <loc>${baseUrl}${p.path}</loc>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`
		)
		.join('\n');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>`;

	return new Response(xml, {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
};
