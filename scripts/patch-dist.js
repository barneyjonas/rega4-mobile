const fs = require('fs');
const path = require('path');

const BASE = '/rega4-mobile';
const distDir = path.join(__dirname, '..', 'dist');

const indexPath = path.join(distDir, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

html = html.replace(/src="\/_expo\//g, `src="${BASE}/_expo/`);
html = html.replace(/href="\/favicon/g, `href="${BASE}/favicon`);

fs.writeFileSync(indexPath, html);
console.log('Patched index.html with base path:', BASE);
