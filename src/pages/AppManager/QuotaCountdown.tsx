import React, { useSyncExternalStore } from 'react';
import { useUsageClock } from '../../hooks/useUsageClock';
import { calendarDaysUntil, countdownElapsed } from '../../utils/modelUsage';

const subscribeMounted = () => () => {};
const clientMounted = () => true;
const serverMounted = () => false;

function formatQuotaCountdown(resetAt: number, now: number, compact?: boolean): string {
  const minutes = Math.max(0, Math.ceil((resetAt * 1000 - now) / 60_000));
  if (minutes >= (compact ? 48 : 24) * 60) {
    const days = Math.floor(minutes / (24 * 60));
    const hours = Math.floor((minutes % (24 * 60)) / 60);
    return `${days}d${hours}h`;
  }
  if (minutes >= 60) {
    return `${Math.floor(minutes / 60)}h${minutes % 60}m`;
  }
  return `${minutes}m`;
}

export const QuotaCountdown: React.FC<{
  resetAt?: number | null;
  compact?: boolean;
  dateOnly?: boolean;
  estimated?: boolean;
  small?: boolean;
  parenthesized?: boolean;
  inheritTypography?: boolean;
  prefix?: string;
  label?: string;
  expiredLabel?: string;
}> = ({
  resetAt,
  compact,
  dateOnly,
  estimated,
  small,
  parenthesized,
  inheritTypography,
  prefix = '',
  label,
  expiredLabel,
}) => {
  const now = useUsageClock(!!resetAt);
  const mounted = useSyncExternalStore(subscribeMounted, clientMounted, serverMounted);
  if (compact && (!mounted || !resetAt)) return null;
  if (compact && resetAt && countdownElapsed(resetAt, now, dateOnly)) {
    return expiredLabel ? (
      <span className="quota-countdown shrink-0 whitespace-nowrap text-[10px] font-semibold text-cyber-text-secondary">
        {expiredLabel}
      </span>
    ) : null;
  }
  const countdown =
    resetAt && mounted
      ? dateOnly
        ? `${Math.max(0, calendarDaysUntil(resetAt, now))}d`
        : formatQuotaCountdown(resetAt, now, compact)
      : '';
  const display = estimated && countdown ? `≈${countdown}` : countdown;
  const typography = inheritTypography
    ? ''
    : ` ${small ? 'text-[10px]' : 'text-[12px]'} font-semibold leading-[16px]`;
  return (
    <span
      aria-label={label && display ? `${label} ${display}` : undefined}
      className={`quota-countdown ${compact ? '' : 'w-[64px] '}inline-flex flex-shrink-0 items-center justify-center align-middle text-center text-cyber-text${typography}`}
    >
      {display ? `${prefix}${parenthesized ? `(${display})` : display}` : ''}
    </span>
  );
};
