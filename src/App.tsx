import { useState } from 'react'
import BattleScreen from './battle/BattleScreen'
import Defs from './Defs'
import TitleScreen from './TitleScreen'

export default function App() {
  const [endless, setEndless] = useState<boolean | null>(null)
  return (
    <>
      <Defs />
      {endless === null ? <TitleScreen onStart={setEndless} /> : <BattleScreen endless={endless} onExit={() => setEndless(null)} />}
    </>
  )
}
