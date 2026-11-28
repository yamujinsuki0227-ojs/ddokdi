import { once } from 'node:events';
import { server } from './serve.mjs';

if (!server.listening) await once(server, 'listening');
const routes = ['/', '/about/', '/programs/', '/programs/business-ai/', '/programs/senior-smartphone/', '/field/', '/reviews/', '/contact/', '/sitemap/'];
const failures = [];

for (const route of routes) {
  const response = await fetch(`http://127.0.0.1:4173${route}`);
  const text = await response.text();
  if (response.status !== 200) failures.push(`${route}: ${response.status}`);
  if (!text.includes('<main id="main">')) failures.push(`${route}: missing main content`);
}

const missing = await fetch('http://127.0.0.1:4173/not-a-page');
if (missing.status !== 404) failures.push(`/not-a-page: expected 404, received ${missing.status}`);
if (!(await missing.text()).includes('PAGE NOT FOUND')) failures.push('/not-a-page: missing branded 404 content');

await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
if (failures.length) {
  console.error(`Server smoke test failed:\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log(`Server smoke test passed for ${routes.length} routes and branded 404.`);
