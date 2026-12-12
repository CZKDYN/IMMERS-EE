import type { ViewerQuality } from './viewerQuality'

export default function ViewerQualityControl({ value, change, disabled }: {
  value: ViewerQuality; change: (value: ViewerQuality) => void; disabled?: boolean
}) {
  return <label className="viewer-quality">Graphics quality
    <select value={value} disabled={disabled} onChange={event => change(event.target.value as ViewerQuality)}>
      <option value="auto">Auto</option>
      <option value="low">Low</option>
      <option value="medium">Medium</option>
      <option value="high">High</option>
    </select>
  </label>
}
