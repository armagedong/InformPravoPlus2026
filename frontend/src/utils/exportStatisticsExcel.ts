import * as XLSX from 'xlsx';
import type { ManagerStatistics } from '../api/statistics';
import dayjs from 'dayjs';

export function exportStatisticsToExcel(stats: ManagerStatistics) {
  const periodFrom = dayjs(stats.period.from).format('DD.MM.YYYY');
  const periodTo = dayjs(stats.period.to).format('DD.MM.YYYY');

  const summarySheet = [
    ['Статистика по отпущенным системам'],
    ['Период', `${periodFrom} — ${periodTo}`],
    [],
    ['Показатель', 'Значение'],
    ['Всего заявок', stats.summary.total],
    ['Завершено', stats.summary.completed],
    ['В работе', stats.summary.inProgress],
    ['Запланировано', stats.summary.scheduled],
    ['Новые', stats.summary.newCount],
    ['Отменено', stats.summary.cancelled],
    [],
    ['По статусам', 'Кол-во'],
    ...stats.byStatus.map((x) => [x.label, x.count]),
    [],
    ['По типу системы', 'Кол-во'],
    ...stats.bySystemKind.map((x) => [x.label, x.count]),
    [],
    ['По классификации', 'Кол-во'],
    ...stats.byClassification.map((x) => [x.label, x.count]),
    [],
    ['По коду системы (RU/EN)', 'Кол-во'],
    ...stats.bySystemCode.map((x) => [x.label, x.count]),
    [],
    ['По основной системе (справочник)', 'Кол-во'],
    ...stats.byMainSystem.map((x) => [`${x.title} (${x.code})`, x.count]),
    [],
    ['По доп-системам', 'Кол-во'],
    ...stats.byAddonSystem.map((x) => [x.label, x.count]),
    [],
    ['По месяцу установки', 'Кол-во'],
    ...stats.byMonth.map((x) => [x.label, x.count]),
  ];

  const detailsSheet = [
    [
      'Организация',
      'Фед. рег. номер',
      'Email',
      'Дата установки',
      'Дата создания',
      'Статус',
      'Тип системы',
      'Классификация',
      'Код RU',
      'Код EN',
      'Осн. система',
      'Доп-системы',
    ],
    ...stats.rows.map((r) => [
      r.orgName,
      r.federalRegNumber,
      r.clientEmail,
      dayjs(r.installDate).format('DD.MM.YYYY'),
      dayjs(r.createdAt).format('DD.MM.YYYY HH:mm'),
      r.statusLabel,
      r.systemKindLabel,
      r.classificationLabel,
      r.codeRu,
      r.codeEn,
      r.mainSystemCode ?? '',
      r.addonSystemCodes.join(', '),
    ]),
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.aoa_to_sheet(summarySheet),
    'Сводка',
  );
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.aoa_to_sheet(detailsSheet),
    'Заявки',
  );

  const fileName = `statistika_${dayjs().format('YYYY-MM-DD_HHmm')}.xlsx`;
  XLSX.writeFile(wb, fileName);
}
