// Keep the app runnable as a single HTML document, including its sandboxed preview.
const fs = require('node:fs');
const postcss = require('postcss');
const tailwind = require('tailwindcss');
async function build() {
  const original = fs.readFileSync('index.html','utf8');
  const script = fs.readFileSync('src/ledger-storage.js','utf8').trim();
  const stripped = original.replace(/<style id="static-utilities">[\s\S]*?<\/style>/, '<style id="static-utilities"></style>');
  const html = stripped.replace(/\/\* storage:start \*\/[\s\S]*?\/\* storage:end \*\//, ()=>'/* storage:start */\n'+script+'\n/* storage:end */');
  if (!html.includes(script) || !html.includes('<style id="static-utilities"></style>')) throw Error('Missing build markers');
  const css = await postcss([tailwind({
    content: [{raw:html, extension:'html'}],
    theme:{extend:{fontFamily:{sans:['Digits','Gowun','-apple-system','BlinkMacSystemFont','system-ui','sans-serif']},colors:{brand:{600:'#2563eb',700:'#1d4ed8'}}}}
  })]).process('@tailwind base;@tailwind components;@tailwind utilities;', {from:undefined});
  const output = html.replace('<style id="static-utilities"></style>',()=>'<style id="static-utilities">\n'+css.css+'\n</style>');
  if (process.argv.includes('--check')) {
    if(output!==original) throw Error('Run npm run build to update index.html');
  } else fs.writeFileSync('index.html',output);
}
build().catch(e=>{console.error(e);process.exitCode=1});
