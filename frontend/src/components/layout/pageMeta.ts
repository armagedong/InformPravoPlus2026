export type PageMeta = {
  title: string;
  subtitle?: string;
};

export function getPageMeta(pathname: string): PageMeta {
  if (pathname.startsWith('/chat')) {
    return {
      title: 'Чат сотрудников',
      subtitle: '',
    };
  }
  if (pathname.startsWith('/admin/users')) {
    return {
      title: 'Пользователи',
      subtitle: '',
    };
  }
  if (pathname.startsWith('/admin/distributions')) {
    return {
      title: 'Дистрибутивы',
      subtitle: '',
    };
  }
  if (pathname.startsWith('/admin/addons')) {
    return {
      title: 'Допы',
      subtitle: '',
    };
  }
  if (pathname.startsWith('/admin')) {
    return {
      title: 'Дашборд',
      subtitle: '',
    };
  }
  if (pathname.startsWith('/manager/statistics')) {
    return {
      title: 'Статистика',
      subtitle: '',
    };
  }
  if (pathname.startsWith('/manager/requests/new')) {
    return {
      title: 'Новая заявка',
      subtitle: '',
    };
  }
  if (pathname.startsWith('/manager/requests')) {
    return {
      title: 'Мои заявки',
      subtitle: '',
    };
  }
  if (pathname.startsWith('/manager/distributions')) {
    return {
      title: 'Статус дистрибутивов',
      subtitle: '',
    };
  }
  if (pathname.startsWith('/operator/today')) {
    return {
      title: 'Заявки на сегодня',
      subtitle: '',
    };
  }
  return { title: 'Система заявок' };
}
