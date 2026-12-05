import { useState } from 'react'
import InkDefs from './bag/InkDefs'
import BattleScreen from './battle/BattleScreen'
import TitleScreen from './TitleScreen'

export default function App() {
  const [endless, setEndless] = useState<boolean | null>(null)
  return (
    <>
      <InkDefs />
      {endless === null ? <TitleScreen onStart={setEndless} /> : <BattleScreen endless={endless} onExit={() => setEndless(null)} />}
    </>
  )
}
