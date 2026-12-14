import { Button } from "@shafiul23/atoms"

type OrderBookToggleProps = {
  enabled: boolean
  onClick: () => void
}

export function OrderBookToggle({ enabled, onClick }: OrderBookToggleProps) {
  return (
    <Button onClick={onClick}>
      {enabled ? "Stop order book" : "Start order book"}
    </Button>
  )
}
