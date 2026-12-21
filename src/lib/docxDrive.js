/**
 * Tiện ích tải file DOCX mẫu từ Google Drive.
 * - Giới hạn thời gian chờ để trang không bị treo khi Google Drive không phản hồi.
 * - Nhận diện file hướng dẫn (không chứa placeholder) để có thể bỏ qua khi file bị xóa/lỗi,
 *   không làm chặn toàn bộ quá trình tải hồ sơ.
 */

export const DOCX_EXPORT_TIMEOUT_MS = 20000;
export const DRIVE_API_TIMEOUT_MS = 15000;

/**
 * File hướng dẫn ký hồ sơ chỉ mang tính tham khảo, không có placeholder cần điền.
 * Khi file này lỗi (ví dụ Google Drive trả HTTP 410 Gone), module vẫn hoạt động với các file còn lại.
 *
 * @param {string} name
 * @returns {boolean}
 */
export function isOptionalDocFile(name = '') {
  const normalized = String(name)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
  return /huong\s*dan/i.test(normalized);
}

/**
 * Bọc một Promise với giới hạn thời gian chờ.
 *
 * @template T
 * @param {Promise<T>} promise
 * @param {number} ms
 * @param {string} message
 * @returns {Promise<T>}
 */
export function withTimeout(promise, ms, message) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(message || `Hết thời gian chờ sau ${ms}ms`)),
      ms
    );
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

/**
 * Tải DOCX qua endpoint export công khai của Google Docs (fallback khi Drive API không khả dụng).
 *
 * @param {string} fileId
 * @param {number} timeoutMs
 * @returns {Promise<ArrayBuffer>}
 */
export async function fetchExportDocx(fileId, timeoutMs = DOCX_EXPORT_TIMEOUT_MS) {
  if (!fileId) {
    throw new Error('Không xác định được ID file Google Drive');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(
      `https://docs.google.com/document/d/${fileId}/export?format=docx`,
      { signal: controller.signal }
    );
    if (!resp.ok) {
      throw new Error(`Không tải được file docx (HTTP ${resp.status})`);
    }
    return await resp.arrayBuffer();
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new Error(`Hết thời gian chờ tải file docx (quá ${Math.round(timeoutMs / 1000)}s)`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Định dạng danh sách file lỗi thành chuỗi dễ đọc cho người dùng.
 *
 * @param {Array<{ name: string, error: any }>} failedFiles
 * @returns {string}
 */
export function formatDocErrors(failedFiles = []) {
  return failedFiles
    .map(f => `${f.name} (${f.error?.message || f.error || 'Không rõ lỗi'})`)
    .join('; ');
}
