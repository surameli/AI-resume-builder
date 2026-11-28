/**
 * Download utility — streams a file from an authenticated API endpoint
 * and triggers a browser file download without opening a new tab.
 *
 * Uses axios with responseType:'blob' so the HTTP-only cookie is sent,
 * then creates a temporary <a> element to trigger the browser download.
 *
 * @param {string} url      - API endpoint, e.g. '/exports/resumes/abc/pdf'
 * @param {string} filename - Suggested filename, e.g. 'my-resume.pdf'
 */
import api from '../services/api.js';

export const downloadFile = async (url, filename) => {
  const response = await api.get(url, { responseType: 'blob' });

  const blob = new Blob([response.data], { type: response.headers['content-type'] });
  const href = URL.createObjectURL(blob);

  const anchor = document.createElement('a');
  anchor.href      = href;
  anchor.download  = filename;
  anchor.style.display = 'none';

  document.body.appendChild(anchor);
  anchor.click();

  // Clean up
  setTimeout(() => {
    URL.revokeObjectURL(href);
    document.body.removeChild(anchor);
  }, 100);
};
