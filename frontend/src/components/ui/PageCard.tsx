import { Card, type CardProps } from 'antd';
import type { ReactNode } from 'react';

type PageCardProps = CardProps & {
  children: ReactNode;
};

export function PageCard({ className, children, ...rest }: PageCardProps) {
  return (
    <Card className={['page-card', className].filter(Boolean).join(' ')} {...rest}>
      {children}
    </Card>
  );
}
