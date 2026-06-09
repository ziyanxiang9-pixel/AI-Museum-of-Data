# AI Museum of Data —— 全栈数字博物馆项目终期成果汇报

---

## 一、新版网站云逛展逐字稿（讲演口吻 · 场景化导览）

老师好，我是本次项目的全栈开发者。今天我汇报的作品是 **AI Museum of Data**——一座以人工智能与数据科学为策展主题、以暗黑赛博美学为视觉基底的交互式 3D 数字博物馆。

您现在看到的首页，是一个沉浸式的着陆场景。屏幕中央悬浮着本站的标题——"AI Museum of Data"，以超大号衬线字体（Instrument Serif）层层堆叠，主标题采用 `94%` 不透明度的纯白、副行略降至 `82%`，形成微妙的光学层级差。标题下方横贯一条 `15%` 透明度的渐变分割线，再往下是一句宣言式的斜体文案——"Data is not merely observed. It is experienced." 整个 Hero 区域被 `useSubtleParallax` 钩子驱动：您的鼠标在屏幕上每移动一个像素，底层的大气光球、中层的全息网格和前景的浮动粒子便会以不同的视差系数（`background: 0.42`、`grid: 0.16`、`particles: 0.58`、`contentDeep: -0.32`）分别偏移，营造出一种深邃的空间纵深感。背景中央是两个巨大模糊光球——左上方一个蓝调 `70%` 透明度的径向渐变球，右下方一个紫调的对应球——通过 `ambient-drift` 关键帧动画以 48 秒周期缓慢漂移，配合 SVG 分形噪声实现的胶片颗粒叠加层（`grain-overlay`），整个画面像是一张被数据流浸透的老式赛博胶卷。右下角固定悬浮着一个由自定义 GLSL 着色器渲染的 3D 能量球——这是我们全站常驻的 AI 导览员「数据先知（Oracle of Data）」的入口按钮。它的 ShaderMaterial 内嵌了一个四层 FBM（分形布朗运动）噪声函数和等离子波纹算法，产生不断流动的青色-紫色网格纹理，外圈叠加了双层 CSS 脉冲光环动画，鼠标悬停时缩放 `1.1x` 并弹出毛玻璃 tooltip。

点击 "Enter the Museum" 按钮后，页面以 `CINEMATIC_EASE`（贝塞尔曲线 `[0.22, 1, 0.36, 1]`）的缓动曲线向下滚动，进入 **Collection（藏品大厅）** 区域。这里采用了一套 12 列 CSS Grid 的非对称布局——四张展览卡片以策展人精心计算的空间偏移定位：第一张卡片「Hidden Connections」占据左侧 6 列，带有冷蓝色调的径向渐变光晕；第二张「Random Worlds」偏移到右侧 5 列、纵向下沉 10px；第三张「Patterns in Chaos」回到左侧、带紫色氛围；第四张「AI Curator」位于右下角。每张卡片都是一个微型的交互装置——当你把鼠标移上去时，`useCardTilt` 钩子会实时捕获鼠标在卡片内部的相对位置，通过 Framer Motion 的 `useSpring`（刚度 320、阻尼 28）将坐标平滑映射为 3D 旋转角度（最大 ±5° 的 `rotateX`/`rotateY`）和一个 `-8px` 的纵向抬升，同时触发七层不同的视觉反馈：霓虹边框从 `0.22` 透明度跃升至 `0.42`、边缘发光层显现、shimmer 扫描光带以 4 秒周期从左到右掠过、卡片上的 Canvas 全息图案（根据展览类型动态切换——network 型绘制节点连线图、swirl 型绘制旋转粒子场、nodes 型绘制虚线方块矩阵、aura 型绘制径向渐变粒子流）在悬停时加速至 1.55 倍强度。鼠标离开时，所有属性通过 Framer Motion 的物理弹簧平滑回落，整个过程没有一帧的抖动。

现在让我们逐个走进四大展厅。首先进入 **Gallery 01: Hidden Connections（隐藏关联）**。这个展厅的核心可视化组件是一个基于 `react-force-graph-3d` 的 3D 力导向图，节点是真实的 AI 与数据科学发展史上的关键概念——从 1654 年的「概率论」和 1844 年的「线性代数」（归属「数学根基」组），到 1986 年的「反向传播」和 2017 年的「注意力机制」（归属「核心算法」组），再到「AlexNet」「GAN 诞生」「Transformer」「GPT 系列」（里程碑组）和「计算机视觉」「蛋白质折叠」等应用组——共 24 个节点、24 条有向连线。每个节点在 3D 空间中渲染为一个双层球体：外层是一个 `SphereGeometry(8, 32, 32)` 的半透明光晕球，内层是一个 `SphereGeometry(4, 32, 32)` 的实体核心，材质使用 `MeshStandardMaterial` 配合 `emissive` 自发光属性。页面顶部右侧有四个图例按钮——数学根基（蓝色）、核心算法（绿色）、里程碑（琥珀色）、应用领域（粉色）——点击后会触发镜头动画，3D 相机从当前位置平滑飞向目标节点组的质心。最令人兴奋的交互是：这个展厅的 3D 场景中悬浮着一颗「幽灵水晶碎片」——一个由 IcosahedronGeometry 构成的、带有点光源和 25 颗轨道粒子的半透明晶体。鼠标划过时，不可见的碰撞球（`SphereGeometry(18, 16, 16)`）通过 Three.js 的 Raycaster 进行射线检测，水晶会放大 1.25 倍、自发光强度从 1.8 跃升至 3.5、周围环绕粒子加速旋转；点击后触发「捕获」动画序列——核心晶体在 0.625 秒内以 `easeOutBack` 曲线缩小至消失，同时 80 颗爆炸粒子以 `easeOutExpo` 曲线从晶体中心向外飞散，完成捕获后该水晶从场景中永久移除，并将捕获状态持久化到 `localStorage`。这就是我们全站贯通的「幽灵碎片收集」游戏机制——四个展厅各藏一颗碎片，集齐四颗后将在 AI Curator 展厅的 3D 场景中央召唤出一座由 2500 颗金色粒子构成的螺旋图腾（Golden Totem）。

接下来进入 **Gallery 02: Random Worlds（随机世界）**。这是一个 3D 粒子场，由 2000 颗彩色粒子在三维空间中随机游走。每颗粒子都有自己的独立速度向量，在 `radius` 半径的边界内以 `chaos` 系数驱动的布朗运动方式弹跳。页面左侧悬浮着一个实时控制面板，包含三个可调节参数——粒子密度（500 / 2000 / 5000 三档循环）、扩散半径（100 / 400 / 800 px）、混沌系数（0.1 / 0.5 / 1.0）——每个参数都配有自定义样式的 range slider 和点击循环按钮。当你在下方的卡片中点击「粒子密度」「扩散半径」或「混沌系数」时，3D 场景和卡片状态实时联动：被激活的卡片边框亮起、出现 "Active" 标记，场景中的粒子数量和运动模式同步发生变化。粒子材质采用了 `vertexColors` 属性，每颗粒子从六色调色板（蓝、绿、黄、粉、橙、紫）中随机取色，通过 `pointsMaterial` 渲染，尺寸为 3px 且启用 `sizeAttenuation`（距离衰减），叠加 `AdditiveBlending` 混合模式。

**Gallery 03: Patterns in Chaos（混沌中的模式）** 是图形学意义上最复杂的展厅。场景中渲染了 5000 颗粒子，它们可以在三种数学形态之间进行四阶段过渡变换。三种形态分别是：洛伦兹吸引子——通过数值积分经典的 Lorenz 系统微分方程（`σ=10, ρ=28, β=8/3, dt=0.005`）生成三维蝴蝶形轨迹；分形之花——基于黄金角度（`π·(3-√5)`）的三维斐波那契螺旋，乘以玫瑰曲线调制因子 `1+0.35·cos(5·θ)` 形成五瓣花形；涌现群集——8 个球面均匀分布的簇中心（使用斐波那契球面点算法），每个簇内的粒子服从高斯随机分布。过渡动画分为四个精心编排的阶段：Build-up 蓄力阶段（0→0.55s），粒子在原地以 `easeInOutSine` 曲线逐渐增加的振幅颤抖，每个粒子的抖动频率和相位各不相同（通过确定性哈希函数 `sin(seed)*43758.5453` 生成），制造「即将发生什么」的紧张感；Explosion 爆炸阶段（0→0.30s），粒子以 `easeOutExpo` 曲线向外飞散，爆炸方向根据目标形状的语义有三种不同的算法——洛伦兹爆炸按粒子当前方位角分为左右两翼沿翼形弧线展开、分形爆炸沿黄金角度递归分叉方向散射、涌现爆炸先随机散射再受簇中心引力微调；Morph 聚合阶段（0→1.2s），粒子以 `easeOutBack` 曲线（带有 overshoot 回弹效果）从爆炸位置收拢到目标形状的精确坐标；最后进入 Idle 静止呼吸阶段，粒子以微小正弦漂移维持活力。底部的三张卡片——蝴蝶吸引子（绿）、分形之花（紫）、涌现群集（蓝）——点击即触发形状切换。整个动画管线在 `useFrame` 单帧循环中以 `requestAnimationFrame` 驱动，每帧遍历 5000 个粒子的 Float32Array 缓冲区并调用 `needsUpdate = true` 通知 GPU 重新上传顶点数据。

**Gallery 04: AI Curator（AI 策展人）** 展厅将推荐系统的工作原理可视化为一个可交互的 3D 神经网络拓扑。7 个节点——协同过滤、内容理解、探索 vs 利用、趋势预测、影响力评估、定制路线、数据洞察——以手工设定的 3D 坐标分布在空间中，每个节点都是一个带自发光效果的 Icosahedron，分组配色为青色（协同过滤）、紫色（内容理解）、绿色（探索）、琥珀色（洞察）。节点之间的连线根据当前激活的过滤器动态显示或隐藏，使用 `LineSegments` 配合 `vertexColors` 实现颜色渐变。点击节点时会触发两件事：一是从节点位置发射一个扩散的脉冲环（PulseRipple），环从半径为 2 开始以 `3x/s` 的速度向外扩展同时透明度线性衰减；二是底部弹出一个毛玻璃详情卡片，以 Framer Motion 的 `AnimatePresence` 实现进入/退出动画，卡片内展示该策展算法的详细原理说明和关联节点导航。

最后需要提到全站的两个常驻系统。第一个是右下角的「数据先知」AI 聊天对话框——点击 3D 能量球后，一个全屏聊天面板从右滑入，用户可以向 DeepSeek API 发送消息并获得流式 SSE 回复。系统提示词将其设定为「2026 年赛博数字空间中永生的 AI 数据博物馆虚拟馆长」，回答控制在 100 字以内，精确如激光。第二个是贯穿全局的「幽灵碎片收集」游戏进度 HUD——左上角实时显示 4 个展厅的碎片收集状态（已收集的显示对应颜色的 emoji，未收集的显示灰色问号），集齐后弹出金色提示，右下角的水晶计数器同步更新。

---

## 二、新版底层技术架构与图形学拆解

### 技术栈复盘

本项目基于 **Next.js 16.2.7**（App Router 架构）构建，采用 **React 19.2.4** 的 Server Components 与 Client Components 混合渲染策略。类型系统使用 **TypeScript 5**，样式层采用 **Tailwind CSS v4** 配合 CSS 自定义属性（`@theme inline`）定义了一套统一的暗黑博物馆设计令牌——`--museum-bg: #08080c` 作为底色、`--museum-fg: #f5f5f7` 作为前景、以及四级字体透明度梯度（subtitle 76%、manifesto 42%、caption 34%、subtle 28%），确保全站 48 个 TSX 文件的色彩一致性。

动效层使用 **Framer Motion 12.40.0**。所有页面过渡、卡片入场、视差偏移、弹簧物理均基于 Framer Motion 的 `MotionValue` + `useSpring` 管道实现，避免了手动 `requestAnimationFrame` 的样板代码，同时保持了 60fps 的性能表现。两套物理弹簧参数经过精细调校——`CURSOR_SPRING`（刚度 58、阻尼 24、质量 0.85）用于鼠标视差跟随，`HOVER_SPRING`（刚度 320、阻尼 28、质量 0.6）用于卡片悬停倾斜——前者追求流畅的滞后感，后者追求即时的触觉反馈。

3D 渲染层采用 **React Three Fiber 9.6.1**（React 对 Three.js 的声明式封装）配合 **Three.js 0.184.0**。辅助库包括 `@react-three/drei` 的 OrbitControls 等组件，以及 `@react-three/postprocessing` 的后处理特效管线。图谱可视化使用 `react-force-graph-3d 1.29.1`，它内部封装了 Three.js 的 3D 力导向图渲染和 d3-force 的物理模拟引擎。

字体方案使用了 Next.js 的 `next/font` 自动子集化加载——`Geist`（Sans-serif，300/400/500 字重）用于正文和 UI，`Instrument Serif`（400 字重）用于标题和策展语，通过 CSS 变量 `--font-geist-sans` 和 `--font-instrument-serif` 注入 Tailwind 主题。

### 图形学原理深度拆解

本项目的 3D 渲染管线以 **React Three Fiber 的声明式场景图** 为核心范式。每个展厅页面通过动态导入（`next/dynamic` + `ssr: false`）懒加载可视化组件，避免服务端渲染时的 WebGL 上下文缺失问题。

**Patterns in Chaos 的粒子系统**是本项目图形学复杂度的顶峰。5000 个粒子的位置数据以 `Float32Array(count * 3)` 的形式存储在 `THREE.BufferGeometry` 的 `position` 属性中，通过 `THREE.Points` + `THREE.PointsMaterial` 渲染为点精灵（Point Sprite）。材质启用 `AdditiveBlending`（加法混合，`gl.blendFunc(gl.SRC_ALPHA, gl.ONE)`），这意味着重叠粒子的颜色会叠加变亮，产生发光的视觉效果；`depthWrite: false` 确保粒子不会写入深度缓冲，避免半透明排序问题。在每帧的 `useFrame` 回调中，组件直接操作 `Float32Array` 的原始内存（`posArr[ix] = ...`），绕过 React 的虚拟 DOM diff，在 `rAF` 的 16.6ms 窗口内完成 5000 次 lerp 插值计算。

三种形状的生成算法各有数学渊源：**洛伦兹吸引子**使用经典的龙格-库塔前身——欧拉方法数值积分三维常微分方程组，步长 `dt = 0.005`，5000 次迭代后轨迹遍历了蝴蝶吸引子的两支叶瓣；**分形之花**以黄金角度（φ ≈ 137.508°）的斐波那契螺旋为骨架，半径按 `t^0.55` 增长保证内部紧密外部稀疏的自然分布，叠加五瓣玫瑰曲线 `1 + 0.35·cos(5θ)` 形成花瓣调制；**涌现群集**以 8 个斐波那契球面分布点为中心，每个簇内的粒子服从 Box-Muller 变换生成的高斯分布，模拟了自然界鸟群或鱼群中个体围绕中心聚集的统计学特征。爆炸阶段的位置计算同样基于形状语义——洛伦兹爆炸按方位角余弦符号判定左/右翼，分形爆炸沿黄金角度做递归分叉偏移，涌现爆炸在随机散射方向中混入 25% 的簇中心引力。

**AICuratorBall（数据先知能量球）**的 ShaderMaterial 是本项目中唯一的自定义着色器。顶点着色器 `VERTEX_SHADER` 将模型空间位置、世界空间位置、法线和 UV 坐标作为 varying 变量传递给片元着色器。片元着色器 `FRAGMENT_SHADER` 实现了三个数学渲染层：第一层是**等离子波纹**——对 `vPosition` 的三个分量分别使用不同频率的正弦/余弦乘积求和多层叠加，形成流动的彩色条纹；第二层是**经 FBM 噪声扭曲的全息网格**——先对 `vPosition * 3.5` 做四层 3D 值噪声（hash3D → 三线性插值）累积八度，将结果作为 UV 坐标的偏置量，再计算 `fract(gridU + warpU)` 和 `fract(gridV + warpV)` 的锯齿波取绝对值形成网格线，网格节点处（`lineU * lineV`）额外增加发光；第三层是**5 组漂移光点**——以不同的相位和速度在网格上移动的高斯光斑（`exp(-dist * 4.5)`）。最终颜色混合公式为 `baseColor * (0.25 + grid*0.55 + dots*0.5) + cyan * fresnel^1 * 0.5 + white * fresnel^2 * 0.25`，其中菲涅尔项 `fresnel = pow(1 - abs(dot(viewDir, normal)), 2.8) * 0.85 + 0.15` 确保球体边缘发出明亮的青色光晕——这是计算机图形学中经典的「边缘光」技巧。

**GhostShard（幽灵水晶碎片）**的 3D 实现同样值得剖析。核心几何体使用 `IcosahedronGeometry(1.2, 0)`（二十面体，细分等级 0 = 20 个三角面），材质为 `MeshStandardMaterial` 配合高 `emissiveIntensity`（1.8）和低 `roughness`（0.12）以实现自发光晶体效果。外层的线框外壳使用 `IcosahedronGeometry(1.2, 1)`（细分等级 1 = 80 个三角面）配合 `MeshBasicMaterial` 的 `wireframe: true`，提供了几何骨架的视觉效果。25 颗轨道粒子围绕晶体在球面上旋转，其运动方程为 `θ(t) = t · speedᵢ · 1.5 · hoverMultiplier + phaseᵢ`、`φ = phaseᵢ · 2`、`r = 2.5 + sin(t · speedᵢ + phaseᵢ) · 1.2`，形成非均匀的极轨运动。不可见碰撞球使用 `SphereGeometry` 配合透明度为 0 的 `MeshBasicMaterial`，作为 Three.js Raycaster 的射线检测目标，其 `depthTest: true` 确保被场景中其他物体遮挡时不会误触。

**Canvas 2D 粒子系统**（InteractiveParticlesCanvas、FloatingParticlesCanvas、CardHologramCanvas）使用了统一的架构模式：`useEffect` 中创建 `ResizeObserver` 监听 Canvas 尺寸变化并同步 `devicePixelRatio`（上限为 2 以减少 Retina 屏幕的填充率压力），在 `requestAnimationFrame` 循环中直接操作 Canvas 2D Context 绘制径向渐变圆。InteractiveParticlesCanvas 额外读取 `MuseumAtmosphereContext` 中的指针位置——粒子在鼠标经过时受磁力吸引（`pull = (1 - dist/radius) * strength * 0.038 * depthFactor`）、在鼠标移动时受惯性拖拽（`vx += deltaX * 0.00035 * depthFactor`），同时叠加基于粒子 z 深度的视差偏移，实现了三层深度感知的交互体验。

---

## 三、本地真实攻坚难点与踩坑解决方案

### 难点一：5000 粒子四阶段状态机 + Float32Array 热路径性能优化

**问题本质**：PatternsInChaos 组件的形态过渡是一个四阶段有限状态机（idle → building → exploding → morphing → idle），每帧需要对 5000 个粒子的三维坐标执行不同的数学变换——在 buildup 阶段的 `sin/cos` 组合、explosion 阶段的 5000 次 `lerp`、morphing 阶段的 5000 次 `easeOutBack` 插值。如果将这些逻辑分散在 React 状态更新中（例如每次 `setState` 触发 5000 个粒子的重新计算），React 的调度器（Scheduler）会将每次更新拆成多个时间片，导致当帧的 BufferGeometry 更新延迟到下一帧甚至更久，表现为粒子动画的「撕裂」或「卡顿」。

**解决方案**：我们将所有 5000 个粒子的位置数据（`Float32Array(15000)`）、过渡起点（`fromPositions`）、爆炸目标（`explodedPositions`）和每粒子独立相位（`buildupPhases`）全部存储在 `useRef` 中，完全绕过 React 的状态管理管道。在 `useFrame` 回调中，直接通过索引操作 `Float32Array` 的底层内存缓冲区——`s.positions[ix] = lerp(s.fromPositions[ix], targetPositions[ix], eased)`——这是一条纯粹的命令式热路径，不触发任何 React 调度。阶段切换通过比较 `s.elapsed` 与各阶段时长常量（`BUILDUP_DURATION = 0.55`、`EXPLODE_DURATION = 0.30`、`MORPH_DURATION = 1.2`）来自动推进，无需外部 `setTimeout` 或 `useEffect` 触发。爆炸位置的生成也引入了 `Map<string, Float32Array>` 缓存——对于同一种形状组合（如 lorenz→fractal），5000 个粒子的爆炸偏移只需要在首次触发时通过确定性哈希函数计算一次，后续切换直接复用缓存数组。

**关键洞察**：在 3D Web 场景中，任何导致单帧执行时间超过 16.6ms 的操作都是致命的。我们的做法是将「动画状态机逻辑」从 React 的声明式范式中剥离，交给 Three.js 的 `useFrame` 命令式热循环——这是一种务实的架构妥协：React 管理「组件应该渲染什么形状」，而 Three.js 的热循环管理「每一帧的 5000 个浮点数应该如何移动」。两者通过 `useRef` + `useEffect`（仅在 `activeShape` 变化时触发阶段初始化）进行最小化的通信。

### 难点二：GhostShard 的跨库 3D 事件穿透与独立动画循环同步

**问题本质**：GhostShard 是一个需要嵌入到 `react-force-graph-3d`（NetworkGraph）和标准 R3F Canvas（PatternsInChaos、RandomWorlds、AICurator）两套不同 3D 渲染器中的交互组件。在 NetworkGraph 中，ForceGraph3D 封装了自己的场景图、相机和渲染器（通过 `fg.scene()`、`fg.camera()`、`fg.renderer()` 访问），GhostShard 不能作为 R3F 的 JSX 子节点声明——它必须通过命令式 API `scene.add(group)` 直接操作 Three.js 的底层对象。这带来了三个连锁问题：（1）Raycaster 射线检测需要引用 ForceGraph3D 的内部相机，但该相机只在 ForceGraph3D 初始化完成后才可用；（2）动画循环需要使用独立的 `requestAnimationFrame`（而非 R3F 的 `useFrame`），但组件的 React 生命周期（useEffect cleanup）需要在组件卸载时正确取消该循环；（3）SSR 环境下 `localStorage` 不可用，需要在客户端 hydration 后才能读取捕获状态，否则会出现 hydration mismatch。

**解决方案**：在 NetworkGraph 的 `useEffect` 中，我们通过 `setTimeout(initGhost, 1200)` 延迟 1.2 秒确保 ForceGraph3D 的场景完全初始化（`cooldownTicks = 80` 的力模拟通常需要 1-2 秒稳定），然后通过 `fg.scene()` 获取底层 Three.js Scene 对象，命令式地将 GhostShard 的 Group（包含 icosahedron 核心、线框外壳、点光源、轨道粒子、爆炸粒子、不可见碰撞球共 6 个子对象）添加到场景中。Raycaster 在 `initGhost` 函数内部创建，直接引用 `fg.camera()` 和 `fg.renderer().domElement`，通过在 Canvas DOM 元素上添加原生事件监听器（`canvas.addEventListener("mousemove", onMouseMove)`、`canvas.addEventListener("click", onClick)`）来实现悬停检测和点击捕获，完全绕过了 React 的合成事件系统。独立的 `requestAnimationFrame` 循环在 `captured` 状态下自动终止并清理事件监听器和光标样式。对于 SSR 安全问题，`GhostShardProvider` 使用两阶段初始化——首次渲染时 `capturedShards` 为空数组、`hydrated` 为 false，客户端 `useEffect` 挂载后从 `localStorage` 恢复状态并设置 `hydrated = true`，第二个 `useEffect` 仅在 `hydrated` 为 true 时向 `localStorage` 写入——这确保了服务端和客户端首次渲染的一致性，避免了 Next.js 的 hydration 警告。

**关键洞察**：当一个 3D 组件需要跨越 R3F 声明式场景和第三方 Three.js 渲染器的边界时，最可靠的方式是放弃 JSX 的便利性，直接使用 Three.js 的命令式 API 进行手动场景管理。但同时，React 的生命周期（`useEffect` cleanup）仍然是管理这些命令式资源（RAF、DOM 事件、Three.js 对象 dispose）的最佳工具——两者的结合点在于「在 useEffect 中创建命令式对象，在 cleanup 函数中销毁它们」，这是一条已被 React 社区广泛验证的混合范式实践。

---

## 补充：关键性能指标

| 指标 | 数值 |
|---|---|
| 总 TypeScript/TSX 文件数 | 48 |
| 3D 粒子总数（跨全部展厅） | ~8000 |
| Canvas 2D 粒子总数（全站背景） | ~110 |
| 最大单帧 Float32Array 操作量 | 15000 次读写 |
| 自定义 GLSL 着色器 | 1 套（Vertex + Fragment，含 FBM 噪声和等离子算法） |
| Force Graph 节点/边 | 24 节点 / 24 边 |
| 幽灵碎片数量 | 4 颗（每展厅 1 颗） |
| API 端点 | 1 个（POST /api/chat，SSE 流式转发至 DeepSeek） |
| CSS 自定义动画关键帧 | 5 组（ambient-drift、ambient-pulse、grain-shift、card-shimmer、grid-breathe） |
| Framer Motion 缓动曲线 | 3 组（CINEMATIC_EASE、CURSOR_SPRING、HOVER_SPRING） |

---

*本报告基于 2026 年 6 月 8 日本地最新代码快照撰写，所有技术细节均来自实际源文件的逐行扫描与分析。*
