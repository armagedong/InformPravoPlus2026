/**
 * Builds a safe Content-Disposition header for file downloads.
 * HTTP headers must be ASCII; non-ASCII filenames use RFC 5987 filename*.
 */
export function contentDispositionAttachment(filename: string): string {
  const asciiFallback =
    filename
      .replace(/[\r\n"]/g, '_')
      .replace(/[^\x20-\x7E]/g, '_')
      .replace(/\\/g, '_')
      .trim()
      .slice(0, 180) || 'zayavka.docx';

  const encoded = encodeURIComponent(filename).replace(
    /[!'()*]/g,
    (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`,
  );

  return `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encoded}`;
}
