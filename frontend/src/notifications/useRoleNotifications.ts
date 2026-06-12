import { useEffect, useRef } from 'react';
import { notification } from 'antd';
import dayjs from 'dayjs';
import { api } from '../api/client';
import { useAuth } from '../auth/useAuth';
import type { RequestItem, RequestStatus } from '../api/types';

type RequestListRow = RequestItem & {
  bookings?: unknown[];
};

function storageKey(userId: string, key: string) {
  return `ipp_notify:${userId}:${key}`;
}

export function useRoleNotifications() {
  const { user } = useAuth();
  const lastTick = useRef<number>(0);

  useEffect(() => {
    if (!user) return;

    const intervalMs = 12000;
    let stopped = false;

    const tick = async () => {
      if (stopped) return;
      const now = Date.now();
      if (now - lastTick.current < intervalMs - 250) return;
      lastTick.current = now;

      try {
        if (user.role === 'OPERATOR') {
          const key = storageKey(user.id, 'operator_inbox_ids');
          const prevIds = new Set<string>(
            JSON.parse(localStorage.getItem(key) || '[]') as string[],
          );
          const { data } = await api.get<RequestItem[]>('/requests/inbox');
          const ids = data.map((r) => r.id);
          localStorage.setItem(key, JSON.stringify(ids));

          const newOnes = data.filter((r) => !prevIds.has(r.id));
          if (newOnes.length > 0) {
            notification.info({
              message: 'Новая заявка',
              description:
                newOnes.length === 1
                  ? `${newOnes[0].orgName} — ${dayjs(newOnes[0].installDate).format(
                      'DD.MM.YYYY',
                    )}`
                  : `Поступило новых заявок: ${newOnes.length}`,
              placement: 'topRight',
            });
          }
        }

        if (user.role === 'MANAGER') {
          const key = storageKey(user.id, 'manager_req_status');
          const prev = (JSON.parse(localStorage.getItem(key) || '{}') ??
            {}) as Record<string, RequestStatus>;

          const { data } = await api.get<RequestListRow[]>('/requests');
          const next: Record<string, RequestStatus> = {};
          for (const r of data) next[r.id] = r.status;
          localStorage.setItem(key, JSON.stringify(next));

          // уведомляем только о переходе в IN_PROGRESS (назначены дистрибутивы)
          const becameInProgress = data.filter(
            (r) => prev[r.id] && prev[r.id] !== 'IN_PROGRESS' && r.status === 'IN_PROGRESS',
          );
          if (becameInProgress.length > 0) {
            for (const r of becameInProgress.slice(0, 3)) {
              notification.success({
                message: 'Дистрибутив назначен',
                description: `${r.orgName} — заявка взята в работу оператором`,
                placement: 'topRight',
              });
            }
            if (becameInProgress.length > 3) {
              notification.success({
                message: 'Дистрибутивы назначены',
                description: `Обновлены заявки: ${becameInProgress.length}`,
                placement: 'topRight',
              });
            }
          }
        }
      } catch {
        // не спамим ошибками сети
      }
    };

    void tick();
    const id = window.setInterval(() => void tick(), intervalMs);
    return () => {
      stopped = true;
      window.clearInterval(id);
    };
  }, [user]);
}

