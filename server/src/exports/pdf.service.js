/**
 * PDF Export Service — renders HTML to PDF via Puppeteer.
 *
 * Uses a lazy-loaded browser instance so the first request pays the
 * startup cost and subsequent requests reuse it (until the process exits).
 *
 * Uses Puppeteer's downloaded Chrome when present, then falls back to an
 * installed system Chrome. Set PUPPETEER_EXECUTABLE_PATH to override detection.
 *
 * In production on a Linux server, add:
 *   --no-sandbox --disable-setuid-sandbox   (already set below)
 * and ensure chromium/google-chrome is accessible.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from 'puppeteer';

let browserInstance = null;

const getBrowserExecutablePath = () => {
  let bundledPath;
  try {
    bundledPath = puppeteer.executablePath();
  } catch (error) {
    if (!error.message.includes('Could not find Chrome')) throw error;
  }
  if (bundledPath && existsSync(bundledPath)) return bundledPath;

  const platformPaths = process.platform === 'win32'
    ? [
        process.env.PROGRAMFILES && join(process.env.PROGRAMFILES, 'Google', 'Chrome', 'Application', 'chrome.exe'),
        process.env['PROGRAMFILES(X86)'] && join(process.env['PROGRAMFILES(X86)'], 'Google', 'Chrome', 'Application', 'chrome.exe'),
        process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      ]
    : process.platform === 'darwin'
      ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']
      : ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
  const candidates = [process.env.PUPPETEER_EXECUTABLE_PATH, ...platformPaths].filter(Boolean);
  const installedPath = candidates.find(path => existsSync(path));

  if (installedPath) return installedPath;

  throw new Error(
    'Chrome is required for PDF export. Install it with "npx puppeteer browsers install chrome" or set PUPPETEER_EXECUTABLE_PATH.'
  );
};

/**
 * Returns a shared browser instance, launching one if none exists.
 * @returns {Promise<import('puppeteer').Browser>}
 */
const getBrowser = async () => {
  if (browserInstance && browserInstance.connected) {
    return browserInstance;
  }

  browserInstance = await puppeteer.launch({
    executablePath: getBrowserExecutablePath(),
    headless: 'new',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--font-render-hinting=none',
    ],
  });

  // Clean up on process exit
  browserInstance.on('disconnected', () => { browserInstance = null; });

  return browserInstance;
};

/**
 * Converts an HTML string to a PDF buffer.
 *
 * @param {string} html       - Fully self-contained HTML document
 * @param {'A4'|'Letter'} [pageSize='A4']
 * @returns {Promise<Buffer>} - PDF bytes
 */
export const htmlToPdf = async (html, pageSize = 'A4') => {
  const browser = await getBrowser();
  const page = await browser.newPage();

  try {
    // Set content and wait for fonts/layout to settle
    await page.setContent(html, { waitUntil: 'networkidle0', timeout: 30000 });

    const pdf = await page.pdf({
      format: pageSize,
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: '0', bottom: '0', left: '0', right: '0' },
    });

    return pdf;
  } finally {
    await page.close().catch(() => {});
  }
};

/**
 * Gracefully closes the shared browser.
 * Call this during server shutdown.
 */
export const closeBrowser = async () => {
  if (browserInstance) {
    await browserInstance.close().catch(() => {});
    browserInstance = null;
  }
};
