import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useI18n } from '../../hooks/useI18n';
import { useSystemDark } from '../../hooks/useSystemDark';
import { useThemeStore } from '../../stores/themeStore';
import { useBackgroundStore, type BackgroundMode } from '../../stores/backgroundStore';
import { ACCOUNT_NAME_MASK, useAccountPrivacyStore } from '../../stores/accountPrivacyStore';
import type {
  UsageIslandConfig,
  UsageIslandStyle,
  UsageIslandTheme,
} from '../../stores/usageIslandStore';
import { quotaTone } from '../../utils/quotaColors';
import { QuotaCountdown } from '../AppManager/QuotaCountdown';
import {
  useUsageTooltip,
  UsageTooltipOverlay,
  type UsageTooltipRequest,
} from './UsageIslandTooltip';
import { SourceIcon, UsageSourceRow } from './UsageSourceRow';
import { compactValue, type UsageIslandItem } from './usageIslandData';

const LOGO_SIZE = 48;
const COLUMN_ITEM_HEIGHT = 54;
// List rows: a title above one box per quota. Mirrors the list CSS, and the
// tray window sizes the same rows in tray_usage.rs.
const LIST_ROW_HEIGHT = 36;
const LIST_QUOTA_HEIGHT = 24;
const LIST_QUOTA_GAP = 4;
const LIST_ITEM_GAP = 2;
const LIST_INSET = 6;
const LIST_WIDTH = 280;
// Logo slot plus the end padding; mirrors the CSS.
const TOOLS_INSET = 60;
// Line columns touch; the two outer ones are wider, to clear the rounded ends.
const LINE_ITEM_WIDTH = 270;
const LINE_END_PADDING = 12;
// Per-source widths below which a line source drops its countdowns, then its second quota.
const LINE_FULL_WIDTH = 262;
const LINE_MIN_WIDTH = 190;
const DIAL_SIZE = 216;
const DIAL_CENTER = DIAL_SIZE / 2;
const DIAL_ITEM_RADIUS = 70;

function listHeight(items: UsageIslandItem[], compact: boolean) {
  const rows = items.reduce((height, item) => {
    const boxes = compact ? 1 : item.lines.length;
    return height + LIST_ROW_HEIGHT + boxes * (LIST_QUOTA_HEIGHT + LIST_QUOTA_GAP) - LIST_QUOTA_GAP;
  }, 0);
  return rows + Math.max(0, items.length - 1) * LIST_ITEM_GAP + 2 * LIST_INSET;
}

interface ItemDisplay {
  label: string;
  tone: string;
}

export type IslandSettings = Pick<
  UsageIslandConfig,
  'style' | 'reversed' | 'theme' | 'expandMode'
> &
  Partial<Pick<UsageIslandConfig, 'opacity' | 'showSmartAccess'>> & {
    /** App background; the floating window cannot read the main window's store. */
    background?: BackgroundMode;
  };

export interface IslandLayout {
  expanded: boolean;
  width: number;
  height: number;
  radius?: number;
  // Which part of the window stays put when it resizes: 0 start, 0.5 center, 1 end.
  anchorX: number;
  anchorY: number;
}

const islandLayout = (style: UsageIslandStyle) => (style === 'line' ? 'row' : style);

function useIslandFit(layout: string) {
  const root = useRef<HTMLDivElement>(null);
  const tools = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ available: 0, content: 0 });
  useLayoutEffect(() => {
    const stage = root.current;
    const content = tools.current;
    if (!stage || !content) return;
    const observer = new ResizeObserver(() =>
      setFit({
        available: stage.clientWidth,
        // Use layout width so unrelated visual transforms do not affect fitting.
        content: Math.ceil(parseFloat(getComputedStyle(content).width)),
      })
    );
    observer.observe(stage);
    observer.observe(content);
    return () => observer.disconnect();
  }, [layout]);
  return { root, tools, fit };
}

function lineDensity(available: number, count: number) {
  if (!available) return undefined;
  const share = (available - 2 * LINE_END_PADDING) / count;
  if (share < LINE_MIN_WIDTH) return 'tight';
  return share < LINE_FULL_WIDTH ? 'compact' : undefined;
}

function Gauge({
  percent,
  icon,
  smartActive = false,
}: {
  percent: number | null;
  icon: string | null;
  smartActive?: boolean;
}) {
  return (
    <span className="usage-island-gauge" data-smart-active={smartActive || undefined}>
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <circle className="usage-island-gauge-track" cx="16" cy="16" r="14.5" pathLength="100" />
        {!!percent && (
          <circle
            className="usage-island-gauge-value"
            cx="16"
            cy="16"
            r="14.5"
            pathLength="100"
            strokeDasharray={`${percent} 100`}
          />
        )}
      </svg>
      <SourceIcon icon={icon} />
    </span>
  );
}

function UsageRows({ item }: { item: UsageIslandItem }) {
  return (
    <span className="usage-island-rows">
      {item.lines.map((line, index) => (
        <span key={index} className="usage-island-row" data-tone={quotaTone(line.percent)}>
          <span className="usage-island-amount">{line.value}</span>
          {line.resetAt != null ? (
            <span className="usage-island-reset">
              <QuotaCountdown resetAt={line.resetAt} compact small />
            </span>
          ) : (
            line.label &&
            line.percent !== null && <span className="usage-island-line-label">{line.label}</span>
          )}
        </span>
      ))}
    </span>
  );
}

export function useUsageIslandAppearance(theme: UsageIslandTheme) {
  const resolved = useThemeStore((state) => state.resolved);
  const systemDark = useSystemDark();
  const effectiveTheme = (theme as string) === 'translucent' ? 'dark' : theme;
  const surface =
    effectiveTheme === 'auto'
      ? resolved
      : effectiveTheme === 'system'
        ? systemDark
          ? 'dark'
          : 'light'
        : effectiveTheme;
  return {
    surface,
    className: `usage-island usage-island-theme-${surface}${
      theme === 'auto' ? ' usage-island-theme-auto' : ''
    }`,
  };
}

export function UsageIslandTexture({
  theme,
  background,
}: {
  theme: UsageIslandTheme;
  background?: BackgroundMode;
}) {
  // Use the app's static textures. Character Flow stays in the main window.
  if (theme !== 'auto' || !background || background === 'none' || background === 'characters')
    return null;
  return (
    <span
      aria-hidden="true"
      data-island-texture={background}
      className={`usage-island-texture ${
        background === 'basalt'
          ? 'app-background-basalt'
          : `app-background-material app-background-${background}`
      }`}
    />
  );
}

function Dial({
  items,
  displays,
  pick,
  onPick,
  tooltip,
}: {
  items: UsageIslandItem[];
  displays: ItemDisplay[];
  pick: string | null;
  onPick?: (key: string | null) => void;
  tooltip: ReturnType<typeof useUsageTooltip>;
}) {
  const slice = (Math.PI * 2) / items.length;
  return items.map((item, index) => {
    const display = displays[index];
    const angle = -Math.PI / 2 + index * slice;
    return (
      <div key={item.key} role="listitem" className="usage-island-item">
        <button
          type="button"
          className="usage-island-dial-item"
          {...tooltip.handlers(item.key)}
          data-tone={display.tone}
          data-usage-source={item.key}
          aria-label={`${item.name} ${display.label} ${item.value}`}
          aria-pressed={item.key === pick}
          style={{
            left: Math.round(DIAL_CENTER + DIAL_ITEM_RADIUS * Math.cos(angle)),
            top: Math.round(DIAL_CENTER + DIAL_ITEM_RADIUS * Math.sin(angle)),
          }}
          onClick={() => onPick?.(item.key === pick ? null : item.key)}
        >
          <Gauge percent={item.percent} icon={item.icon} smartActive={item.smartActive} />
          <span className="usage-island-amount">{item.value}</span>
        </button>
      </div>
    );
  });
}

export function UsageIslandView({
  items,
  settings,
  pick = null,
  onPick,
  hover = null,
  masked = false,
  available,
  availableHeight,
  onLayout,
  onTooltipChange,
  tooltipResetKey,
}: {
  items: UsageIslandItem[];
  settings: IslandSettings;
  pick?: string | null;
  onPick?: (key: string | null) => void;
  /** Set by hosts that track the cursor themselves. */
  hover?: boolean | null;
  /** The host already applied the privacy setting, as a separate window cannot follow it. */
  masked?: boolean;
  /** Fixed width for hosts that follow the island instead of containing it. */
  available?: number;
  /** Where the full list would be taller, its quotas sit side by side. */
  availableHeight?: number;
  onLayout?: (layout: IslandLayout) => void;
  onTooltipChange?: (tooltip: UsageTooltipRequest | null) => void;
  tooltipResetKey?: number;
}) {
  const { t } = useI18n();
  const hidden = useAccountPrivacyStore((privacy) => privacy.hidden);
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const appBackground = useBackgroundStore((state) => state.mode);
  const { style, theme, expandMode } = settings;
  const background = settings.background ?? appBackground;
  const { surface, className } = useUsageIslandAppearance(theme);
  const reversed = settings.reversed.includes(style);
  const layout = islandLayout(style);
  // These open into their content alone; the logo only stands in while collapsed.
  const contentOnly = style === 'list' || style === 'line';
  // A pick only shows in the collapsed logo, which these never return to when always open.
  const pickable = !contentOnly || expandMode !== 'always';
  // Without a logo to click again, leaving closes an island opened by a click.
  const over = hover ?? hovered;
  const [wasOver, setWasOver] = useState(over);
  if (over !== wasOver) {
    setWasOver(over);
    if (!over && contentOnly) setPinned(false);
  }
  const { root, tools, fit } = useIslandFit(layout);
  const width = available ?? fit.available;
  const picked = items.find((item) => item.key === pick);
  const expanded =
    items.length > 0 &&
    (expandMode === 'always' ||
      (expandMode === 'click' && pinned) ||
      (expandMode === 'hover' && over));
  const vertical = layout === 'column' || layout === 'list';
  const Source = pickable ? 'button' : 'div';
  const compactList =
    layout === 'list' && availableHeight != null && listHeight(items, false) > availableHeight;
  const lineWidth = items.length * LINE_ITEM_WIDTH + 2 * LINE_END_PADDING;
  const fullSize = {
    width:
      layout === 'dial'
        ? DIAL_SIZE
        : layout === 'list'
          ? Math.min(LIST_WIDTH, width || LIST_WIDTH)
          : layout === 'column'
            ? LOGO_SIZE
            : style === 'line'
              ? Math.max(LOGO_SIZE, Math.min(lineWidth, width || lineWidth))
              : fit.content + TOOLS_INSET,
    height:
      layout === 'dial'
        ? DIAL_SIZE
        : layout === 'list'
          ? Math.max(LOGO_SIZE, listHeight(items, compactList))
          : layout === 'column'
            ? LOGO_SIZE + items.length * COLUMN_ITEM_HEIGHT + 8
            : LOGO_SIZE,
  };
  const displays = items.map((item): ItemDisplay => {
    const account = item.kind === 'account';
    const label = account && hidden && !masked ? ACCOUNT_NAME_MASK : item.detail;
    return {
      label,
      tone: quotaTone(item.percent),
    };
  });
  const tooltip = useUsageTooltip({
    items: items.map((item, index) => ({ ...item, detail: displays[index].label })),
    style,
    expanded,
    nativeHover: hover,
    theme: surface === 'light' ? 'light' : 'dark',
    resetLabel: t('accountCenter.reset'),
    onChange: onTooltipChange,
    resetKey: tooltipResetKey,
    zoom: tooltipResetKey,
  });
  useEffect(() => {
    onLayout?.({
      expanded,
      width: fullSize.width,
      height: fullSize.height,
      ...(layout === 'list' ? { radius: 24 } : {}),
      anchorX: layout === 'dial' ? 0.5 : layout === 'row' && reversed ? 1 : 0,
      anchorY: layout === 'dial' ? 0.5 : vertical && reversed ? 1 : 0,
    });
  }, [onLayout, expanded, fullSize.width, fullSize.height, layout, reversed, vertical]);
  return (
    <div ref={root} className="usage-island-fit" data-layout={layout} data-reversed={reversed}>
      <div
        className="usage-island-track"
        style={
          {
            '--usage-island-width': `${fullSize.width}px`,
            '--usage-island-height': `${fullSize.height}px`,
            '--usage-island-tools-max': width ? `${width - TOOLS_INSET}px` : 'none',
            '--usage-island-surface-opacity': `${settings.opacity ?? 100}%`,
          } as CSSProperties
        }
        data-layout={layout}
        data-reversed={reversed}
      >
        <div
          className={className}
          data-layout={layout}
          data-reversed={reversed}
          data-expanded={expanded}
          data-style={style}
          data-density={style === 'line' ? lineDensity(width, items.length) : undefined}
          data-compact={compactList || undefined}
          onPointerEnter={(event) => {
            if (event.pointerType === 'mouse') setHovered(true);
          }}
          onPointerLeave={(event) => {
            if (event.pointerType === 'mouse') setHovered(false);
          }}
        >
          <UsageIslandTexture theme={theme} background={background} />
          {layout === 'dial' ? (
            <div className="usage-island-dial" role="list" aria-hidden={!expanded}>
              <Dial
                items={items}
                displays={displays}
                pick={pick}
                onPick={onPick}
                tooltip={tooltip}
              />
            </div>
          ) : (
            <div ref={tools} className="usage-island-tools" role="list" aria-hidden={!expanded}>
              {items.map((item, index) => {
                const display = displays[index];
                const content = contentOnly ? (
                  <UsageSourceRow
                    item={{ ...item, detail: display.label }}
                    compact={compactList || style === 'line'}
                  />
                ) : (
                  <>
                    <Gauge percent={item.percent} icon={item.icon} smartActive={item.smartActive} />
                    {layout === 'column' ? (
                      <span className="usage-island-amount">{item.value}</span>
                    ) : (
                      <UsageRows item={item} />
                    )}
                  </>
                );
                const label = `${item.name} ${display.label} ${item.value}`;
                return (
                  <div key={item.key} role="listitem" className="usage-island-item">
                    <Source
                      {...(pickable
                        ? {
                            type: 'button' as const,
                            'aria-label': label,
                            'aria-pressed': item.key === pick,
                            onClick: () => onPick?.(item.key === pick ? null : item.key),
                          }
                        : {})}
                      className="usage-island-tool"
                      {...tooltip.handlers(item.key)}
                      data-tone={display.tone}
                      data-usage-source={item.key}
                      data-smart-active={item.smartActive || undefined}
                    >
                      {content}
                    </Source>
                  </div>
                );
              })}
            </div>
          )}
          <button
            type="button"
            className="usage-island-toggle"
            {...(picked ? tooltip.handlers(picked.key, true) : {})}
            aria-label={
              picked && !contentOnly
                ? picked.name
                : t(expanded ? 'usageIsland.collapse' : 'usageIsland.expand')
            }
            aria-pressed={picked && !contentOnly ? true : undefined}
            aria-expanded={expanded}
            disabled={!items.length || (expandMode === 'always' && (contentOnly || !picked))}
            onClick={() => {
              // A picked source shown in the logo slot is cleared first; the next
              // click goes back to expanding or collapsing. Where the logo hides
              // once open, it always opens, and a source's own row clears the pick.
              if (picked && !contentOnly) onPick?.(null);
              else setPinned(!expanded);
            }}
          >
            <span
              key={picked?.key ?? 'logo'}
              className="usage-island-logo"
              data-tone={picked ? quotaTone(picked.percent) : undefined}
            >
              {picked?.percent === null ? (
                <span className="usage-island-logo-value">
                  <SourceIcon icon={picked.icon} />
                  <span>{compactValue(picked.value)}</span>
                </span>
              ) : picked ? (
                <Gauge
                  percent={picked.percent}
                  icon={picked.icon}
                  smartActive={picked.smartActive}
                />
              ) : (
                <img src="/brand/bird.png" alt="" draggable={false} />
              )}
            </span>
          </button>
        </div>
      </div>
      {!onTooltipChange && tooltip.request && <UsageTooltipOverlay request={tooltip.request} />}
    </div>
  );
}

function ThumbnailMark({ x, y }: { x: number; y: number }) {
  return <circle cx={x} cy={y} r="5" fill="none" stroke="currentColor" strokeWidth="2" />;
}

export function UsageIslandThumbnail({
  style,
  reversed,
}: {
  style: UsageIslandStyle;
  reversed: boolean;
}) {
  const layout = islandLayout(style);
  if (layout === 'dial')
    return (
      <svg viewBox="0 0 120 64" aria-hidden="true">
        <circle cx="60" cy="32" r="30" fill="currentColor" opacity="0.14" />
        <circle cx="60" cy="32" r="7" fill="currentColor" />
        {[0, 1, 2, 3, 4, 5].map((index) => {
          const angle = -Math.PI / 2 + (index * Math.PI) / 3;
          return (
            <ThumbnailMark
              key={index}
              x={60 + 20 * Math.cos(angle)}
              y={32 + 20 * Math.sin(angle)}
            />
          );
        })}
      </svg>
    );
  if (layout === 'list')
    return (
      <svg viewBox="0 0 120 64" aria-hidden="true">
        <rect x="30" y="1" width="60" height="62" rx="10" fill="currentColor" opacity="0.14" />
        {[10, 39].map((y) => (
          <g key={y}>
            <circle cx="39" cy={y} r="2.5" fill="currentColor" opacity="0.7" />
            <rect x="44" y={y - 1.5} width="26" height="3" rx="1.5" fill="currentColor" />
            {[34, 22].map((fill, index) => (
              <g key={fill}>
                <rect
                  x="36"
                  y={y + 5 + index * 8}
                  width="48"
                  height="6"
                  rx="2"
                  fill="currentColor"
                  opacity="0.3"
                />
                <rect
                  x="36"
                  y={y + 5 + index * 8}
                  width={fill}
                  height="6"
                  rx="2"
                  fill="currentColor"
                />
              </g>
            ))}
          </g>
        ))}
      </svg>
    );
  if (layout === 'column')
    return (
      <svg viewBox="0 0 120 64" aria-hidden="true">
        <rect x="47" y="1" width="26" height="62" rx="13" fill="currentColor" opacity="0.14" />
        <circle cx="60" cy={reversed ? 51 : 13} r="7" fill="currentColor" />
        {(reversed ? [9, 28] : [28, 47]).map((y) => (
          <g key={y}>
            <ThumbnailMark x={60} y={y} />
            <rect x="55" y={y + 8} width="10" height="2.5" rx="1.25" fill="currentColor" />
          </g>
        ))}
      </svg>
    );
  return (
    <svg viewBox="0 0 120 64" aria-hidden="true">
      <rect x="2" y="18" width="116" height="28" rx="14" fill="currentColor" opacity="0.14" />
      {style !== 'line' && <circle cx={reversed ? 104 : 16} cy="32" r="9" fill="currentColor" />}
      {style === 'line'
        ? [12, 45, 78].map((x) => (
            <g key={x}>
              <circle cx={x + 2} cy="26.5" r="2.5" fill="currentColor" opacity="0.7" />
              <rect x={x + 6} y="25" width="18" height="3" rx="1.5" fill="currentColor" />
              <rect x={x} y="32" width="14" height="6" rx="2" fill="currentColor" />
              <rect
                x={x + 16}
                y="32"
                width="14"
                height="6"
                rx="2"
                fill="currentColor"
                opacity="0.5"
              />
            </g>
          ))
        : (reversed ? [15, 43, 71] : [37, 65, 93]).map((x) => (
            <g key={x}>
              <ThumbnailMark x={x} y={32} />
              <rect
                x={x + 8}
                y="27"
                width="9"
                height="3"
                rx="1.5"
                fill="currentColor"
                opacity="0.6"
              />
              <rect
                x={x + 8}
                y="34"
                width="9"
                height="3"
                rx="1.5"
                fill="currentColor"
                opacity="0.6"
              />
            </g>
          ))}
    </svg>
  );
}
