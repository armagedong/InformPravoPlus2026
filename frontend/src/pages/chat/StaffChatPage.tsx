import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Button,
  Empty,
  Flex,
  Input,
  List,
  Space,
  Tag,
  Typography,
  message,
} from 'antd';
import { SendOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { fetchChatMessages, sendChatMessage, type ChatMessage } from '../../api/chat';
import { useAuth } from '../../auth/useAuth';
import { roleLabel } from '../../utils/roleLabels';
import { PageCard } from '../../components/ui/PageCard';

const POLL_MS = 3000;

const roleTagColor: Record<string, string> = {
  ADMIN: 'red',
  MANAGER: 'blue',
  OPERATOR: 'green',
};

function mergeMessages(prev: ChatMessage[], incoming: ChatMessage[]): ChatMessage[] {
  const byId = new Map(prev.map((m) => [m.id, m]));
  for (const m of incoming) {
    byId.set(m.id, m);
  }
  return [...byId.values()].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );
}

export function StaffChatPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const listEndRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef(messages);

  messagesRef.current = messages;

  const scrollToBottom = useCallback(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const loadInitial = useCallback(async () => {
    const data = await fetchChatMessages({ limit: 200 });
    setMessages(data);
    setLoading(false);
    setTimeout(scrollToBottom, 0);
  }, [scrollToBottom]);

  const pollNew = useCallback(async () => {
    const current = messagesRef.current;
    if (current.length === 0) return;
    const last = current[current.length - 1];
    const data = await fetchChatMessages({ after: last.createdAt, limit: 100 });
    if (data.length === 0) return;
    setMessages((prev) => mergeMessages(prev, data));
    setTimeout(scrollToBottom, 0);
  }, [scrollToBottom]);

  useEffect(() => {
    loadInitial().catch(() => {
      message.error('Не удалось загрузить чат');
      setLoading(false);
    });
  }, [loadInitial]);

  useEffect(() => {
    const id = window.setInterval(() => {
      pollNew().catch(() => {});
    }, POLL_MS);
    return () => window.clearInterval(id);
  }, [pollNew]);

  const handleSend = async () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setSending(true);
    try {
      const created = await sendChatMessage(trimmed);
      setMessages((prev) => mergeMessages(prev, [created]));
      setText('');
      setTimeout(scrollToBottom, 0);
    } catch {
      message.error('Не удалось отправить сообщение');
    } finally {
      setSending(false);
    }
  };

  return (
    <PageCard styles={{ body: { padding: 20 } }}>
      <div className="chat-messages">
        {loading ? (
          <Typography.Text type="secondary">Загрузка…</Typography.Text>
        ) : messages.length === 0 ? (
          <Empty description="Пока нет сообщений. Напишите первым." />
        ) : (
          <List
            dataSource={messages}
            renderItem={(item) => {
              const isOwn = user?.id === item.author.id;
              return (
                <List.Item
                  style={{
                    border: 'none',
                    padding: '10px 0',
                    justifyContent: isOwn ? 'flex-end' : 'flex-start',
                  }}
                >
                  <div
                    className={
                      isOwn ? 'chat-bubble chat-bubble--own' : 'chat-bubble chat-bubble--other'
                    }
                  >
                    <Space size={8} wrap style={{ marginBottom: 4 }}>
                      <Typography.Text strong>{item.author.fullName}</Typography.Text>
                      <Tag color={roleTagColor[item.author.role] ?? 'default'}>
                        {roleLabel(item.author.role)}
                      </Tag>
                    </Space>
                    <Typography.Paragraph
                      style={{ marginBottom: 4, whiteSpace: 'pre-wrap' }}
                    >
                      {item.text}
                    </Typography.Paragraph>
                    <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                      {dayjs(item.createdAt).format('DD.MM.YYYY HH:mm:ss')}
                    </Typography.Text>
                  </div>
                </List.Item>
              );
            }}
          />
        )}
        <div ref={listEndRef} />
      </div>

      <Flex gap={10} className="chat-compose">
        <Input.TextArea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Напишите сообщение…"
          autoSize={{ minRows: 2, maxRows: 5 }}
          onPressEnter={(e) => {
            if (!e.shiftKey) {
              e.preventDefault();
              void handleSend();
            }
          }}
          disabled={sending}
        />
        <Button
          type="primary"
          size="large"
          icon={<SendOutlined />}
          loading={sending}
          onClick={() => void handleSend()}
        >
          Отправить
        </Button>
      </Flex>
    </PageCard>
  );
}
