import { HelpButton } from "../atoms/HelpButton"
import type { RefObject } from "react"
import { FullscreenToggle } from "../atoms/FullscreenToggle"
import { FeedStatus } from "../atoms/FeedStatus"
import { OrderBookToggle } from "../atoms/OrderBookToggle"

type MarketHeaderProps = {
  isStale: boolean
  isWaiting: boolean
  connectionLabel: string
  heartbeatCount: number
  error?: string | null
  enabled?: boolean
  onToggle?: () => void
  fullscreenTargetRef?: RefObject<HTMLElement | null>
}

export function MarketHeader({
  isStale,
  isWaiting,
  connectionLabel,
  heartbeatCount,
  error,
  enabled = false,
  onToggle,
  fullscreenTargetRef,
}: MarketHeaderProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="max-w-prose sm:flex-1">
        <p className="text-sm font-medium text-accent-text">
          Coinbase · Market dashboard
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          BTC-GBP
        </h1>
        <p className="mt-2 text-sm text-muted">
          Bitcoin / British Pound
        </p>
        {(onToggle || fullscreenTargetRef) && (
          <div className="mt-4 flex flex-wrap gap-3">
            {onToggle && <OrderBookToggle enabled={enabled} onClick={onToggle} />}
            <div className="flex items-center gap-1">
              {fullscreenTargetRef && <FullscreenToggle targetRef={fullscreenTargetRef} />}
              {onToggle && (
                <HelpButton label="How the order book works" icon="question">
                  Start connects to Coinbase and loads current bitcoin buy and sell
                  orders in pounds. The dashboard shows changes every 500 ms.
                  Stop disconnects and marks the last prices as stale.
                </HelpButton>
              )}
            </div>
          </div>
        )}
      </div>
      <FeedStatus
        isStale={isStale}
        isWaiting={isWaiting}
        connectionLabel={connectionLabel}
        heartbeatCount={heartbeatCount}
        error={error}
      />
    </header>
  )
}
