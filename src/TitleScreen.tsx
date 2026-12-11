import { useState } from 'react'
import DetailPanel from './battle/DetailPanel'
import './battle/battle.css'
import { WeaponTable } from './bag/ItemInfo'
import SoundToggle from './SoundToggle'
import { art } from './assets'

export default function TitleScreen({ onStart }: { onStart: (endless: boolean) => void }) {
  const [view, setView] = useState<'menu' | 'help' | 'codex'>('menu')
  return (
    <main className="app battle menu">
      <img className="scene" src={art('bg-title')} alt="" />
      <h1>方寸之間<span className="seal" aria-hidden="true">守城</span></h1>
      <p>整理行囊，守住城關</p>
      <button className="primary" onClick={() => onStart(false)}>尋常模式<small>守滿 100 波即勝</small></button>
      <button className="primary" onClick={() => onStart(true)}>無限模式<small>波次無限・換貨重整不限次</small></button>
      <div className="row">
        <button onClick={() => setView('help')}>玩法介紹</button>
        <button onClick={() => setView('codex')}>兵器庫</button>
      </div>
      <SoundToggle />
      {view === 'codex' && <DetailPanel onClose={() => setView('menu')} />}
      {view === 'help' && (
        <div className="battle panel">
          <nav><button onClick={() => setView('menu')}>關閉</button></nav>
          <article>
            <h3>目標</h3>
            <p>敵人沿官道攻城，城防歸零即失敗。尋常模式共 100 波，每 10 波一章：第 5 波菁英、第 10 波首領。城防不會自行回滿，靠工匠箱與固城特性修補。</p>
            <h3>兵器鋪</h3>
            <p>每波結束開鋪。把貨架物品免費拖入行囊即可裝備；下一波開始時貨架清空。貨架偶爾會出高階品；珍階第 21 波起、神階第 41 波起才會出現。</p>
            <p>同名同階重疊可升階（凡→良→珍→神），選取物品時可合成的對象會發金光並標「合」。拖到其他物品上，被壓住的會移回貨架。</p>
            <p>選取後再點一下可旋轉。每 3～4 波可啟封 6 格（第一次在第 3 波後），第 40 波後行囊全開。</p>
            <p>換一批貨：不限次數；尋常模式前 3 次免費，之後 10 銅錢起、每次加 10。逐出兵器：先按「逐出兵器」再點物品，本局不再出現（行囊內已有的保留）；尋常模式 5 次。</p>
            <h3>兵器一覽</h3>
            <WeaponTable />
            <h3>戰鬥</h3>
            <p>兵器自動攻擊。殺敵蓄氣，滿了可放絕招「萬劍齊發」。殺敵得經驗，升級時三選一特性；尋常模式修為上限 40 級，滿級後經驗化為銅錢。</p>
            <p>幽靈會週期虛化，虛化時打不到；女鬼尖嘯使兵器裝填變慢。</p>
            <h3>操作</h3>
            <p>拖曳放置；滑鼠右鍵或 R 旋轉；Space 絕招；Tab 倍速；Enter 迎敵；Esc 開關詳情（持有兵器、特性、兵器庫）。</p>
          </article>
        </div>
      )}
    </main>
  )
}
