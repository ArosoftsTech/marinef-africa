import { JSDOM, VirtualConsole } from 'jsdom';
import fetch from 'node-fetch'; // jsdom needs this sometimes or we can just fetch the HTML first

async function check() {
  console.log('Fetching index.html...');
  const html = await (await fetch('http://127.0.0.1:3000/')).text();
  
  const virtualConsole = new VirtualConsole();
  virtualConsole.on("error", (err, ...args) => {
    console.error("Browser Error:", err, ...args);
  });
  virtualConsole.on("warn", (warn) => {
    console.warn("Browser Warn:", warn);
  });
  virtualConsole.on("log", (log) => {
    console.log("Browser Log:", log);
  });

  console.log('Loading in JSDOM...');
  const dom = new JSDOM(html, {
    url: 'http://127.0.0.1:3000/',
    runScripts: 'dangerously',
    resources: 'usable',
    virtualConsole
  });

  setTimeout(() => {
    console.log('Done waiting for scripts.');
    process.exit(0);
  }, 5000);
}

check().catch(console.error);
