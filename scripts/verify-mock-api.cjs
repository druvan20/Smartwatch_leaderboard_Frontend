/** Verifies the custom mock API (not plain json-server) is running on :8080 */
const http = require('http');

const port = process.env.PORT || 8080;

http
  .get(`http://localhost:${port}/health`, (res) => {
    let body = '';
    res.on('data', (chunk) => {
      body += chunk;
    });
    res.on('end', () => {
      try {
        const data = JSON.parse(body);
        if (data.api === 'smartwatch-mock-v1') {
          console.log(`OK: Custom mock API on http://localhost:${port}`);
          process.exit(0);
        }
        console.error(
          `Wrong server on port ${port}. GET /health did not return api: smartwatch-mock-v1.`,
        );
        console.error('Kill the process on 8080, then run: npm run mock-api');
        process.exit(1);
      } catch {
        console.error(`Invalid /health response on port ${port}. Run: npm run mock-api`);
        process.exit(1);
      }
    });
  })
  .on('error', () => {
    console.error(`Nothing listening on http://localhost:${port}. Run: npm run mock-api`);
    process.exit(1);
  });
