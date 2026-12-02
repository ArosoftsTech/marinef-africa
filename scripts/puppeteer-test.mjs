import puppeteer from 'puppeteer';

async function check() {
  console.log('Launching browser...');
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  const page = await browser.newPage();

  const errors = [];
  const logs = [];

  page.on('console', msg => {
    const text = `[${msg.type()}] ${msg.text()}`;
    logs.push(text);
    if (msg.type() === 'error') console.log('CONSOLE ERROR:', msg.text());
  });
  page.on('pageerror', err => {
    errors.push(err.toString());
    console.log('PAGE ERROR:', err.toString());
  });
  page.on('requestfailed', request => {
    console.log('REQ FAILED:', request.url(), request.failure()?.errorText);
  });

  console.log('Navigating to http://127.0.0.1:3000/ ...');
  try {
    await page.goto('http://127.0.0.1:3000/', { waitUntil: 'networkidle2', timeout: 15000 });
  } catch (e) {
    console.log('Navigation error:', e.message);
  }

  console.log('Waiting 3s for React to mount...');
  await new Promise(r => setTimeout(r, 3000));

  // Check if #root has content
  const rootContent = await page.evaluate(() => {
    const root = document.getElementById('root');
    return {
      innerHTML_length: root?.innerHTML?.length || 0,
      childCount: root?.children?.length || 0,
      firstChildTag: root?.children?.[0]?.tagName || 'NONE',
      bodyText: document.body.innerText?.substring(0, 200) || '',
    };
  });

  console.log('\n=== ROOT ELEMENT STATUS ===');
  console.log('innerHTML length:', rootContent.innerHTML_length);
  console.log('Child count:', rootContent.childCount);
  console.log('First child tag:', rootContent.firstChildTag);
  console.log('Body text (first 200):', rootContent.bodyText);

  console.log('\n=== ERRORS ===');
  if (errors.length === 0) console.log('No page errors.');
  errors.forEach(e => console.log(e));

  console.log('\n=== ALL CONSOLE LOGS ===');
  logs.forEach(l => console.log(l));

  await browser.close();
  console.log('\nDone.');
}

check().catch(console.error);
