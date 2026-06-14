type AppLogoProps = {
  size?: number;
  showText?: boolean;
  centered?: boolean;
  variant?: 'light' | 'dark';
  className?: string;
};

const LOGO_SRC = '/Consplus-logo.png';

export function AppLogo({
  size = 44,
  showText = true,
  centered = false,
  variant = 'dark',
  className,
}: AppLogoProps) {
  return (
    <div
      className={[
        'app-logo',
        centered ? 'app-logo--center' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <img
        src={LOGO_SRC}
        alt="ИнформПравоПлюс"
        width={size}
        height={size}
        className="app-logo__image"
        draggable={false}
      />
      {showText ? (
        <div className="app-logo__text">
          <span
            className={
              variant === 'light' ? 'app-logo__title app-logo__title--light' : 'app-logo__title'
            }
          >
            ИнформПравоПлюс
          </span>
          <span
            className={
              variant === 'light'
                ? 'app-logo__subtitle app-logo__subtitle--light'
                : 'app-logo__subtitle'
            }
          >
            Система заявок
          </span>
        </div>
      ) : null}
    </div>
  );
}
