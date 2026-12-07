function orbitTourCameraDistance(aspect) {
  // Was 6.85: the tour planet read as small next to 28 cards. 4.75 makes the
  // WebGL planet ~1.45x larger, matching the CSS fallback planet enlargement
  // in tour.css. tour.js computes discRadius from this same function, so the
  // orbit geometry scales with it and stays consistent.
  return 4.75 * Math.max(1, .77 / aspect);
}

const orbitProjects = (() => {
  return [
    {
      id: 'jiangtou',
      title: '江头村建筑生成系统',
      summary: '将自然语言转译为江头村民居的空间与构件规则。',
      liveUrl: 'https://jiangtou-ai-workflow.fly.dev/',
      accent: '#7fa8a0',
      fallbackPosition: [64, 52],
      planet: { type: 'ice', palette: ['#2a3b3a', '#4e6b68', '#7c9b96', '#b5c9c5'], radius: .21, orbit: 4.8, speed: .082, angle: .35, height: .18, ring: true },
    },
    {
      id: 'ming',
      title: '明式家具生成系统',
      summary: '以中文需求驱动明式家具建模，比较方案、逐件修订并导出 Rhino 模型。',
      accent: '#b38e6d',
      fallbackPosition: [38, 63],
      planet: { type: 'rocky', palette: ['#3a2b20', '#6e523c', '#9e7b5b', '#cbb195'], radius: .19, orbit: 6.3, speed: .066, angle: 1.48, height: -.22 },
      folder: 'ming-furniture',
    },
    {
      id: 'jiko',
      title: '迹刻 JIKO',
      summary: '记录时间、回顾一周，用自然语言创建待办。',
      accent: '#8ca7c5',
      fallbackPosition: [23, 44],
      planet: { type: 'gas', palette: ['#1e2a3a', '#3c526e', '#6782a3', '#a6bcd4'], radius: .18, orbit: 7.7, speed: .055, angle: 2.60, height: .28, ring: true },
      folder: 'jiko',
    },
    {
      id: 'recoveryx',
      title: 'RecoveryX',
      summary: '把训练记录和恢复评估放在同一条时间线上。',
      accent: '#a9b88e',
      fallbackPosition: [29, 25],
      planet: { type: 'rocky', palette: ['#2c3128', '#525c49', '#7e8a70', '#b8c2ab'], radius: .19, orbit: 9.1, speed: .046, angle: 3.72, height: -.16 },
      folder: 'recoveryx',
    },
    {
      id: 'gulou',
      title: '参数化鼓楼',
      summary: '在 Grasshopper 中构建鼓楼的平面、层级和构件规则。',
      accent: '#be8b80',
      fallbackPosition: [59, 27],
      planet: { type: 'gas', palette: ['#38221f', '#6b403a', '#9a6058', '#c99c93'], radius: .23, orbit: 10.6, speed: .039, angle: 4.82, height: .22, ring: true },
      folder: 'drum-tower',
    },
    {
      id: 'lattice',
      title: 'Generative Lattice',
      summary: '依据受力分布设计渐变开孔，再对照三种坐垫的应力结果。',
      accent: '#ae9cc2',
      fallbackPosition: [81, 51],
      planet: { type: 'ice', palette: ['#272230', '#4a4159', '#776a8a', '#b2a8c2'], radius: .17, orbit: 12.1, speed: .032, angle: 5.90, height: -.25 },
      folder: 'lattice',
    },
  ].map((project, index) => ({ ...project, number: String(index + 1).padStart(2, '0') }));
})();
