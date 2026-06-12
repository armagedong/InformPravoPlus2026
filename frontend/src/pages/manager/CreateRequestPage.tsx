import { Button, DatePicker, Form, Input, Select, Space, message } from 'antd';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import { PageCard } from '../../components/ui/PageCard';
import type {
  AddonGroup,
  AddonSystem,
  MainSystem,
  SystemClassification,
  SystemKind,
} from '../../api/types';

type FormValues = {
  orgName: string;
  federalRegNumber: string;
  clientEmail: string;
  installDate: dayjs.Dayjs;
  systemKind: SystemKind;
  systemClassification: SystemClassification;
  mainSystemCode?: string;
  addonSystemCodes?: string[];
  comment?: string;
};

export function CreateRequestPage() {
  const [form] = Form.useForm<FormValues>();
  const navigate = useNavigate();
  const [mainSystems, setMainSystems] = useState<MainSystem[]>([]);
  const [addonGroups, setAddonGroups] = useState<AddonGroup[]>([]);
  const [addonSystems, setAddonSystems] = useState<AddonSystem[]>([]);
  const [refLoading, setRefLoading] = useState(false);

  useEffect(() => {
    const loadReference = async () => {
      setRefLoading(true);
      try {
        const [ms, groups, systems] = await Promise.all([
          api.get<MainSystem[]>('/reference/main-systems'),
          api.get<AddonGroup[]>('/reference/addon-groups'),
          api.get<AddonSystem[]>('/reference/addon-systems'),
        ]);
        setMainSystems(ms.data);
        setAddonGroups(groups.data);
        setAddonSystems(systems.data);
      } catch {
        // optional data, keep page usable
      } finally {
        setRefLoading(false);
      }
    };
    void loadReference();
  }, []);

  const onFinish = async (values: FormValues) => {
    try {
      await api.post('/requests', {
        orgName: values.orgName,
        federalRegNumber: values.federalRegNumber,
        clientEmail: values.clientEmail,
        installDate: values.installDate.toISOString(),
        systemKind: values.systemKind,
        systemClassification: values.systemClassification,
        mainSystemCode: values.mainSystemCode,
        addonSystemCodes: values.addonSystemCodes,
        comment: values.comment,
      });
      message.success('Заявка создана');
      navigate('/manager/requests');
    } catch {
      message.error('Ошибка при создании заявки');
    }
  };

  return (
    <PageCard title="Данные заявки">
    <Form
      layout="vertical"
      form={form}
      onFinish={onFinish}
      initialValues={{
        installDate: dayjs(),
      }}
    >
      <Form.Item
        label="Организация"
        name="orgName"
        rules={[{ required: true, message: 'Введите название организации' }]}
      >
        <Input />
      </Form.Item>
      <Form.Item
        label="Фед. рег. номер"
        name="federalRegNumber"
        rules={[{ required: true, message: 'Введите номер регистрации' }]}
      >
        <Input />
      </Form.Item>
      <Form.Item
        label="Email клиента"
        name="clientEmail"
        rules={[{ required: true, message: 'Введите email клиента' }]}
      >
        <Input type="email" />
      </Form.Item>
      <Form.Item
        label="Дата установки"
        name="installDate"
        rules={[{ required: true, message: 'Выберите дату установки' }]}
      >
        <DatePicker format="DD.MM.YYYY" />
      </Form.Item>
      <Form.Item
        label="Тип системы"
        name="systemKind"
        rules={[{ required: true, message: 'Выберите тип системы' }]}
      >
        <Select<SystemKind>
          options={[
            { value: 'BUHGALTER', label: 'Бухгалтер' },
            { value: 'YURIST', label: 'Юрист' },
            { value: 'BUDGET', label: 'Бюджет' },
            { value: 'UNIVERSAL', label: 'Универсал' },
            { value: 'ZDRAVOHRANENIE', label: 'Здравоохранение' },
          ]}
        />
      </Form.Item>
      <Form.Item
        label="Классификация"
        name="systemClassification"
        rules={[{ required: true, message: 'Выберите классификацию' }]}
      >
        <Select<SystemClassification>
          options={[
            { value: 'OPTIMAL', label: 'Оптимальный' },
            { value: 'BAZOVYJ', label: 'Базовый' },
            { value: 'PROF_OPTIMAL', label: 'Проф. оптимальный' },
          ]}
        />
      </Form.Item>

      <Form.Item label="Основная система (справочник)" name="mainSystemCode">
        <Select<string>
          allowClear
          loading={refLoading}
          placeholder="Выберите основную систему (опционально)"
          options={mainSystems.map((s) => ({
            value: s.code,
            label: `${s.title} (${s.code})`,
          }))}
        />
      </Form.Item>

      <Form.Item label="Доп‑системы (справочник)" name="addonSystemCodes">
        <Select<string[]>
          mode="multiple"
          loading={refLoading}
          placeholder="Выберите доп‑системы (опционально)"
          options={addonSystems.map((s) => ({
            value: s.code,
            label: `${s.code} (группа ${addonGroups.find((g) => g.id === s.groupId)?.code ?? '?'})`,
          }))}
        />
      </Form.Item>
      <Form.Item label="Комментарий" name="comment">
        <Input.TextArea rows={3} />
      </Form.Item>
      <Form.Item>
        <Space>
          <Button type="primary" htmlType="submit">
            Сохранить
          </Button>
          <Button onClick={() => navigate('/manager/requests')}>Отмена</Button>
        </Space>
      </Form.Item>
    </Form>
    </PageCard>
  );
}

