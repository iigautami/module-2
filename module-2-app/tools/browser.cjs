const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
process.chdir(root);
fs.mkdirSync(path.join(root, 'reference'), {recursive:true});
const baseURL = (process.env.BASE_URL || 'http://127.0.0.1:5174').replace(/\/$/, '');
const module1URL = (process.env.MODULE1_URL || 'http://127.0.0.1:5173').replace(/\/$/, '');
async function launchBrowser() {
  const {chromium} = require('playwright');
  try {
    return await chromium.launch({headless:true, ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ? {executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH} : {})});
  } catch(error) {
    throw new Error('Test browser could not start. Run pnpm setup:tests first. On Linux, run pnpm exec playwright install --with-deps chromium.\n' + error.message);
  }
}
module.exports = {launchBrowser, baseURL, module1URL};
