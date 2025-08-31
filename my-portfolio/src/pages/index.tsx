import { useState, useRef, useEffect } from "react";

const items = [
  { key: "vision", label: "Vision", href: "/vision", icon: (
    <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <path d="M12 5c-7 0-11 7-11 7s4 7 11 7 11-7 11-7-4-7-11-7z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="12" cy="12" r="3" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )},
  { key: "portfolio", label: "Portfolio", href: "/projects", icon: (
    <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <rect x="3" y="7" width="18" height="13" rx="2" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M16 3v4M8 3v4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )},
  { key: "portfolio", label: "Portfolio", href: "/projects", icon: (
    <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <rect x="3" y="7" width="18" height="13" rx="2" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M16 3v4M8 3v4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )},
  { key: "people", label: "People", href: "/people", icon: (
    <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <path d="M17 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="12" cy="7" r="4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )},
  { key: "about", label: "About Us", href: "/about", icon: (
    <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <rect x="3" y="3" width="18" height="14" rx="2" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M7 21h10" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )},
  { key: "careers", label: "Careers", href: "/careers", icon: (
    <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <rect x="2" y="7" width="20" height="14" rx="2" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M16 3v4H8V3" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )},
];

export default function Home() {
  // null 表示无高亮（默认不选中）
  const [active, setActive] = useState<number | null>(null);

  // 音频引用：优先使用静态文件，其次回退到 WebAudio 合成
  const selectAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    // 如果你已放置音效文件到 public/sounds/select.mp3，可取消下面注释以预加载
    // selectAudioRef.current = new Audio('/sounds/select.mp3');
    // selectAudioRef.current.preload = 'auto';
  }, []);

  // 计算扇形的 clip-path（三角形近似扇形，覆盖命中区域）
  const sliceDeg = 360 / items.length;
  const getSectorClip = (index: number) => {
    // 扇形中线角度（度），与页面中图标角度一致
    const angle = index * sliceDeg;
    // 扇形两边角度（度），相对于 CSS 圆心方向，且减 90 度以使 0deg 指向顶部
    const start = (angle - sliceDeg / 2) - 90;
    const end = (angle + sliceDeg / 2) - 90;
    const toXY = (deg: number) => {
      const rad = deg * Math.PI / 180;
      const x = 50 + Math.cos(rad) * 50; // 百分比
      const y = 50 + Math.sin(rad) * 50;
      return `${x}% ${y}%`;
    };
    // 使用中心点 + 两个圆周点的三角形作为命中区域（对于 6 个分区三角形覆盖良好）
    return `polygon(50% 50%, ${toXY(start)}, ${toXY(end)})`;
  };

  const playSelect = () => {
    // 优先播放音频文件（如已提供）
    const audio = selectAudioRef.current;
    if (audio) {
      try {
        audio.currentTime = 0;
        const p = audio.play();
        if (p && typeof p.then === 'function') p.catch(() => { /* 忽略自动播放拒绝 */ });
      } catch (e) { /* 忽略 */ }
      return;
    }

    // 回退：用 WebAudio 合成一个短促音（兼容性：需要用户交互解锁 AudioContext）
    try {
      const Ctor = (window as any).AudioContext || (window as any).webkitAudioContext;
      if (!Ctor) return;
      const ctx = audioCtxRef.current || new Ctor();
      audioCtxRef.current = ctx;
      // 有些浏览器需要在用户交互后 resume
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => { /* ignore */ });
      }
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = 880; // 频率，可调
      g.gain.value = 0.06; // 音量，可调
      o.connect(g);
      g.connect(ctx.destination);
      o.start();
      // 快速衰减，持续约 160-220ms
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.18);
      o.stop(ctx.currentTime + 0.2);
    } catch (e) {
      // 忽略播放异常
    }
  };

  // 每项角度（度）
  // const sliceDeg = 360 / items.length;

  // 黑色扇形分区的 background（降低不透明度，让背景透出）
  const sectorBg = `repeating-conic-gradient(rgba(0,0,0,0.28) 0deg ${sliceDeg - 1}deg, rgba(0,0,0,0) ${sliceDeg - 1}deg ${sliceDeg}deg)`;

  return (
    <div className="min-h-screen text-white checker-bg">
      <header className="w-full bg-transparent sticky top-0 z-50">
        <nav className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <a href="/" className="text-xl font-bold">XXX</a>

          <div className="hidden md:flex gap-6">
            <a href="/" className="text-gray-300 hover:text-white">首页</a>
            <a href="/projects" className="text-gray-300 hover:text-white">作品</a>
            <a href="/about" className="text-gray-300 hover:text-white">关于</a>
            <a href="/contact" className="text-gray-300 hover:text-white">联系</a>
          </div>

          <a href="/projects" className="md:hidden px-3 py-1 rounded bg-blue-600 text-white">作品</a>
        </nav>
      </header>

      <main className="flex min-h-[80vh] flex-col items-center justify-center p-8">
        <h1 className="text-4xl font-bold mb-6">你好，我是 XXX</h1>
        <p className="mb-8 text-lg text-gray-400">一名前端 / 全栈开发者，喜欢设计和写代码。</p>

        <section
          className="relative"
          onMouseLeave={() => setActive(null)}
          onBlur={() => setActive(null)}
        >
          {/* 圆盘容器（浅色玻璃效果） */}
          <div
            className="relative w-[560px] h-[560px] rounded-full border shadow-[0_20px_50px_rgba(0,0,0,0.45)] overflow-hidden"
            style={{
              display: "grid",
              placeItems: "center",
              // 浅色玻璃：较亮的半透明白色 + 较强的模糊，能透出棋盘背景但主体偏亮
              background: "linear-gradient(180deg, rgba(255,255,255,0.10), rgba(255,255,255,0.04))",
              border: "1px solid rgba(255,255,255,0.10)",
              backdropFilter: "blur(14px) saturate(120%)",
            }}
            aria-hidden="true"
          >
            {/* 扇形分区底色（保留暗色分割，但透明更低以配合浅盘） */}
            <div
              className="absolute inset-0 rounded-full z-10 pointer-events-none"
              style={{
                background: `repeating-conic-gradient(rgba(0,0,0,0.18) 0deg ${sliceDeg - 1}deg, rgba(0,0,0,0) ${sliceDeg - 1}deg ${sliceDeg}deg)`,
                transform: "rotate(-90deg)", // 0deg 对准顶部
                opacity: 0.9
              }}
            />

            {/* 浅色中心高光 + 轻微阴影，增强玻璃质感 */}
            <div
              className="absolute inset-0 rounded-full z-20 pointer-events-none"
              style={{
                background: "radial-gradient(circle at 35% 25%, rgba(255,255,255,0.18), rgba(255,255,255,0.06) 20%, rgba(0,0,0,0.04) 70%)",
                mixBlendMode: "screen",
                opacity: 0.95
              }}
            />

            {/* 高亮扇形（白色，不旋转盘面） */}
            <div
              className="pointer-events-none absolute inset-0 rounded-full transition-opacity duration-300 z-30"
              style={{
                background: active != null
                  ? `conic-gradient(rgba(255,255,255,0.96) 0deg ${sliceDeg}deg, rgba(255,255,255,0) ${sliceDeg}deg 360deg)`
                  : "transparent",
                transform: active != null ? `rotate(${active * sliceDeg - sliceDeg / 2}deg)` : "none",
                opacity: active != null ? 0.95 : 0,
                mixBlendMode: "normal"
              }}
            />

            {/* 中央控制 */}
            <div className="z-40 flex items-center justify-center flex-col pointer-events-auto">
              <div className="w-28 h-28 rounded-full bg-white/90 shadow-lg flex items-center justify-center border-2 border-black/10">
                <div className="w-12 h-12 rounded-full bg-black text-white grid place-items-center">
                  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M12 3v18M3 12h18" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </div>
              <div className="mt-3 text-sm text-white/90">导航</div>
            </div>

            {/* 环上项（6 个）——移除圆形背景，仅展示图标与文字 */}
            {/* 新增：为每个扇形增加隐形命中区域（clip-path 三角形），只要鼠标在该扇形内就算选中 */}
            <div className="absolute inset-0 z-30 pointer-events-auto">
              {items.map((it, i) => {
                return (
                  <button
                    key={`sector-${it.key}-${i}`}
                    aria-label={it.label}
                    tabIndex={0}
                    onMouseEnter={() => { setActive(i); playSelect(); }}
                    onFocus={() => { setActive(i); playSelect(); }}
                    onMouseLeave={() => setActive(null)}
                    onBlur={() => setActive(null)}
                    onClick={() => { setActive(i); playSelect(); }}
                    className="absolute inset-0 bg-transparent p-0 m-0 border-0"
                    style={{
                      WebkitClipPath: getSectorClip(i),
                      clipPath: getSectorClip(i),
                    }}
                  />
                );
              })}
            </div>

            <div className="absolute inset-0 z-50 pointer-events-none">
              {items.map((it, i) => {
                const angle = i * sliceDeg;
                return (
                  <a
                    key={it.key}
                    href={it.href}
                    onMouseEnter={() => { setActive(i); playSelect(); }}
                    onFocus={() => { setActive(i); playSelect(); }}
                    onMouseLeave={() => setActive(null)}
                    onBlur={() => setActive(null)}
                    onClick={() => { setActive(i); playSelect(); }}
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-auto"
                    style={{
                      transform: `rotate(${angle}deg) translate(0, -210px) rotate(${-angle}deg)`,
                      transition: "transform 300ms cubic-bezier(.2,.9,.3,1)"
                    }}
                    aria-label={it.label}
                  >
                    <div
                      className={`flex flex-col items-center justify-center transition-transform ${active === i ? "scale-110" : "scale-100"}`}
                      style={{ gap: 6 }}
                    >
                      {/* 图标颜色：选中时变黑（白色高亮扇形背景下可见），未选中时白色（在黑色分区上） */}
                      <div className={`${active === i ? "text-black" : "text-white"} mb-1`}>
                        {it.icon}
                      </div>
                      <div className={`text-xs ${active === i ? "text-black" : "text-white/90"}`}>{it.label}</div>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>

          {/* 小提示 */}
          <div className="mt-6 text-sm text-gray-400 text-center">悬停或聚焦项目以高亮扇形（白色），已移除功能区圆形框</div>
        </section>
      </main>

      <style jsx>{`
        .checker-bg {
          background-color: #050505;
          /* 两层线性渐变交错产生棋盘格，调整 background-size 控制格子大小 */
          background-image:
            linear-gradient(90deg, rgba(255,255,255,0.02) 50%, rgba(255,255,255,0.01) 50%),
            linear-gradient(0deg, rgba(255,255,255,0.02) 50%, rgba(255,255,255,0.01) 50%),
            radial-gradient(ellipse at center, rgba(255,255,255,0.02), transparent 40%);
          background-size: 160px 160px, 160px 160px, 640px 640px;
          background-position: 0 0, 80px 80px, center;
          background-attachment: fixed;
        }

        /* 保持已有响应式规则 */
        @media (max-width: 768px) {
          .w-[560px] { width: 320px !important; height: 320px !important; }
          .h-[560px] { height: 320px !important; }
        }
      `}</style>
    </div>
  );
}