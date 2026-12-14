const fs = require('fs');
const AdmZip = require('adm-zip');
fs.rmSync('out', { recursive: true, force: true });
new AdmZip('site.zip').extractAllTo('out', true);
console.log('Extracted', fs.readdirSync('out').length, 'entries');
