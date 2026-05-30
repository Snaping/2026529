import { Illusion } from "./types";

export const illusions: Illusion[] = [
  {
    id: "rotating-snakes",
    name: "旋转蛇",
    nameEn: "Rotating Snakes",
    category: "motion",
    tags: ["旋转", "运动", "北冈明佳"],
    description: "北冈明佳创作的经典视错觉——看似旋转的同心圆环，实际上是完全静止的图像。",
    phenomenon:
      "当你注视这幅图像时，同心圆环似乎在缓慢旋转，尤其是当你移动视线或用余光观察时，旋转感更加强烈。但仔细盯住任何一个区域，旋转就会停止。",
    principle:
      "这种运动错觉源于不对称的亮度梯度。每个圆环单元由从亮到暗的渐变色块组成，方向在相邻圆环中交替排列。视觉系统在处理这些亮度梯度时，会产生「运动信号」的误判——侧抑制（lateral inhibition）机制使神经元对边界产生过冲响应，而不对称的梯度导致这种过冲偏向某个方向，被大脑解读为运动。余光区域（周边视觉）对亮度梯度更敏感，因此运动感在边缘视觉中更强。",
    history:
      "由日本立命馆大学教授北冈明佳（Akiyoshi Kitaoka）于2003年创作，是最著名的周边漂移错觉之一。这类错觉的研究可追溯到Fraser和Wilcox（1979）以及Faubert & Herbert（1999）的工作。",
    relatedIds: ["peripheral-drift", "spinning-dancer"],
    hasReveal: true,
    parameters: [
      { key: "rings", label: "圆环数", min: 3, max: 8, default: 5, step: 1 },
      { key: "segments", label: "分段数", min: 8, max: 32, default: 16, step: 4 },
      { key: "contrast", label: "对比度", min: 0.3, max: 1, default: 0.85, step: 0.05 },
    ],
  },
  {
    id: "peripheral-drift",
    name: "斜视运动",
    nameEn: "Peripheral Drift Illusion",
    category: "motion",
    tags: ["运动", "边缘视觉", "漂移"],
    description: "黑白渐变图案在边缘视觉中产生缓慢漂移的运动错觉。",
    phenomenon:
      "当你注视图像中心时，外围的图案似乎在缓慢旋转或漂移。但当你直接注视任何一部分时，运动感消失。",
    principle:
      "与旋转蛇原理类似，基于不对称的亮度梯度。每个单元从黑到白的渐变方向一致排列，周边视觉对这种梯度变化高度敏感，但缺乏足够的时间分辨率来精确编码静态边界，因此将其误读为运动。眨眼或移动视线会重置适应状态，增强运动感。",
    history:
      "最先由Fraser和Wilcox（1979）描述，后由Faubert和Herbert（1999）系统研究。北冈明佳使其广为人知。",
    relatedIds: ["rotating-snakes", "spinning-dancer"],
    hasReveal: true,
    parameters: [
      { key: "rings", label: "圆环数", min: 2, max: 6, default: 4, step: 1 },
      { key: "contrast", label: "对比度", min: 0.4, max: 1, default: 0.9, step: 0.1 },
    ],
  },
  {
    id: "spinning-dancer",
    name: "旋转舞者",
    nameEn: "Spinning Dancer",
    category: "motion",
    tags: ["双稳态", "旋转方向", "认知"],
    description: "一个旋转的剪影舞者——你看到她顺时针还是逆时针旋转？",
    phenomenon:
      "旋转舞者可以同时被感知为顺时针旋转和逆时针旋转。大多数人首先看到某个方向，然后通过努力可以切换方向。有些人可以轻松在两个方向间切换。",
    principle:
      "这是一个双稳态感知（bistable perception）的例子。剪影缺少深度信息（如面部特征、左右手），因此大脑需要自行推断旋转方向。当深度信息模糊时，视觉系统可以构建两种等价的三维解释，并在这两种解释间切换——这种现象被称为「感知竞争」（perceptual rivalry）。",
    history:
      "原版由日本网页设计师Nobuyuki Kayahara于2003年创作。后来被广泛用于声称测试「左脑/右脑主导」的说法，但这种说法缺乏科学依据——任何人都可以通过练习看到两个方向。",
    relatedIds: ["rotating-snakes", "rubins-vase"],
    hasReveal: false,
    parameters: [
      { key: "speed", label: "旋转速度", min: 0.5, max: 3, default: 1.2, step: 0.1 },
    ],
  },
  {
    id: "muller-lyer",
    name: "缪勒-莱尔错觉",
    nameEn: "Müller-Lyer Illusion",
    category: "geometric",
    tags: ["长度", "箭头", "经典"],
    description: "两条等长的线段，因为箭头方向不同而看起来长度截然不同。",
    phenomenon:
      "两条完全等长的水平线段，一条两端带向外张开的箭头（>—<），另一条带向内收拢的箭头（<—>），前者看起来明显比后者长。",
    principle:
      "主要有两种解释：(1) 大小恒常性误用理论：向外箭头类似房间远角的透视线，大脑将其解读为「远处的较大物体」，因此放大感知；向内箭头类似近处棱角，被解读为「近处的较小物体」。(2) 神经机制：箭头的翼展部分增加了图形的总占用面积，视觉系统将翼展纳入长度估计，导致误判。",
    history:
      "由德国社会学家兼生理学家弗兰茨·卡尔·缪勒-莱尔（Franz Carl Müller-Lyer）于1889年发现。是最早被系统研究的几何视错觉之一，至今仍是视觉感知研究的重要案例。",
    relatedIds: ["ebbinghaus", "poggendorff"],
    hasReveal: true,
    parameters: [
      { key: "angle", label: "箭头角度", min: 15, max: 60, default: 35, step: 5 },
      { key: "finLen", label: "翼展长度", min: 15, max: 50, default: 30, step: 5 },
    ],
  },
  {
    id: "ebbinghaus",
    name: "艾宾浩斯错觉",
    nameEn: "Ebbinghaus Illusion",
    category: "geometric",
    tags: ["大小", "相对", "经典"],
    description: "两个同样大小的圆，因为周围参照物不同而看起来大小迥异。",
    phenomenon:
      "一个被大圆包围的中心圆看起来很小，而一个被小圆包围的同样大小的中心圆看起来很大——尽管两个中心圆完全相同。",
    principle:
      "这是大小恒常性（size constancy）误用的经典案例。视觉系统将中心圆与周围圆进行相对比较：被大圆包围时，中心圆在对比下显得小；被小圆包围时则显得大。此外，被大圆包围的图形整体占据更大面积，大脑可能将其解读为「同一感知群组中更大的物体中的较小部分」。",
    history:
      "以德国心理学家赫尔曼·艾宾浩斯（Hermann Ebbinghaus）命名，他是最早描述这种相对大小错觉的学者之一。艾宾浩斯也是遗忘曲线和记忆研究的先驱。",
    relatedIds: ["muller-lyer", "poggendorff"],
    hasReveal: true,
    parameters: [
      { key: "centerSize", label: "中心圆大小", min: 15, max: 40, default: 25, step: 5 },
      { key: "surroundSize", label: "周围圆大小差", min: 5, max: 40, default: 25, step: 5 },
    ],
  },
  {
    id: "poggendorff",
    name: "波根多夫错觉",
    nameEn: "Poggendorff Illusion",
    category: "geometric",
    tags: ["对齐", "平行线", "阻断"],
    description: "一条斜线被两条平行线阻断后，看起来两端不再对齐。",
    phenomenon:
      "当一条对角线被两条平行竖线阻断时，线段的两半看起来不再对齐——似乎发生了位移。但它们实际上完美相连。",
    principle:
      "这种错觉源于大脑对深度和角度的过度补偿。当斜线被平行线阻断时，视觉系统试图估计被遮挡部分的角度和位置。大脑倾向于将锐角估计得更大（角度扩大效应），使得上半段的延伸线被「推离」其真实位置，导致对齐误判。",
    history:
      "由德国物理学家约翰·克里斯蒂安·波根多夫（Johann Christian Poggendorff）于1860年发现，他当时是《物理年鉴》的编辑，在审阅Zöllner的论文时注意到了这一现象。",
    relatedIds: ["zollner", "muller-lyer"],
    hasReveal: true,
    parameters: [
      { key: "gap", label: "间隙宽度", min: 40, max: 120, default: 80, step: 10 },
      { key: "angle", label: "斜线角度", min: 15, max: 55, default: 30, step: 5 },
    ],
  },
  {
    id: "zollner",
    name: "佐尔纳错觉",
    nameEn: "Zöllner Illusion",
    category: "geometric",
    tags: ["平行线", "斜线", "角度"],
    description: "平行竖线因为附加的短斜线而看起来不再平行。",
    phenomenon:
      "一系列平行竖线，每条线两侧交替添加方向不同的短斜线后，原本平行的竖线看起来歪歪扭扭，不再平行。",
    principle:
      "短斜线在竖线之间产生了角度对比效应。大脑倾向于将斜线与竖线之间的锐角估计得更大（角度扩大效应），同时将钝角估计得更小。由于相邻竖线上的短斜线方向相反，角度偏差也相反，使每条竖线向不同方向「倾斜」。",
    history:
      "由德国天体物理学家约翰·卡尔·弗里德里希·佐尔纳（Johann Karl Friedrich Zöllner）于1860年发现。他最初在研究光谱仪时注意到这种错觉。",
    relatedIds: ["poggendorff", "cafe-wall"],
    hasReveal: true,
    parameters: [
      { key: "lineCount", label: "竖线数量", min: 4, max: 10, default: 6, step: 1 },
      { key: "tickAngle", label: "短斜线角度", min: 15, max: 60, default: 35, step: 5 },
    ],
  },
  {
    id: "cafe-wall",
    name: "咖啡墙错觉",
    nameEn: "Café Wall Illusion",
    category: "geometric",
    tags: ["平行线", "倾斜", "灰缝"],
    description: "完全水平的灰色缝隙线看起来却像是倾斜的。",
    phenomenon:
      "由交替的黑白方砖行组成的墙壁图案，行间的灰色缝隙线虽然完全水平平行，却看起来向上或向下倾斜。",
    principle:
      "灰色缝隙两侧的黑白对比产生了亮度对比效应。缝隙上方的白色砖块使缝隙显得更暗，而下方的黑色砖块使缝隙显得更暗的另一侧——这种不对称的对比使大脑对缝隙的边界位置产生误判，将水平线「推」向不同方向。如果缝隙足够窄（小于约2角分），错觉最强；消除灰色缝隙后，错觉消失。",
    history:
      "由理查德·格雷戈里（Richard Gregory）在布里斯托尔一家咖啡馆的瓷砖墙壁上发现（约1979年），后与Priscilla Heard共同研究。这是从日常生活中发现科学现象的绝佳案例。",
    relatedIds: ["zollner", "poggendorff"],
    hasReveal: true,
    parameters: [
      { key: "rows", label: "行数", min: 3, max: 8, default: 5, step: 1 },
      { key: "offset", label: "偏移量", min: 0.1, max: 0.8, default: 0.5, step: 0.1 },
      { key: "gapWidth", label: "灰缝宽度", min: 1, max: 6, default: 3, step: 1 },
    ],
  },
  {
    id: "checker-shadow",
    name: "棋盘阴影错觉",
    nameEn: "Checker Shadow Illusion",
    category: "color",
    tags: ["颜色", "阴影", "亮度恒常"],
    description: "阴影下和光照下的两个方格颜色完全相同，但你看不出来。",
    phenomenon:
      "在一个带有阴影的棋盘图案中，阴影区域中标为A的方格和光照区域中标为B的方格看起来颜色截然不同。但实际上它们的像素值完全相同。",
    principle:
      "这是亮度恒常性（lightness constancy）的经典展示。大脑自动补偿照明条件：在阴影区域中的方格会被「提亮」感知（因为它在阴影中应该更暗，所以大脑认为它「实际上」更亮），而在光照区域中的方格则被正常感知。这种补偿在日常生活中通常是正确的，但在这种精心设计的场景中导致了严重误判。",
    history:
      "由麻省理工学院视觉科学家爱德华·阿德尔森（Edward H. Adelson）于1995年创作，是证明视觉系统不是简单光度计的最有力证据之一。",
    relatedIds: ["simultaneous-contrast", "color-assimilation"],
    hasReveal: true,
    parameters: [
      { key: "shadowIntensity", label: "阴影强度", min: 0.2, max: 0.8, default: 0.5, step: 0.1 },
      { key: "gridSize", label: "格子大小", min: 30, max: 60, default: 45, step: 5 },
    ],
  },
  {
    id: "color-assimilation",
    name: "颜色同化",
    nameEn: "Color Assimilation / Munker-White",
    category: "color",
    tags: ["颜色", "同化", "条纹"],
    description: "相同颜色在条纹覆盖下看起来变成了不同颜色。",
    phenomenon:
      "两条完全相同颜色的水平条纹，分别被不同颜色的竖向细条纹覆盖后，看起来颜色截然不同——被蓝色条纹覆盖的看起来偏蓝，被黄色条纹覆盖的看起来偏黄。",
    principle:
      "颜色同化效应（color assimilation）与颜色对比效应方向相反。当两种颜色的空间频率足够高（条纹足够细）时，视觉系统无法精确分辨边界，将覆盖色和底层色进行混合感知。这是一种光学和神经双重效应：光学上，细条纹导致视网膜上的光感受器同时接收两种波长的光；神经上，颜色通道的空间平均化将两种颜色「同化」。",
    history:
      "Munker-White错觉的变体，源于Hans Munker的研究和Michael White的对比错觉（1979）。同化效应在印刷和纺织中早已被注意到，但科学描述较晚。",
    relatedIds: ["checker-shadow", "simultaneous-contrast"],
    hasReveal: true,
    parameters: [
      { key: "stripeWidth", label: "条纹宽度", min: 2, max: 12, default: 5, step: 1 },
      { key: "baseHue", label: "基础色相", min: 0, max: 360, default: 0, step: 10 },
    ],
  },
  {
    id: "hermann-grid",
    name: "赫尔曼网格",
    nameEn: "Hermann Grid Illusion",
    category: "brightness",
    tags: ["幽灵点", "亮度", "侧抑制"],
    description: "白色十字交叉处闪烁着并不存在的灰色斑点。",
    phenomenon:
      "在一个黑色方块组成的网格中，白色交叉处似乎出现灰色或暗淡的斑点。但当你直接注视任何一个交叉处时，那个斑点就消失了——它只出现在余光区域。",
    principle:
      "这是侧抑制（lateral inhibition）的经典效应。交叉处的白色区域比条纹区域更大（被更多白色包围），因此受到更多侧抑制，显得更暗。而当你直接注视某个交叉处时，中央凹（fovea）有更高的空间分辨率，可以精确感知该处的亮度，斑点消失。",
    history:
      "由德国生理学家卢德维格·赫尔曼（Ludimar Hermann）于1870年首次描述。后来Ebbinghaus也独立发现了类似现象，因此有时也被称为Hermann-Ebbinghaus错觉。",
    relatedIds: ["simultaneous-contrast", "scintillating-grid"],
    hasReveal: true,
    parameters: [
      { key: "gridSize", label: "格子大小", min: 40, max: 80, default: 60, step: 10 },
      { key: "gapWidth", label: "间隙宽度", min: 8, max: 24, default: 14, step: 2 },
    ],
  },
  {
    id: "simultaneous-contrast",
    name: "同时对比",
    nameEn: "Simultaneous Contrast",
    category: "brightness",
    tags: ["亮度", "背景", "对比"],
    description: "同一个灰色方块在不同背景上看起来明暗完全不同。",
    phenomenon:
      "两个完全相同的中灰色方块，分别放在白色和黑色背景上。白色背景上的看起来偏暗，黑色背景上的看起来偏亮。",
    principle:
      "同时对比效应是视觉系统增强边界对比的副产品。侧抑制使视网膜神经节细胞对均匀背景产生适应，而在灰色方块与背景的边界处增强对比信号。在白色背景上，灰色方块被「压暗」以增强它与白色背景的对比；在黑色背景上则被「提亮」。这种机制在自然视觉中有助于物体识别，但在此被利用产生错觉。",
    history:
      "法国化学家米歇尔·欧仁·谢弗勒尔（Michel Eugène Chevreul）在19世纪系统研究了同时对比现象（1839年出版《色彩对比与调和定律》），其工作深刻影响了印象派绘画。",
    relatedIds: ["hermann-grid", "checker-shadow"],
    hasReveal: true,
    parameters: [
      { key: "squareSize", label: "方块大小", min: 40, max: 100, default: 70, step: 10 },
      { key: "grayLevel", label: "灰色明度", min: 80, max: 180, default: 128, step: 10 },
    ],
  },
  {
    id: "impossible-triangle",
    name: "不可能三角",
    nameEn: "Impossible Triangle / Penrose Triangle",
    category: "depth",
    tags: ["不可能物体", "三维", "彭罗斯"],
    description: "一个局部合理但整体不可能存在的三角形——每条边看起来都正常，合在一起却违反了三维空间法则。",
    phenomenon:
      "一个三角形的三条边看起来都由正常的长方体组成，每个转角处都是直角连接。但从整体来看，这样的三角形不可能在三维空间中存在——它是一个「不可能物体」。",
    principle:
      "不可能三角利用了视觉系统的局部-全局处理差异。视觉系统倾向于局部解读每个转角为正常的直角连接，但不会全局检验这些局部解读之间的一致性。当我们试图将这些局部三维解释整合为一个连贯的整体时，矛盾就出现了——但视觉系统更信赖局部证据，因此我们「看到」了这个不可能的形状。",
    history:
      "由瑞典艺术家奥斯卡·路特斯瓦德（Oscar Reutersvärd）于1934年首创。后由英国数学家罗杰·彭罗斯（Roger Penrose）父子于1958年独立发现并发表。荷兰画家M.C.埃舍尔在作品中广泛使用了不可能物体。",
    relatedIds: ["penrose-stairs", "rubins-vase"],
    hasReveal: true,
    parameters: [
      { key: "thickness", label: "边框厚度", min: 15, max: 40, default: 25, step: 5 },
      { key: "rotation", label: "旋转角度", min: 0, max: 360, default: 0, step: 15 },
    ],
  },
  {
    id: "penrose-stairs",
    name: "彭罗斯阶梯",
    nameEn: "Penrose Stairs",
    category: "depth",
    tags: ["不可能物体", "阶梯", "永动"],
    description: "一段永远在上升却回到起点的阶梯——每一步都向上走，却回到原位。",
    phenomenon:
      "一个四边形的阶梯结构，每一边都在向上攀升，但走完一圈后回到起点。这显然在三维空间中不可能实现，但视觉上每一段阶梯看起来都完全正常。",
    principle:
      "与不可能三角类似，彭罗斯阶梯利用局部-全局处理的不一致性。视觉系统对每一段阶梯的「向上」方向进行局部解读，但忽略了这些局部方向在全局上的矛盾。每个转角处的深度信息被独立处理，看起来合理，但它们不可能同时为真。",
    history:
      "由莱昂内尔·彭罗斯（Lionel Penrose）和罗杰·彭罗斯（Roger Penrose）父子于1958年发表。M.C.埃舍尔在《升与降》（Ascending and Descending, 1960）和《瀑布》（Waterfall, 1961）中经典地呈现了这类不可能结构。",
    relatedIds: ["impossible-triangle", "rubins-vase"],
    hasReveal: true,
    parameters: [
      { key: "steps", label: "每边阶数", min: 3, max: 7, default: 4, step: 1 },
      { key: "size", label: "整体大小", min: 120, max: 220, default: 170, step: 10 },
    ],
  },
  {
    id: "rubins-vase",
    name: "鲁宾花瓶",
    nameEn: "Rubin's Vase",
    category: "cognitive",
    tags: ["图底反转", "双稳态", "花瓶"],
    description: "你看到的是一个花瓶，还是两张相对的面孔？同一图像可以有截然不同的解读。",
    phenomenon:
      "一幅图像可以同时被解读为一个白色花瓶（正空间）或两张相对的黑色侧脸（负空间）。大多数人会先看到其中一种解读，然后切换到另一种。两种解读不会同时出现。",
    principle:
      "这是图底组织（figure-ground organization）的经典案例。视觉系统必须将视野划分为「图」（前景物体）和「底」（背景）。当图和底都可以被有意义地解读时，就产生了双稳态感知。大脑在两种解读间切换——这种切换不是随意的，受注意力、预期和先前经验影响。共享边界的区域只能被归属于图或底，不能同时属于两者。",
    history:
      "由丹麦心理学家埃德加·鲁宾（Edgar Rubin）于1915年在其著作《视觉认知的图形》中系统研究。鲁宾的花瓶图成为格式塔心理学的标志性案例之一。",
    relatedIds: ["duck-rabbit", "spinning-dancer"],
    hasReveal: false,
    parameters: [
      { key: "size", label: "图形大小", min: 150, max: 300, default: 220, step: 10 },
    ],
  },
  {
    id: "duck-rabbit",
    name: "鸭兔图",
    nameEn: "Duck-Rabbit Illusion",
    category: "cognitive",
    tags: ["双稳态", "动物", "认知"],
    description: "同一个轮廓——它是鸭子还是兔子？取决于你的解读方式。",
    phenomenon:
      "一个简单的轮廓图可以被解读为一只朝左看的鸭子（「喙」在左侧）或一只朝右看的兔子（「耳朵」在右侧）。两种解读互斥但都完全合理。",
    principle:
      "与鲁宾花瓶类似，鸭兔图展示了感知的「自上而下」特性——大脑不仅被动接收视觉信息，还主动构建解读。已有的概念框架（对鸭子或兔子的知识）影响你看到什么。这种「感知渗透」说明认知可以影响感知本身。有趣的是，儿童在不同节日季节（复活节vs平时）看到兔子的概率不同。",
    history:
      "这张图最早可追溯至1892年德国幽默杂志《Fliegende Blätter》。后来被哲学家路德维希·维特根斯坦（Ludwig Wittgenstein）在《哲学研究》中引用，成为讨论「看到」与「看作」区别的经典案例。心理学家约瑟夫·贾斯特罗（Joseph Jastrow）也对此进行了研究。",
    relatedIds: ["rubins-vase", "spinning-dancer"],
    hasReveal: false,
    parameters: [
      { key: "size", label: "图形大小", min: 150, max: 300, default: 220, step: 10 },
    ],
  },
];

export function getIllusionById(id: string): Illusion | undefined {
  return illusions.find((i) => i.id === id);
}

export function getIllusionsByCategory(category: string): Illusion[] {
  return illusions.filter((i) => i.category === category);
}

export function searchIllusions(query: string): Illusion[] {
  const q = query.toLowerCase();
  return illusions.filter(
    (i) =>
      i.name.toLowerCase().includes(q) ||
      i.nameEn.toLowerCase().includes(q) ||
      i.tags.some((t) => t.toLowerCase().includes(q)) ||
      i.description.toLowerCase().includes(q)
  );
}
