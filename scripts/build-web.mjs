// Копіює файли застосунку в www/ — звідти їх бере Android-збірка.
import { cpSync, mkdirSync, rmSync } from 'node:fs';
rmSync('www', { recursive: true, force: true });
mkdirSync('www');
for (const f of ['index.html', 'manifest.webmanifest', 'sw.js', 'icons', 'fonts']) {
  cpSync(f, `www/${f}`, { recursive: true });
}
console.log('www/ готово');
