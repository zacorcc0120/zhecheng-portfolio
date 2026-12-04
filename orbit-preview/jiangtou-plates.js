// The anchors refer to the original story's scroll positions. Each set holds
// that moment while its supporting views advance on the same scroll track.
const jiangtouPlateSequences = [
  { at: .156, title: '现场草图与窄天井', layout: 'pair', plates: [
    ['site-sketch', '爱莲家祠 · 现场草图'],
    ['site-notes', '狭长天井 · 尺寸标注'],
  ] },
  { at: .207, title: '从测绘到调研模型', layout: 'lead', plates: [
    ['ailian-model', '爱莲家祠 · v08 轴测'],
    ['ailian-overhead', '祠堂俯视'],
    ['research-case', '调研档案'],
  ] },
  { at: .337, title: '从平面原型到空间方案', layout: 'stack', plates: [
    ['plan-prototype', '平面原型'],
    ['space-options', '空间方案'],
  ] },
  { at: .424, title: '纵向院落', layout: 'quad', plates: [
    ['long-plan', '首层平面'],
    ['long-open', '去屋面'],
    ['long-dimensions', '外包尺寸'],
    ['long-exploded', '构件分解'],
  ] },
  { at: .424, title: '单侧厢房 · 左右方案', layout: 'quad', plates: [
    ['type-single-wing', '左厢房 · 轴测'],
    ['single-right-view', '右厢房 · 轴测'],
    ['single-left-plan', '左厢房 · 首层'],
    ['single-right-plan', '右厢房 · 首层'],
  ] },
  { at: .424, title: '单侧厢房 · 去屋面对照', layout: 'pair', plates: [
    ['single-left-open', '左厢房'],
    ['single-right-open', '右厢房'],
  ] },
  { at: .424, title: '正房与垂直侧厢 · 左右方案', layout: 'quad', plates: [
    ['cross-left-view', '左侧厢 · 轴测'],
    ['type-cross-wing', '右侧厢 · 轴测'],
    ['cross-left-plan', '左侧厢 · 首层'],
    ['cross-right-plan', '右侧厢 · 首层'],
  ] },
  { at: .424, title: '垂直侧厢 · 去屋面对照', layout: 'pair', plates: [
    ['cross-left-open', '左侧厢'],
    ['cross-right-open', '右侧厢'],
  ] },
  { at: .653, title: '双侧厢房 · 模型与尺寸', layout: 'pair', plates: [
    ['court-workbench-view', '完整轴测'],
    ['court-dimensions', '外包尺寸'],
  ] },
  { at: .653, title: '双侧厢房 · 构架与构件', layout: 'pair', plates: [
    ['court-workbench-open', '去屋面'],
    ['court-workbench-exploded', '构件分解'],
  ] },
  { at: .699, title: '从三类院落的天井向里看', layout: 'lead', plates: [
    ['court-walk', '双侧厢房 · 天井'],
    ['long-walk', '纵向院落 · 天井'],
    ['single-right-walk', '单侧厢房 · 天井'],
  ] },
  { at: .699, title: '从正房转入垂直侧厢', layout: 'pair', plates: [
    ['cross-left-walk', '左侧厢 · 院内人视'],
    ['cross-right-walk', '右侧厢 · 院内人视'],
  ] },
  { at: .731, title: '纵向院落与单侧厢房 · 屋面细节', layout: 'lead', plates: [
    ['long-detail', '纵向院落 · 瓦面'],
    ['single-left-detail', '左厢房 · 檐口'],
    ['single-right-detail', '右厢房 · 檐口'],
  ] },
  { at: .731, title: '双侧厢房与垂直侧厢 · 屋面交接', layout: 'lead', plates: [
    ['court-detail', '双侧厢房 · 屋面交接'],
    ['cross-left-detail', '左侧厢 · 屋面交接'],
    ['cross-right-detail', '右侧厢 · 屋面交接'],
  ] },
  { at: .765, title: '分层瓦端 · 整体与构件', layout: 'quad', plates: [
    ['tile-view', '完整轴测'],
    ['tile-open', '去屋面'],
    ['tile-exploded', '构件分解'],
    ['tile-dimensions', '外包尺寸'],
  ] },
  { at: .765, title: '分层瓦端 · 平面与近景', layout: 'lead', plates: [
    ['tile-plan', '首层平面'],
    ['tile-eaves', '飞檐与屋面'],
    ['tile-end', '分层瓦与线脚'],
  ] },
  { at: .765, title: '分层瓦端 · 局部二层', layout: 'quad', plates: [
    ['upper-view', '完整轴测'],
    ['upper-open', '去屋面'],
    ['upper-exploded', '构件分解'],
    ['upper-dimensions', '外包尺寸'],
  ] },
  { at: .765, title: '局部二层 · 平面与檐口', layout: 'quad', plates: [
    ['upper-first', '首层平面'],
    ['upper-plan', '二层平面'],
    ['upper-eaves', '飞檐与屋面'],
    ['upper-tile', '分层瓦与线脚'],
  ] },
  { at: .765, title: '挑檐压顶 · 构件与尺度', layout: 'lead', plates: [
    ['cap-exploded', '构件分解'],
    ['cap-open', '去屋面'],
    ['cap-dimensions', '外包尺寸'],
  ] },
  { at: .765, title: '挑檐压顶 · 平面与近景', layout: 'quad', plates: [
    ['cap-plan', '首层平面'],
    ['cap-second', '二层平面'],
    ['eaves-cap', '飞檐与屋面'],
    ['cap-tile', '分层瓦与线脚'],
  ] },
];
