import { useSyncExternalStore } from 'react'
import { getSound, subscribeSound, toggleSound } from './audio'

export default function SoundToggle() {
  const sound = useSyncExternalStore(subscribeSound, getSound)
  return (
    <div className="sound">
      <button aria-pressed={sound.music} title={`音樂：${sound.music ? '開' : '關'}`} onClick={() => toggleSound('music')}>樂</button>
      <button aria-pressed={sound.sfx} title={`音效：${sound.sfx ? '開' : '關'}`} onClick={() => toggleSound('sfx')}>音</button>
    </div>
  )
}
