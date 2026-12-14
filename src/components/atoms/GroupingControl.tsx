import { Select } from "@shafiul23/atoms"

const GROUPING_OPTIONS = [
  { value: "", label: "Off" },
  ...["10", "100", "1000"].map((value) => ({ value, label: `£${value} buckets` })),
]

type GroupingControlProps = {
  interval: string | null
  onChange: (interval: string | null) => void
}

export function GroupingControl({ interval, onChange }: GroupingControlProps) {
  return (
    <Select
      label="Grouping"
      labelPlacement="inline"
      value={interval ?? ""}
      options={GROUPING_OPTIONS}
      onValueChange={(value) => onChange(value || null)}
    />
  )
}
