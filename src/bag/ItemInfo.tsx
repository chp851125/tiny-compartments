import { SPECIAL } from '../battle/traits'
import { ITEMS, TIERS, TIER_ATTACK } from './bag'
import type { ItemKind } from './bag'
import ItemIcon from './ItemIcon'

type Info = { hits: string; text: string; rare?: string; divine?: string }

const INFO: Record<ItemKind, Info> = {
  sleeve: { hits: '單體', text: '每輪射出 2 支追蹤箭（各 60% 傷害）', rare: '破甲箭：目標 4 秒內受傷 +25%' },
  crossbow: { hits: '單體', text: '每輪連射 3 箭（各 45% 傷害）', rare: '每第 4 輪必定暴擊' },
  shotgun: { hits: '多體', text: '扇出 3 枚鐵翎分打多敵（各 70% 傷害），擊退', rare: '火翎：命中造成小範圍爆炸' },
  repeater: { hits: '單體', text: '每輪持續射出 5 箭（各 35% 傷害）', rare: '每次命中增傷 2%，最多 +50%' },
  cannon: { hits: '範圍', text: '拋出巨石，落地碎裂傷及周圍敵人', rare: '碎甲：目標 4 秒內受傷 +25%', divine: '分裂出 3 次小爆炸' },
  drum: { hits: '範圍・擊退', text: '擂鼓震波轟擊一處，擊退周圍敵人（首領只被擊退一半距離）', rare: '緩速 2 秒', divine: '暈眩 0.8 秒' },
  flamer: { hits: '範圍・持續', text: '對一處持續噴焰 2 秒，每 0.25 秒傷害一次', rare: '噴完留下火地' },
  bomb: { hits: '範圍', text: '投擲爆炸', rare: '緩速 2.5 秒', divine: '暈眩 1 秒' },
  skybow: { hits: '直線穿透', text: '穿透箭貫穿一路上的敵人', rare: '首次命中彈射另一敵（50% 傷害）', divine: '一次射出三箭' },
  longgun: { hits: '直線穿透', text: '擲出重矛貫穿一路上的敵人', rare: '破甲：目標 4 秒內受傷 +25%', divine: '火矛：灼燒 3 秒持續傷害' },
  thunder: { hits: '直線穿透', text: '揮幡引雷，瞬間貫穿整條直線', rare: '擊退', divine: '感電：暈眩 0.8 秒' },
  crow: { hits: '範圍・隨機', text: '火鴉隨機轟擊射程內敵人並爆炸', rare: '爆炸後再分裂 2 次小爆炸' },
  puppet: { hits: '單體', text: '人偶雙弩連射 4 矢（各 70% 傷害）', rare: '爆裂矢：命中造成小範圍爆炸', divine: '減防：目標 4 秒內受傷 +25%' },
  blade: { hits: '多體・反彈', text: '飛刃穿透敵人、碰壁反彈，持續 3 秒', rare: '緩速 2 秒' },
  whetstone: { hits: '輔助', text: '提高暴擊率' },
  furnace: { hits: '輔助', text: '提高傷害，但降低城防上限' },
  scope: { hits: '輔助', text: '提高暴擊傷害' },
  bracer: { hits: '輔助', text: '提高傷害' },
  toolbox: { hits: '輔助', text: '每 30 秒修復城防' },
  barricade: { hits: '輔助', text: '提高城防上限', divine: '反傷：近戰敵人攻城時受到 50% 反擊' },
  jade: { hits: '輔助', text: '銅錢收入增加' },
  scroll: { hits: '輔助', text: '經驗增加' },
}

const AUX_LABEL: Record<string, string> = { damage: '傷害', crit: '暴擊率', critDamage: '暴擊傷害', city: '城防上限', repair: '修復', coin: '銅錢', exp: '經驗' }

const GROUPS = ['單體', '多體', '範圍', '直線穿透']

// 依打擊方式分組的兵器表
export function WeaponTable() {
  return (
    <table className="weapon-table">
      <tbody>
        {GROUPS.map((group) => (
          <tr key={group}>
            <th>{group}</th>
            <td>
              {(Object.keys(ITEMS) as ItemKind[]).filter((k) => INFO[k].hits.startsWith(group)).map((k) => {
                const def = ITEMS[k]
                return 'attack' in def && (
                  <div key={k}>
                    <ItemIcon kind={k} />
                    <span>{def.name}<small>{def.tag}・射程{def.range}</small></span>
                  </div>
                )
              })}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const TAGS = ['普通', '範圍', '穿透', '召喚'] as const

// 依兵器特性（標籤）分組，附該類專屬特性
export function TagTable() {
  return (
    <table className="weapon-table">
      <tbody>
        {TAGS.map((tag) => (
          <tr key={tag}>
            <th>{tag}</th>
            <td>
              {(Object.keys(ITEMS) as ItemKind[]).filter((k) => ITEMS[k].tag === tag).map((k) => {
                const def = ITEMS[k]
                return 'attack' in def && (
                  <div key={k}>
                    <ItemIcon kind={k} />
                    <span>{def.name}<small>{INFO[k].hits}・射程{def.range}</small></span>
                  </div>
                )
              })}
              {Object.values(SPECIAL).filter((t) => t.tag === tag).map((t) => <p key={t.name}>專屬「{t.name}」：{t.text}</p>)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

// 未指定 tier 時（兵器庫）列出各品階數值
export default function ItemInfo({ kind, tier }: { kind: ItemKind; tier?: number }) {
  const def = ITEMS[kind]
  const info = INFO[kind]
  const traits = Object.values(SPECIAL).filter((t) => t.tag === def.tag).map((t) => t.name)
  const skill = (rank: number, text?: string) =>
    text && <p className={tier !== undefined && tier < rank ? 'locked' : ''}>{TIERS[rank]}階：{text}</p>
  return (
    <div className="info">
      <h3>
        {tier !== undefined && `${TIERS[tier]}・`}{def.name}
        <small>{'attack' in def && !info.hits.startsWith(def.tag) ? `${def.tag}｜${info.hits}` : info.hits}</small>
      </h3>
      {'attack' in def ? (
        <p>攻 {Math.round(def.attack * TIER_ATTACK[tier ?? 0])}／裝填 {def.reload} 秒／射程{def.range}</p>
      ) : (
        <p>
          {Object.entries(def.aux as Record<string, number[]>).filter(([stat]) => stat !== 'reflect').map(([stat, values]) => {
            const shown = (tier === undefined ? values : [values[tier]]).map((v) => (stat === 'repair' ? v : Math.round(v * 100)))
            return `${AUX_LABEL[stat]} ${shown[0] < 0 ? '−' : '+'}${shown.map(Math.abs).join('/')}${stat === 'repair' ? '' : '%'}`
          }).join('，')}
        </p>
      )}
      <p>{info.text}</p>
      {skill(2, info.rare)}
      {skill(3, info.divine)}
      {traits.length > 0 && <p className="boost">專屬特性：{traits.join('、')}</p>}
    </div>
  )
}
