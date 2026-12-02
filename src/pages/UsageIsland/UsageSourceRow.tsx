import { Box } from 'lucide-react';
import { AccountPlanBadge } from '../../components/AccountPlanBadge';
import { useI18n } from '../../hooks/useI18n';
import { quotaTone } from '../../utils/quotaColors';
import { QuotaCountdown } from '../AppManager/QuotaCountdown';
import type { UsageIslandItem } from './usageIslandData';

// Accounts abbreviate these periods while models spell them out.
const periods = [
  ['5h', 'model.quota.fiveHour'],
  ['7d', 'model.quota.weekly'],
] as const;
// Boxes side by side fit "5小时" but not "5 hours".
const COMPACT_LABEL_LENGTH = 3;

export function SourceIcon({ icon }: { icon: string | null }) {
  return icon ? (
    <img src={icon} alt="" className="usage-island-icon" draggable={false} />
  ) : (
    <Box aria-hidden="true" className="usage-island-icon" />
  );
}

/**
 * A source's icon, name and plan above its quotas, each written inside its own bar.
 * The tray preview, the list and the line share it; their CSS only sets the sizes.
 */
export function UsageSourceRow({
  item,
  compact = false,
}: {
  item: UsageIslandItem;
  /** The quota boxes share one line. */
  compact?: boolean;
}) {
  const { t } = useI18n();
  const periodLabel = (label: string) => {
    const period = periods.find(([short, key]) => label === short || label === t(key));
    if (!period) return label;
    const full = t(period[1]);
    return compact && full.length > COMPACT_LABEL_LENGTH ? period[0] : full;
  };
  return (
    <>
      <span className="usage-source">
        <SourceIcon icon={item.icon} />
        <span className="usage-source-name">
          {item.kind === 'account' ? item.detail || item.name : item.name}
        </span>
        {item.plan && <AccountPlanBadge providerId={item.providerId} plan={item.plan} />}
      </span>
      <span className="usage-quotas">
        {item.lines.map((line, index) => (
          <span key={index} className="usage-quota" data-tone={quotaTone(line.percent)}>
            {line.percent !== null && (
              <span
                className="usage-quota-fill"
                aria-hidden="true"
                style={{ width: `${line.percent}%` }}
              />
            )}
            {line.label && <span className="usage-quota-label">{periodLabel(line.label)}</span>}
            <span className="usage-quota-end">
              {line.resetAt != null && (
                <span className="usage-island-reset">
                  <QuotaCountdown resetAt={line.resetAt} compact inheritTypography />
                </span>
              )}
              <span className="usage-quota-value">{line.value}</span>
            </span>
          </span>
        ))}
      </span>
    </>
  );
}
