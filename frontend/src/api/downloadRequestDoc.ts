import axios from 'axios';
import { api } from './client';

function filenameFromDisposition(header: string | undefined): string | null {
  if (!header) return null;
  const utf8 = /filename\*=UTF-8''([^;]+)/i.exec(header);
  if (utf8) {
    try {
      return decodeURIComponent(utf8[1]);
    } catch {
      return utf8[1];
    }
  }
  const plain = /filename="([^"]+)"/i.exec(header);
  return plain ? plain[1] : null;
}

async function errorMessageFromAxios(e: unknown): Promise<string> {
  if (!axios.isAxiosError(e)) {
    return e instanceof Error ? e.message : 'Не удалось скачать документ';
  }
  const data = e.response?.data;
  if (data instanceof Blob) {
    try {
      const text = await data.text();
      const json = JSON.parse(text) as { message?: unknown };
      if (Array.isArray(json.message)) {
        return json.message.join(', ');
      }
      if (typeof json.message === 'string') {
        return json.message;
      }
    } catch {
      // ignore parse errors
    }
  }
  if (data && typeof data === 'object' && 'message' in data) {
    const msg = (data as { message?: unknown }).message;
    if (Array.isArray(msg)) return msg.join(', ');
    if (typeof msg === 'string') return msg;
  }
  return e.message || 'Не удалось скачать документ';
}

export async function downloadRequestDocx(
  requestId: string,
  fallbackName?: string,
): Promise<void> {
  const response = await api.get(`/requests/${requestId}/doc`, {
    responseType: 'blob',
  });

  const blob = response.data as Blob;
  const fromHeader = filenameFromDisposition(
    response.headers['content-disposition'] as string | undefined,
  );
  const filename =
    fromHeader ?? `zayavka_${fallbackName ?? requestId}.docx`;

  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

export { errorMessageFromAxios };
