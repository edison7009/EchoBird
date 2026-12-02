import { accountCardPlanLabel } from '../pages/AppManager/accountPlanLabel';
import './brandCards.css';

/** An account's plan, shown the same way wherever the account is listed. */
export function AccountPlanBadge({ providerId, plan }: { providerId?: string; plan: string }) {
  return (
    <span className="brand-pill brand-plan min-w-0 truncate leading-normal">
      {accountCardPlanLabel(providerId, plan)}
    </span>
  );
}
