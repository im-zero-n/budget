// Keep the Google-only smoke test on the same serialization and locking implementation.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const html = fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const template = html.split('const CHUNK_SCRIPT_TEMPLATE = `')[1].split('`;')[0];
const from=template.indexOf('const TAB =');
const to=template.indexOf('function doGet()');
assert(from>0 && to>from);
const body=template.slice(from,to).replace('SpreadsheetApp.openById(SPREADSHEET_ID)','fresh');
assert(!/openById|getActive|openByUrl|SPREADSHEET_ID/.test(body));
const test=fs.readFileSync(path.join(__dirname,'sheet_test_parts.txt'),'utf8');
const script=test.replace('/* STORAGE */',body.trim().split('\n').map(s=>s?'  '+s:'').join('\n'));
const file=path.join(__dirname,'GoogleStorageTest.gs');
if(process.argv.includes('--write'))fs.writeFileSync(file,script);
else assert.equal(script,fs.readFileSync(file,'utf8'));
