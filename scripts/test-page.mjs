const r = await fetch('http://127.0.0.1:3000/');
console.log('Status:', r.status);
const html = await r.text();
console.log('HTML length:', html.length);
console.log('Has root div:', html.includes('id="root"'));
console.log('Has script:', html.includes('/src/main.tsx'));
console.log('First 500 chars:');
console.log(html.substring(0, 500));
