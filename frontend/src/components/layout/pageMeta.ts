export type PageMeta = {
  title: string;
  subtitle?: string;
};

export function getPageMeta(pathname: string): PageMeta {
  if (pathname.startsWith('/chat')) {
    return {
      title: 'Чат сотрудников',
      subtitle: 'Общение между администраторами, менеджерами и операторами',
    };
  }
  if (pathname.startsWith('/admin/users')) {
    return {
      title: 'Пользователи',
      subtitle: 'Учётные записи и роли в системе',
    };
  }
  if (pathname.startsWith('/admin/distributions')) {
    return {
      title: 'Дистрибутивы',
      subtitle: 'Квота и справочник номеров',
    };
  }
  if (pathname.startsWith('/admin/addons')) {
    return {
      title: 'Дополнения',
      subtitle: 'Справочник допов к заявкам',
    };
  }
  if (pathname.startsWith('/admin')) {
    return {
      title: 'Панель администратора',
      subtitle: 'Обзор занятости дистрибутивов и быстрый доступ',
    };
  }
  if (pathname.startsWith('/manager/statistics')) {
    return {
      title: 'Статистика',
      subtitle: 'Отпущенные системы, заявки по периоду и выгрузка в Excel',
    };
  }
  if (pathname.startsWith('/manager/requests/new')) {
    return {
      title: 'Новая заявка',
      subtitle: 'Данные организации, система и дата установки',
    };
  }
  if (pathname.startsWith('/manager/requests')) {
    return {
      title: 'Мои заявки',
      subtitle: 'Список созданных заявок и документы Word',
    };
  }
  if (pathname.startsWith('/manager/distributions')) {
    return {
      title: 'Статус дистрибутивов',
      subtitle: 'Занятость номеров в реальном времени',
    };
  }
  if (pathname.startsWith('/operator/today')) {
    return {
      title: 'Заявки на сегодня',
      subtitle:
        'Новые заявки и заявки в работе — завершите после установки или дождитесь авто-завершения через 4 дня',
    };
  }
  return { title: 'Система заявок' };
}
