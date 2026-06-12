import PizZip from 'pizzip';

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function run(text: string, bold = false): string {
  const boldXml = bold ? '<w:rPr><w:b/></w:rPr>' : '';
  return `<w:r>${boldXml}<w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r>`;
}

function paragraph(parts: Array<{ text: string; bold?: boolean }>): string {
  const runs = parts.map((p) => run(p.text, p.bold)).join('');
  return `<w:p>${runs}</w:p>`;
}

function line(label: string, value: string): string {
  return paragraph([
    { text: `${label}: `, bold: true },
    { text: value || '—' },
  ]);
}

function heading(text: string): string {
  return paragraph([{ text, bold: true }]);
}

function emptyLine(): string {
  return '<w:p/>';
}

export type RequestDocxData = {
  companyName: string;
  statusText: string;
  orgName: string;
  federalRegNumber: string;
  clientEmail: string;
  installDate: string;
  systemText: string;
  mainSystemCode?: string | null;
  addonSystemCodes?: string[];
  managerText: string;
  operatorText: string;
  comment: string;
  dinLines: string[];
  addonTitles: string[];
};

export function buildRequestDocxBuffer(data: RequestDocxData): Buffer {
  const bodyParts: string[] = [
    heading(data.companyName),
    emptyLine(),
    heading('Заявка на установку'),
    emptyLine(),
    line('Статус', data.statusText),
    line('Организация', data.orgName),
    line('Фед. рег. номер', data.federalRegNumber),
    line('Email клиента', data.clientEmail),
    line('Дата установки', data.installDate),
    line('Система', data.systemText),
  ];

  if (data.mainSystemCode) {
    bodyParts.push(line('Код основной системы', data.mainSystemCode));
  }
  if (data.addonSystemCodes && data.addonSystemCodes.length) {
    bodyParts.push(line('Коды доп. систем', data.addonSystemCodes.join(', ')));
  }

  bodyParts.push(
    line('Менеджер', data.managerText),
    line('Оператор', data.operatorText),
    line('Комментарий', data.comment),
    emptyLine(),
    heading('Дистрибутивы (основной и допы)'),
  );

  if (data.dinLines.length) {
    for (const ln of data.dinLines) {
      bodyParts.push(paragraph([{ text: ln }]));
    }
  } else {
    bodyParts.push(paragraph([{ text: 'Пока не назначены' }]));
  }

  bodyParts.push(emptyLine(), heading('Допы (справочник)'));
  if (data.addonTitles.length) {
    for (const t of data.addonTitles) {
      bodyParts.push(paragraph([{ text: `• ${t}` }]));
    }
  } else {
    bodyParts.push(paragraph([{ text: 'Не выбраны' }]));
  }

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${bodyParts.join('\n    ')}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/>
    </w:sectPr>
  </w:body>
</w:document>`;

  const zip = new PizZip();
  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`,
  );
  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`,
  );
  zip.file('word/document.xml', documentXml);

  return zip.generate({ type: 'nodebuffer' });
}
