const r = await fetch('http://127.0.0.1:3000/src/main.tsx');
console.log('Status:', r.status);
console.log('Content-Type:', r.headers.get('content-type'));
const text = await r.text();
if (r.status !== 200) {
  console.log('ERROR BODY:');
  console.log(text.substring(0, 2000));
} else {
  console.log('Module length:', text.length);
  console.log('First 200 chars:', text.substring(0, 200));
}
