const modules = [
  '/src/lib/upload.ts',
  '/src/lib/supabase.ts',
  '/src/context/ThemeContext.tsx',
  '/src/context/AuthContext.tsx',
  '/src/hooks/useHashNavigation.ts',
  '/src/hooks/useAppLanguage.ts',
  '/src/App.tsx',
];

for (const mod of modules) {
  try {
    const r = await fetch(`http://127.0.0.1:3000${mod}`);
    const text = await r.text();
    const hasError = text.includes('Pre-transform error') || text.includes('PARSE_ERROR') || r.status !== 200;
    console.log(`${r.status} ${hasError ? '❌ ERROR' : '✅ OK'} ${mod} (${text.length} bytes)`);
    if (hasError) {
      console.log('  Error excerpt:', text.substring(0, 300));
    }
  } catch (e) {
    console.log(`❌ FETCH FAILED ${mod}: ${e.message}`);
  }
}
