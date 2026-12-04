import type { ProjectKind } from "./projects";

type CaseEditorial = {
  takeaway: string;
  contribution: string;
  evidence: string;
  evidenceTarget: string;
  evidenceLabel: string;
  scope: string;
  problemTitle: string;
  decisionTitle: string;
  decisions: { title: string; body: string }[];
  outcomeTitle: string;
  reflectionTitle: string;
};

// Existing project material, edited for a quick first read. Research in progress
// is intentionally excluded until its author is ready to publish more evidence.
export const caseEditorial: Partial<Record<ProjectKind, CaseEditorial>> = {
  jiko: {
    takeaway: "把计时、回顾与提醒做进一个微信小程序。",
    contribution:
      "独立负责产品设计、界面交互、开发与发布准备；接入 DeepSeek 和 CloudBase 服务。",
    evidence:
      "已形成计时、时间轴、每日记录与周回顾流程，完成 AI 助手、提醒和云同步接入。",
    evidenceTarget: "time-into-memory",
    evidenceLabel: "查看产品流程",
    scope:
      "当前处于审核与内部测试阶段。网页上的计时器与助手演示都是本地交互示意，不保存记录、不调用模型；小程序本身已可运行，但长期使用效果仍待验证。",
    problemTitle: "记录要轻，回顾要有用。",
    decisionTitle: "四个决定，贯穿整条时间轴。",
    // Stated as decisions rather than features: each one is a choice that
    // closed off alternatives, and a reader can disagree with the choice
    // without needing to know what the screen looks like.
    decisions: [
      {
        title: "01 / Reduce friction in recording.",
        body: "把圆环计时器放在首页中心，围绕活动类型、开始与暂停组织操作。开始一次记录只需要两个动作，记录入口服务于正在发生的事，而不是服务于一份事后要填的表单。代价是记录的粒度由活动分类决定，无法在计时中写更细的描述。",
      },
      {
        title: "02 / Turn records into a coherent timeline.",
        body: "时间轴保留事件顺序，每日记录与周回顾负责汇总活动分布。同一份记录既要能回答「刚才做了什么」，也要能帮助回看一段时间的安排——这决定了数据模型必须同时保存起止时间与活动分类，而不只是时长。",
      },
      {
        title: "03 / Connect reflection and reminders.",
        body: "小迹助手通过 DeepSeek 解析活动与时间信息，服务于记录与提醒；微信订阅消息与定时触发器承接到期通知。解析完成后仍然需要用户确认，AI 只提出结构化草稿，不直接写入提醒。",
      },
      {
        title: "04 / Keep personal expression available.",
        body: "长期使用的记录工具需要适应个人审美与环境，因此提供主题色、圆环样式、壁纸强度与深浅色模式。这些设置只改变呈现，不改变记录本身——个性化不会让数据在不同主题之间变得不可比。",
      },
    ],
    outcomeTitle: "RECORD. REVIEW. REMIND.",
    reflectionTitle: "记录频率、提醒到达率与周回顾仍待验证。",
  },
  recovery: {
    takeaway: "把身体感受、训练记录与历史变化放到同一条反馈路径中。",
    contribution:
      "负责产品概念、信息架构与界面交互设计，组织评估、记录、历史和反馈之间的关系。",
    evidence:
      "已完成晨起、训练前与训练后评估框架，以及训练记录、恢复状态和历史界面。",
    evidenceTarget: "interactive",
    evidenceLabel: "查看核心界面",
    scope:
      "当前展示产品原型与示例数据。评分权重和阈值属于待验证的设计规则，不能据此判断实际训练效果或提供医学诊断。",
    problemTitle: "一次评分，需要放回训练情境。",
    decisionTitle: "让评估结果可以被回看和解释。",
    decisions: [
      {
        title: "按训练阶段拆分输入",
        body: "晨起恢复、训练前准备度和训练后反馈分别记录不同时间点的状态。保留记录时间与阶段，避免把一天中的不同感受混成一个分数。",
      },
      {
        title: "为主观选择提供描述",
        body: "问卷为分值配备具体的感受描述，让用户根据睡眠、关节感受或动作稳定性选择。设计目标是让重复记录更容易理解，是否改善一致性仍需通过试用检验。",
      },
      {
        title: "单独呈现关键异常项",
        body: "原型将异常信号与普通加权结果分开呈现，避免平均分掩盖单项信息。下文展示的是界面与规则设计，权重及触发条件尚需进一步验证。",
      },
      {
        title: "把当次记录接回历史",
        body: "以训练记录、恢复状态和历史页面组织回看路径。读者可以在案例中看到当前评估如何与过去的记录建立联系，示例趋势不代表真实用户改善。",
      },
    ],
    outcomeTitle: "已完成的评估与记录流程。",
    reflectionTitle: "题目理解与评分权重仍待验证。",
  },
  lattice: {
    takeaway: "从晶格试件的结构响应，走向坐垫的渐变开孔设计。",
    contribution:
      "负责参数化建模、晶格结构探索与仿真分析，将几何生成、打印样件和坐垫方案比较连接起来。",
    evidence:
      "已有数字模型、打印样件和 ANSYS 云图；PP 坐垫原型与两种开孔方案有同工况对比。",
    evidenceTarget: "validation",
    evidenceLabel: "查看仿真结果",
    scope:
      "TPU 晶格试件与 PP 坐垫属于不同阶段、不同材料的研究。现有结果是静力分析，舒适性、透气性与长期使用表现仍需实测。",
    problemTitle: "结构怎么变，支撑会怎样变？",
    decisionTitle: "先建立比较条件，再读取结果。",
    decisions: [
      {
        title: "统一试件的几何参照",
        body: "以 100 × 100 × 40 mm 为试件尺寸、约 20% 为目标填充率，用体积与骨架长度估算杆件半径，并在实体模型中复核。让拓扑比较有共同的尺寸基础。",
      },
      {
        title: "把材料差异留在结果旁",
        body: "在顶面 500 N、底面固定的工况下比较 TPU 蜂巢与 Voronoi，并将聚氨酯泡沫作为材料参照。泡沫与晶格使用不同材料，结果差异不能只归因于拓扑。",
      },
      {
        title: "用样件检查制造表达",
        body: "将数字几何转化为打印样件，观察杆件、孔隙和连接。样件用于补充几何与制造观察；结构性能仍需实体压缩实验与材料测试校准。",
      },
    ],
    outcomeTitle: "完成几何、样件与方案对比。",
    reflectionTitle: "材料测试、网格收敛与实体压缩尚待完成。",
  },
  tower: {
    takeaway: "用同一套参数规则生成四角与八角鼓楼构架。",
    contribution:
      "负责建筑特征梳理、规则提取与 Rhino / Grasshopper 参数化建模。",
    evidence:
      "已形成从柱网、层级骨架到构件实体的生成过程，并展示不同平面配置及构架爆炸图。",
    evidenceTarget: "parametric-system",
    evidenceLabel: "查看生成过程",
    scope:
      "当前研究覆盖整体形态和主要构架。榫卯、斗拱与屋面细节尚未完整建模；网页模型是参数关系的简化演示。",
    problemTitle: "怎样让建筑关系随参数一起变化？",
    decisionTitle: "把整体形态拆成相互依赖的规则。",
    decisions: [
      {
        title: "先生成柱网，再建立上部结构",
        body: "以中心点、平面边数、控制半径和柱间距建立底层参照。四角与八角配置沿用后续生成逻辑，便于比较同一规则在不同平面条件下的输出。",
      },
      {
        title: "让层级与收分共同决定轮廓",
        body: "将总体高度、檐层数量与逐层缩放组织成竖向序列。各层构架依据标高和缩放关系生成，使形态变化可以追溯到控制参数。",
      },
      {
        title: "保留骨架到实体的中间过程",
        body: "先建立柱网和结构线，再生成柱体、梁枋与顶部结构。用分解图展示中间结果，方便检查构件来源和层级关系。",
      },
    ],
    outcomeTitle: "从参数构架到材质表达。",
    reflectionTitle: "榫卯细节与地方尺寸尚待校准。",
  },
  architecture: {
    takeaway: "用江头村民居的空间规则，把场地需求变成可修改的院落。",
    contribution:
      "整理地方建筑规则，搭建参数化生成、方案检查与模型交付的工作流程。",
    evidence:
      "实现四类民居生成和构件编辑。本次审查回读了 8 份 Rhino 文件。",
    evidenceTarget: "anatomy",
    evidenceLabel: "查看双侧厢房构造",
    scope: "系统覆盖需求输入、约束核对、空间生成、构件编辑与模型导出。",
    problemTitle: "怎样让建筑关系随场地条件一起变化？",
    decisionTitle: "把现场记录转化为可执行的空间关系。",
    decisions: [
      {
        title: "从入口与窄天井开始",
        body: "以爱莲家祠为独立调研案例，把台阶、入口与窄天井的现场记录整理进调研模型。",
      },
      {
        title: "确认条件后生成",
        body: "梳理场地面宽、进深和房间需求，先核对系统解释的参数和建议，再生成院落。",
      },
      {
        title: "按构件检查结果",
        body: "在一个方案中对照轴测、首层平面和分解视图，再定位需要调整的门窗或墙体。",
      },
    ],
    outcomeTitle: "四类民居布局与模型交付。",
    reflectionTitle: "从生成结果回到设计。",
  },
};
