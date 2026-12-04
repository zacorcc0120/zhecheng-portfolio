const orbitStories = (() => {
  const shot = (file, label = '', treatment = '') => ({ file, label, treatment });
  const phone = (file, label = '') => shot('story/' + file, label, 'feather');
  const tower = (file, label = '', treatment = '') => shot('story/' + file, label, treatment);
  const ming = (file, label, treatment = '') => shot('story/' + file, label, treatment);
  const beat = (id, title, text, layout, shots, effect = '', span = .79) =>
    ({ id, title, text, layout, shots, effect, span });

  return {
    ming: [
      beat('overview', '明式家具\n生成系统', '从参考器物和中文需求出发，生成可比较、可修订、可交接的家具构件。', 'single', [
        ming('F055', 'AI 玫瑰椅'),
      ], '', 1.02),
      beat('sources', '先看器物的形制', '从馆藏图像观察椅圈、案面和腿足的位置关系，将能查证的尺寸与后续设计设值分别记录。', 'pair', [
        ming('F170', '黄花梨圈椅 · 克利夫兰艺术博物馆', 'feather'),
        ming('F190', '供桌 · 克利夫兰艺术博物馆', 'feather'),
      ], '', .89),
      beat('references', '三件参考模型', '平头案、翘头案和四出头官帽椅，分别提供桌案和靠背椅的建模起点。', 'triptych', [
        ming('F001', '参考平头案'),
        ming('F010', '参考翘头案'),
        ming('F019', '参考四出头官帽椅'),
      ], 'cascade', .97),
      beat('parts', '一张案子如何组成', '面心、边框、牙板、腿和枨都有独立对象。案面尺寸变化时，相关构件按规则联动。', 'grid', [
        ming('F007', '平头案 · 构件分色', 'feather'),
        ming('F006', '平头案 · 构件分解', 'feather'),
        ming('F009', '平头案 · 连接近景', 'feather'),
        ming('F079', '平头案 · 参考建模工作台'),
      ], 'cascade', .88),
      beat('reference-structure', '对照案面和椅背', '翘头案的两端翘头独立于案面主体。四出头官帽椅则沿搭脑、椅背和扶手组织上部构件。', 'grid', [
        ming('F015', '翘头案 · 构件分解', 'feather'),
        ming('F024', '四出头官帽椅 · 构件分解', 'feather'),
        ming('F078', '翘头案 · 工作台'),
        ming('F077', '四出头官帽椅 · 工作台'),
      ], 'cascade', .90),
      beat('families', '同一个工作台，\n四种结构', 'AI 设计入口可生成基础四足凳、官帽椅、圈椅和玫瑰椅。不同结构族各有一组参数和构件关系。', 'grid', [
        ming('F028', '基础四足凳'),
        ming('F037', '官帽椅'),
        ming('F046', '圈椅'),
        ming('F055', '玫瑰椅'),
      ], 'cascade', .98),
      beat('request', '用一句话开始设计', '输入「给我一把适合现代客厅的玫瑰椅，先比较一下」。工作台解释需求，再生成三款供比较。', 'pair', [
        ming('F091', '浏览器实拍 · 参考基准'),
        ming('F092', '浏览器实拍 · 开始新一轮候选'),
      ], 'cascade', .93),
      beat('candidates', '三款玫瑰椅', '这一组归档样例保持 460 mm 座高和相同木色，用宽深、靠背和扶手区分形态。', 'triptych', [
        ming('F055', '基准\n520 × 468 × 900 mm'),
        ming('F064', '较宽素框\n545 × 450 × 875 mm'),
        ming('F067', '较深低背\n500 × 493 × 855 mm'),
      ], 'cascade', 1.10),
      beat('views', '从正、侧面读差别', '正视能辨认素框与简化券口，侧视能看出椅背和扶手高度的变化。', 'six', [
        ming('F056', '基准 · 正视'),
        ming('F065', '较宽素框 · 正视'),
        ming('F068', '较深低背 · 正视'),
        ming('F057', '基准 · 侧视'),
        ming('F066', '较宽素框 · 侧视'),
        ming('F069', '较深低背 · 侧视'),
      ], 'cascade', 1.05),
      beat('lower-back', '靠背再低一点，\n座高别动', '同尺度正视中，椅背降低 15 mm，座高保持 460 mm。沿滚动可以来回看修改前后。', 'compare', [
        ming('F094', '修订 001 · 总高 900 mm', 'feather'),
        ming('F093', '修订 002 · 总高 885 mm', 'feather'),
      ], 'wipe', 1.34),
      beat('arm-rest', '只把扶手抬高一点', '扶手相对座面抬高 10 mm，总高保持。侧视和参数表用来核对具体改动。', 'pair', [
        ming('F095', '浏览器实拍 · 扶手修订'),
        ming('F096', '浏览器实拍 · 参数记录'),
      ], 'cascade', .92),
      beat('material', '几何定下来，再换木色', '切到深胡桃色时，外观作为单独的修订保存，27 件构件的几何保持原样。', 'pair', [
        ming('F083', '浅木预设', 'feather'),
        ming('F084', '深胡桃色预设', 'feather'),
      ], 'cascade', .87),
      beat('revision', '在后续修订里保留座高', '将座高固定为 450 mm。刷新恢复后再次改进深，修订 006 的外廓为 520 × 473 × 875 mm。', 'triptych', [
        ming('F070', '修订 006 · 主视'),
        ming('F071', '修订 006 · 正视'),
        ming('F072', '修订 006 · 侧视'),
      ], 'cascade', .96),
      {
        ...beat('assembly', '把玫瑰椅拆开看', '沿滚动展开搭脑、扶手、座架、牙板、腿柱和枨。这个演示使用与随附 3DM 对应的 27 件构件网格。', 'single', [], '', 1.62),
        sequence: { file: 'story/rose-assembly.webp', poster: 'story/rose-expanded.webp', label: '玫瑰椅 · 构件拆解', width: 480, height: 520, columns: 8, frames: 48 },
        model: { kind: 'rose', file: 'story/rose-parts.json' },
      },
      beat('rose-details', '走近搭脑与腿柱', '构件分色和近景帮助辨认搭脑、座架、矮栏以及贯通的腿柱。', 'lead', [
        ming('F061', '玫瑰椅 · 构件分色', 'feather'),
        ming('F062', '搭脑与背框近景', 'feather'),
        ming('F063', '座架与矮栏近景', 'feather'),
      ], 'cascade', .95),
      beat('round-back', '圈椅的连续曲线', '从主视到爆炸图，看连续椅圈与靠背、腿柱如何连接。', 'grid', [
        ming('F046', 'AI 圈椅 · 主视'),
        ming('F051', '圈椅 · 构件分解', 'feather'),
        ming('F053', '椅圈与靠背', 'feather'),
        ming('F054', '座架与支撑', 'feather'),
      ], 'cascade', 1.0),
      beat('round-width', '把椅圈加宽以后', '圈宽调整时，复验记录了 11 件联动构件和 18 件保持构件。', 'pair', [
        ming('F047', '圈椅 · 原版正视'),
        ming('F074', '圈宽增加后 · 正视'),
      ], 'cascade', .86),
      beat('rhino', '在 Rhino 里逐件选取', '导出的毫米制 3DM 保留对象名称与图层。打开后可以分别选中扶手、搭脑和腿柱。', 'triptych', [
        ming('F103', 'Rhino 8 · 扶手'),
        ming('F104', 'Rhino 8 · 搭脑'),
        ming('F105', 'Rhino 8 · 腿柱'),
      ], 'cascade', 1.03),
      beat('closing', '把当前版本带走', '交付包附有 7 件独立 3DM 样例。每件都做过文件读回，保留毫米单位和有效闭合构件。', 'lead', [
        ming('F070', '玫瑰椅 · 修订 006'),
        ming('F106', 'Rhino 8 · 改后扶手'),
        ming('F108', 'Rhino 8 · 改后腿柱'),
      ], '', .95),
    ],
    jiko: [
      beat('overview', '迹刻 JIKO', '从一次计时开始，把日常活动、回顾和待办串在一起。', 'single', [
        phone('ai-assistant', '迹刻小程序'),
      ], '', .94),
      beat('record', '先记下此刻', '选一个活动，开始计时。结束时，把时长和活动留在当天的记录里。', 'timer', [
        phone('ai-assistant', '迹刻 · 计时演示'),
      ], 'timer', .94),
      beat('review', '回看这一周', '一周的活动按日期和类别汇总。日历告诉你哪天有记录，圆环和列表帮你看时间用在了哪里。', 'device-orbit', [
        phone('ai-assistant', '从一次活动开始'),
        phone('weekly-review', '在周回顾里看时间分布'),
      ], 'device-orbit', 1.12),
      beat('assistant', '留一件事给以后', '用一句话记下想做的事。小迹提取事项和时间，把草稿留给用户确认。', 'lead', [
        phone('ai-assistant', '小迹入口'),
        phone('assistant-detail', '助手输入区'),
      ], '', .91),
      beat('appearance', '把记录界面\n调成自己的样子', '主题色、壁纸和触感可以单独设置，计时圆环也有不同样式。', 'pair', [
        phone('theme-system', '主题、壁纸与触感'),
        phone('appearance-system', '显示模式与圆环样式'),
      ], 'cascade', .93),
      beat('closing', '记录，也能回到日常', '从当下的计时，到一周的回顾，再到下一件想做的事。', 'single', [
        phone('weekly-review', '一周的时间轨迹'),
      ], '', .78),
    ],
    recoveryx: [
      beat('overview', 'RecoveryX', '把身体感受和训练记录留在同一天，再回到历史里观察变化。', 'single', [
        shot('recovery-hero', '', 'feather'),
      ], '', .92),
      beat('morning', '从晨起状态开始', '通过睡眠、精力和身体感受，记录今天的基础状态。', 'lead', [
        phone('sleep-assessment', '晨起睡眠自评'),
        phone('training-home', '当天的训练入口'),
      ], 'cascade'),
      beat('readiness', '训练前，\n再看一次准备度', '精力和动作感受分开记录，训练前后可以回到同一条记录比较。', 'pair', [
        phone('energy-assessment', '精力自评'),
        phone('questionnaire', '逐项问卷'),
      ], 'cascade'),
      beat('training', '记录每组训练', '选择动作，记录每组重量与次数，训练详情汇总当天完成的内容。', 'device-orbit', [
        phone('training-home', '训练首页'),
        phone('add-exercise', '添加动作'),
        phone('training-detail', '训练详情'),
      ], 'device-orbit', 1.46),
      beat('assessment', '练完，\n记录身体反馈', '训练结束后补记感受和不适，再查看问卷得分与反馈。', 'pair', [
        phone('discomfort-assessment', '训练后不适反馈'),
        phone('assessment-result', '评估结果'),
      ], 'cascade'),
      beat('recovery', '把一次感受\n放进趋势', '恢复中心同时查看当次反馈和近七次训练感受。', 'single', [
        phone('recovery-center', '恢复中心'),
      ], '', .89),
      beat('history', '沿时间线回看', '按月查看训练日期，和此前的恢复反馈一起读。', 'device-orbit', [
        phone('recovery-center', '恢复反馈'),
        phone('training-history', '训练历史'),
      ], 'device-orbit', .98),
      beat('closing', '评估、训练、回看', '把这一轮留下来，为下一次训练保留参照。', 'pair', [
        shot('feature-overview', '训练与恢复功能', 'feather'),
        shot('closing-overview', '从评估到历史', 'feather'),
      ], '', .88),
    ],
    gulou: [
      beat('overview', '侗族鼓楼\n参数化建模', '从广西三江的木构鼓楼出发，用柱网、层檐和收分解释形态如何长成。', 'single', [
        tower('octagon-hero', '八角鼓楼'),
      ], '', .96),
      beat('craft', '读懂密檐之下的木构', '先看底层的柱、横向连接与层层挑出的屋檐，再整理它们的比例关系。', 'lead', [
        tower('plaza-render', '鼓楼场景渲染', 'feather'),
        tower('eaves-underside', '檐下构造', 'feather'),
        tower('craft-map', '侗族木构营造技艺'),
      ], '', .96),
      beat('rules', '先定下平面与柱距', '以中心点组织柱网。控制边数、底层半径和柱距，建立四角与八角两种底层参照。', 'pair', [
        tower('square-frame-plan', '四角 · 柱网俯视'),
        tower('octagon-frame-plan', '八角 · 柱网俯视'),
      ], 'cascade'),
      beat('structure', '从柱网向上搭构架', '主柱先建立竖向支撑，梁枋在各层横向相接，骨架再生成构件。', 'triptych', [
        tower('primary-columns', '主要支撑柱'),
        tower('vertical-frame', '竖向构架'),
        tower('horizontal-frame', '横向构架'),
      ], 'build', 1.06),
      {
        ...beat('raising', '让层檐逐层就位', '从底层柱网向上搭起层檐，逐层收分。横向转动视角，可以沿柱与梁的连接回看。', 'single', [], '', 1.56),
        model: { kind: 'tower', poster: 'story/octagon-exploded.webp', label: '八角鼓楼 · 构架示意' },
      },
      beat('frame', '层层内收，\n形成鼓楼轮廓', '层檐数量、标高和缩放共同决定每层的位置。对照轴测与立面，可以看清收分。', 'grid', [
        tower('square-frame-detail', '四角鼓楼 · 构架实体'),
        tower('square-frame-axon', '四角鼓楼 · 构架轴测'),
        tower('octagon-frame-axon', '八角鼓楼 · 构架轴测'),
        tower('octagon-frame-front', '八角鼓楼 · 构架立面'),
      ], 'cascade'),
      beat('parameters', '把关系写进 Grasshopper', '参数面板集中控制高度、层檐、收分及檐口出挑，电池组把输入连到各层构件。', 'lead', [
        tower('grasshopper-rules', 'Grasshopper 生成流程'),
        tower('parameters', '建筑参数面板'),
      ], '', .88),
      beat('variants', '四角与八角，\n共用生成规则', '替换平面条件，跟着同一套关系比一比屋顶轮廓和构架。', 'grid', [
        tower('square-render', '四角 · 整体'),
        tower('octagon-hero', '八角 · 整体'),
        tower('square-roof-plan', '四角 · 屋顶俯视'),
        tower('octagon-roof-plan', '八角 · 屋顶俯视'),
      ], 'cascade', .96),
      beat('study', '对照两种楼身的比例', '在模型的正视和轴测之间对照，观察主体高度、檐层与顶部的比例。', 'grid', [
        tower('square-model-front', '四角 · 正视'),
        tower('octagon-model-front', '八角 · 正视'),
        tower('square-model-axon', '四角 · 轴测'),
        tower('octagon-model-axon', '八角 · 轴测'),
      ], 'cascade', .90),
      beat('material', '用单色看清层檐', '换成黑色亚克力材质的渲染，从两个角度看四角鼓楼的轮廓和层级。', 'pair', [
        tower('square-acrylic', '四角 · 黑色亚克力材质'),
        tower('square-acrylic-angle', '四角 · 另一机位'),
      ], 'cascade', .72),
      beat('explode', '沿着楼层拆开看', '把屋檐和主体构架沿高度展开，观察它们在各层的位置。', 'pair', [
        tower('square-exploded', '四角构件分解'),
        tower('octagon-exploded', '八角构件分解'),
      ], 'build', .96),
      beat('section', '从剖开的一侧看里外关系', '透视和线框把内部支撑留在视野里，屋檐与梁柱可以对着看。', 'grid', [
        tower('octagon-cut', '八角 · 构架透视'),
        tower('octagon-cut-perspective', '八角 · 侧向透视'),
        tower('square-exploded-outline', '四角 · 分解线框'),
        tower('octagon-exploded-outline', '八角 · 分解线框'),
      ], 'cascade'),
      beat('joints', '把视线拉近到节点', '从柱头到挑檐，对照细节渲染，观察木构件相遇的位置。', 'grid', [
        tower('joint-column', '柱头与梁'),
        tower('joint-assembly', '檐下节点分解'),
        tower('joint-beams', '环向梁枋'),
        tower('joint-bracket', '梁架交接'),
      ], 'cascade', 1.03),
      beat('render', '让构架关系显出来', '用材质渲染、线框和分色视图呈现模型，分别观察轮廓、柱网与檐层。', 'triptych', [
        tower('octagon-night', '八角 · 材质渲染'),
        tower('octagon-wireframe', '八角 · 线框表现'),
        tower('octagon-structure-color', '八角 · 分色表现'),
      ], 'cascade', .85),
      {
        ...beat('motion', '沿线框看八角鼓楼', '滚动推进原始演示片段，往回可以重新观察柱身和层檐。', 'single', [], 'video', 1.66),
        video: { file: 'story/octagon-motion.mp4', poster: 'story/octagon-motion.webp', label: '八角鼓楼 · 线框演示' },
      },
      beat('closing', '回到完整鼓楼', '同一套参数连起柱网、构件与层檐，让四角与八角模型能被并排比较。', 'pair', [
        tower('square-render-side', '四角鼓楼'),
        tower('octagon-side', '八角鼓楼'),
      ], '', .88),
    ],
    lattice: [
      beat('overview', 'Generative\nLattice', '从一个晶胞开始，把打印和结构分析带进渐变开孔坐垫的设计。', 'single', [
        shot('cover-editorial', '晶格形态研究', 'feather'),
      ], '', .96),
      beat('topology', '先改变单元，再看整体', '蜂巢、Kelvin、Voronoi 与极小曲面提供不同的孔隙组织方式。', 'grid', [
        shot('honeycomb-model', '蜂巢'),
        shot('kelvin-model', 'Kelvin 晶胞'),
        shot('voronoi-model', 'Voronoi'),
        shot('minimal-surface', '极小曲面'),
      ], 'cascade', .98),
      {
        ...beat('growth', '从一个晶胞\n长出一片', '蜂巢结构从中心逐渐向外重复。转动视角，可以看到上下面与贯通杆件如何连接。', 'single', [], '', 1.43),
        model: { kind: 'lattice', file: 'orbit-honeycomb.json', poster: 'honeycomb-model.webp', label: '蜂巢晶胞 · 几何生成示意' },
      },
      beat('prototype', '从模型到打印样件', '从参数化工作流生成几何，再用打印样件观察杆件、连通和孔隙。', 'lead', [
        shot('specimens', '打印样件'),
        shot('printing', '打印过程'),
        shot('lattice-workflow', '晶格生成流程'),
      ], 'cascade', .96),
      beat('simulation', '把试件放在同一工况下', '底面固定，顶面施加 500 N。对照两种 TPU 晶格与聚氨酯泡沫的应力分布。', 'triptych', [
        shot('honeycomb-stress', 'TPU 蜂巢'),
        shot('voronoi-stress', 'TPU Voronoi'),
        shot('foam-stress', 'PU 泡沫'),
      ], 'cascade', 1.04),
      beat('deformation', '再看哪里变形', '总变形云图保留各试件的色标与单位，泡沫作为另一种材料的参照。', 'triptych', [
        shot('honeycomb-deformation', '蜂巢 · 总变形'),
        shot('voronoi-deformation', 'Voronoi · 总变形'),
        shot('foam-deformation', '泡沫 · 总变形'),
      ], 'cascade', 1.04),
      beat('seat', '把方法移到坐垫上', '先建立 PP 腰托坐垫的原始曲面，用正、侧视图确认几何。', 'pair', [
        shot('seat-front', '坐垫正视'),
        shot('seat-side', '坐垫侧视'),
      ], 'cascade'),
      beat('load', '把载荷和几何放在一起看', '在原始坐垫上定义分析工况，再寻找支撑区与可开孔的区域。', 'pair', [
        shot('load-setup', '坐垫工况设置'),
        shot('seat-original-stress', '原始坐垫 · 应力'),
      ], 'cascade'),
      beat('gradient', '让开孔随位置变化', '把受力分布作为几何调整的依据，分别生成两种渐变镂空。', 'stack', [
        shot('ameba-workflow', '拓扑推演'),
        shot('gradient-workflow', '渐变开孔流程'),
      ], 'cascade'),
      beat('comparison', '在 A 和 B 之间对照', '沿滚动从方案 A 进入方案 B，观察开孔形态和腰托过渡区的应力分布。', 'compare', [
        shot('seat-a-stress', '方案 A · 7.29 MPa'),
        shot('seat-b-stress', '方案 B · 7.43 MPa'),
      ], 'wipe', 1.30),
      beat('closing', '三种方案的结果', '原始坐垫峰值应力为 8.72 MPa，两种开孔方案的总变形均为 9.53 mm。', 'lead', [
        shot('seat-results', '两种渐变镂空 · 应力与总变形'),
        shot('seat-original-stress', '原始坐垫'),
      ], '', .98),
    ],
  };
})();
