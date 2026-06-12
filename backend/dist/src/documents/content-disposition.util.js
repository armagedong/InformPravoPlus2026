"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.contentDispositionAttachment = contentDispositionAttachment;
function contentDispositionAttachment(filename) {
    const asciiFallback = filename
        .replace(/[\r\n"]/g, '_')
        .replace(/[^\x20-\x7E]/g, '_')
        .replace(/\\/g, '_')
        .trim()
        .slice(0, 180) || 'zayavka.docx';
    const encoded = encodeURIComponent(filename).replace(/[!'()*]/g, (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`);
    return `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encoded}`;
}
//# sourceMappingURL=content-disposition.util.js.map