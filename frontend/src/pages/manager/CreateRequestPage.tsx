import {
  Button,
  Col,
  DatePicker,
  Divider,
  Form,
  Input,
  Row,
  Select,
  Space,
  Typography,
  message,
} from 'antd';
import {
  BankOutlined,
  CalendarOutlined,
  CloudServerOutlined,
  SaveOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useEffect, useMemo, useState } from 'react';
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
import { systemCodeEn, systemCodeRu } from '../../utils/systemNaming';

type FormValues = {
  orgName: string;
  federalRegNumber: string;
  clientEmail: string;
  installDate: dayjs.Dayjs;
  mainSystemCode: string;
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
  const [submitting, setSubmitting] = useState(false);

  const mainSystemCode = Form.useWatch('mainSystemCode', form);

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
        message.warning('Не удалось загрузить справочник систем');
      } finally {
        setRefLoading(false);
      }
    };
    void loadReference();
  }, []);

  const selectedMain = useMemo(
    () => mainSystems.find((s) => s.code === mainSystemCode),
    [mainSystems, mainSystemCode],
  );

  const addonOptions = useMemo(() => {
    const byGroup = new Map<string, AddonSystem[]>();
    for (const s of addonSystems) {
      const list = byGroup.get(s.groupId) ?? [];
      list.push(s);
      byGroup.set(s.groupId, list);
    }
    return addonGroups
      .map((g) => ({
        label: g.title || g.code,
        options: (byGroup.get(g.id) ?? []).map((s) => ({
          value: s.code,
          label: `${s.code} — ${s.title}`,
        })),
      }))
      .filter((g) => g.options.length > 0);
  }, [addonGroups, addonSystems]);

  const onFinish = async (values: FormValues) => {
    setSubmitting(true);
    try {
      await api.post('/requests', {
        orgName: values.orgName,
        federalRegNumber: values.federalRegNumber,
        clientEmail: values.clientEmail,
        installDate: values.installDate.toISOString(),
        mainSystemCode: values.mainSystemCode,
        addonSystemCodes: values.addonSystemCodes,
        comment: values.comment,
      });
      message.success('Заявка создана');
      navigate('/manager/requests');
    } catch {
      message.error('Ошибка при создании заявки');
    } finally {
      setSubmitting(false);
    }
  };

  const previewCodes =
    selectedMain?.systemKind && selectedMain?.classification
      ? {
          ru: systemCodeRu(
            selectedMain.systemKind as SystemKind,
            selectedMain.classification as SystemClassification,
          ),
          en: systemCodeEn(
            selectedMain.systemKind as SystemKind,
            selectedMain.classification as SystemClassification,
          ),
        }
      : null;

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      requiredMark="optional"
      initialValues={{ installDate: dayjs() }}
      className="request-form"
    >
      <Row gutter={[20, 20]}>
        <Col xs={24} lg={14}>
          <PageCard className="form-section-card" title="Клиент и установка">
            <div className="form-section">
              <Typography.Text type="secondary" className="form-section__hint">
                <BankOutlined /> Данные организации и сроки
              </Typography.Text>
              <Row gutter={16}>
                <Col xs={24}>
                  <Form.Item
                    label="Организация"
                    name="orgName"
                    rules={[{ required: true, message: 'Укажите организацию' }]}
                  >
                    <Input placeholder="ООО «Пример»" size="large" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="Фед. рег. номер"
                    name="federalRegNumber"
                    rules={[{ required: true, message: 'Укажите номер' }]}
                  >
                    <Input placeholder="1234567890123" size="large" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="Email клиента"
                    name="clientEmail"
                    rules={[
                      { required: true, message: 'Укажите email' },
                      { type: 'email', message: 'Некорректный email' },
                    ]}
                  >
                    <Input type="email" placeholder="client@company.ru" size="large" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="Дата установки"
                    name="installDate"
                    rules={[{ required: true, message: 'Выберите дату' }]}
                  >
                    <DatePicker
                      format="DD.MM.YYYY"
                      size="large"
                      style={{ width: '100%' }}
                      suffixIcon={<CalendarOutlined />}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </div>
          </PageCard>

          <PageCard
            className="form-section-card"
            title="Системы"
            style={{ marginTop: 20 }}
          >
            <div className="form-section">
              <Typography.Text type="secondary" className="form-section__hint">
                <CloudServerOutlined /> Основная и дополнительные системы из справочника
              </Typography.Text>

              <Form.Item
                label="Основная система"
                name="mainSystemCode"
                rules={[{ required: true, message: 'Выберите основную систему' }]}
              >
                <Select
                  showSearch
                  size="large"
                  loading={refLoading}
                  placeholder="Например: СКБО, СКЮО, СБОО…"
                  optionFilterProp="label"
                  options={mainSystems.map((s) => ({
                    value: s.code,
                    label: `${s.title} (${s.code})`,
                  }))}
                />
              </Form.Item>

              {previewCodes && (
                <div className="system-preview">
                  <Typography.Text type="secondary">Код системы</Typography.Text>
                  <Typography.Title level={4} style={{ margin: '4px 0 0' }}>
                    {previewCodes.ru}{' '}
                    <Typography.Text type="secondary">/ {previewCodes.en}</Typography.Text>
                  </Typography.Title>
                  <Typography.Text type="secondary">{selectedMain?.title}</Typography.Text>
                </div>
              )}

              <Divider style={{ margin: '20px 0' }} />

              <Form.Item
                label="Дополнительные системы"
                name="addonSystemCodes"
                extra="Необязательно. Выберите один или несколько кодов допов."
              >
                <Select
                  mode="multiple"
                  allowClear
                  size="large"
                  loading={refLoading}
                  placeholder="IPNK, PAP и др."
                  options={addonOptions}
                  maxTagCount="responsive"
                />
              </Form.Item>
            </div>
          </PageCard>
        </Col>

        <Col xs={24} lg={10}>
          <PageCard className="form-section-card form-section-card--sticky" title="Комментарий">
            <Form.Item name="comment" style={{ marginBottom: 0 }}>
              <Input.TextArea
                rows={8}
                placeholder="Пожелания по установке, контактное лицо на объекте…"
                showCount
                maxLength={1000}
              />
            </Form.Item>

            <Divider />

            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                block
                icon={<SaveOutlined />}
                loading={submitting}
              >
                Создать заявку
              </Button>
              <Button size="large" block onClick={() => navigate('/manager/requests')}>
                Отмена
              </Button>
            </Space>
          </PageCard>
        </Col>
      </Row>
    </Form>
  );
}
