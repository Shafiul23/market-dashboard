import { Button } from "@shafiul23/atoms"

type OrderBookToggleProps = {
  enabled: boolean
  onClick: () => void
}

export function OrderBookToggle({ enabled, onClick }: OrderBookToggleProps) {
  return (
    <Button className="min-w-40" onClick={onClick}>
      {enabled ? "Stop order book" : "Start order book"}
    </Button>
  )
}
