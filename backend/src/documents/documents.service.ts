import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RequestStatus, UserRole } from '@prisma/client';
import * as fs from 'node:fs';
import * as path from 'node:path';
import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';
import { PrismaService } from '../prisma/prisma.service';
import type { AuthUser } from '../auth/types';
import { buildRequestDocxBuffer, type RequestDocxData } from './docx-builder';
import { systemDisplay } from './system-naming';

const STATUS_RU: Record<RequestStatus, string> = {
  NEW: 'Новая',
  SCHEDULED: 'Запланирована',
  IN_PROGRESS: 'В работе',
  DONE: 'Завершена',
  CANCELLED: 'Отменена',
};

function formatDateRu(d: Date): string {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}.${mm}.${yyyy}`;
}

function safeFilename(orgName: string, installDate: Date): string {
  const withoutControls = Array.from(orgName)
    .map((ch) => (ch.charCodeAt(0) < 32 ? '_' : ch))
    .join('');
  const filenameSafeOrg = withoutControls.replace(/[<>:"/\\|?*]/g, '_');
  return `zayavka_${filenameSafeOrg}_${formatDateRu(installDate)}.docx`;
}

@Injectable()
export class DocumentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  private resolveTemplatePath(): string | null {
    const configured = this.config.get<string>('DOCX_TEMPLATE_PATH', {
      infer: true,
    });
    const templatePath =
      configured ?? path.resolve(process.cwd(), 'templates', 'request.docx');
    return fs.existsSync(templatePath) ? templatePath : null;
  }

  private async loadRequestForDoc(requestId: string) {
    const req = await this.prisma.request.findUnique({
      where: { id: requestId },
      include: {
        manager: true,
        operator: true,
        bookings: {
          include: { distribution: true },
          orderBy: { endAt: 'asc' },
        },
        dinAssignments: {
          include: { distribution: true },
          orderBy: [{ kind: 'asc' }, { systemCode: 'asc' }],
        },
        addons: {
          include: { addon: true },
        },
      },
    });
    if (!req) {
      throw new NotFoundException('Request not found');
    }
    return req;
  }

  private buildDocxData(
    req: Awaited<ReturnType<DocumentsService['loadRequestForDoc']>>,
  ): RequestDocxData {
    const dinLines =
      req.dinAssignments.length > 0
        ? req.dinAssignments.map((a) => {
            const prefix = a.kind === 'ADDON' ? 'Доп' : 'Осн';
            const din = a.distribution?.code?.toString() ?? '—';
            return `${prefix} ${a.systemCode}${din}`;
          })
        : req.bookings.map((b) => {
            const prefix = b.distribution?.type === 'ADDON' ? 'Доп' : 'Осн';
            const din = b.distribution?.code?.toString() ?? '—';
            const until = formatDateRu(b.endAt);
            return `${prefix} №${din} до ${until}`;
          });

    const addonTitles = req.addons
      .map((ra) => ra.addon?.title)
      .filter((t): t is string => Boolean(t));

    return {
      companyName: 'ООО "ИнформПравоПлюс"',
      statusText: STATUS_RU[req.status],
      orgName: req.orgName,
      federalRegNumber: req.federalRegNumber,
      clientEmail: req.clientEmail,
      installDate: formatDateRu(req.installDate),
      systemText: systemDisplay(req.systemKind, req.systemClassification),
      mainSystemCode: req.mainSystemCode,
      addonSystemCodes: req.addonSystemCodes,
      managerText: req.manager
        ? `${req.manager.fullName} (${req.manager.email})`
        : '—',
      operatorText: req.operator
        ? `${req.operator.fullName} (${req.operator.email})`
        : '—',
      comment: req.comment?.trim() ? req.comment : '—',
      dinLines,
      addonTitles,
    };
  }

  private renderFromTemplate(
    templatePath: string,
    data: RequestDocxData,
  ): Buffer {
    const content = fs.readFileSync(templatePath);
    const zip = new PizZip(content);
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
    });

    doc.render({
      companyName: data.companyName,
      statusText: data.statusText,
      orgName: data.orgName,
      federalRegNumber: data.federalRegNumber,
      clientEmail: data.clientEmail,
      installDate: data.installDate,
      systemText: data.systemText,
      mainSystemCode: data.mainSystemCode ?? '',
      addonSystemCodes: (data.addonSystemCodes ?? []).join(', '),
      managerText: data.managerText,
      operatorText: data.operatorText,
      comment: data.comment,
      distributionCodes: data.dinLines
        .map((l) => l.replace(/^(Осн|Доп)\s*/i, ''))
        .join(', '),
      dinLines: data.dinLines.join('\n'),
      addonTitles: data.addonTitles.join('; '),
      addons: data.addonTitles.map((title) => ({ title })),
      dinAssignments: data.dinLines.map((line) => ({ line })),
    });

    return doc.getZip().generate({ type: 'nodebuffer' });
  }

  async renderRequestDocx(current: AuthUser, requestId: string) {
    const req = await this.loadRequestForDoc(requestId);

    if (current.role === UserRole.MANAGER && req.managerId !== current.id) {
      throw new ForbiddenException();
    }

    const data = this.buildDocxData(req);
    const templatePath = this.resolveTemplatePath();

    const buffer = templatePath
      ? this.renderFromTemplate(templatePath, data)
      : buildRequestDocxBuffer(data);

    return {
      buffer,
      filename: safeFilename(req.orgName, req.installDate),
    };
  }
}
