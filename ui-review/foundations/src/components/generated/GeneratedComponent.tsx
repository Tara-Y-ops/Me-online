import { useEffect, useState } from 'react';
import { BookOpen, Check, ChevronRight, CircleAlert, CloudOff, Feather, LoaderCircle, Play, RotateCcw, Sparkles } from 'lucide-react';
import { Button, Category, Keepsake, Modal, SectionTitle, PersonalityBar, categories } from './Kit';
export const GeneratedComponent = () => {
  const [reduced, setReduced] = useState(false);
  const [name, setName] = useState('Clare');
  const [invalid, setInvalid] = useState(false);
  const [reaction, setReaction] = useState(0);
  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState('');
  const [dialog, setDialog] = useState(false);
  const [replay, setReplay] = useState(0);
  const [motion, setMotion] = useState('badge');
  const [waiting, setWaiting] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({
    0: 1,
    1: 1,
    2: 1,
    3: 1,
    4: 1
  });
  useEffect(() => {
    if (!loading) return;
    const t = setTimeout(() => {
      setLoading(false);
      setToast('示例已保存');
    }, 900);
    return () => clearTimeout(t);
  }, [loading]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 3000);
    return () => clearTimeout(t);
  }, [toast]);
  const labels = ['非常符合', '基本符合', '并不符合'];
  return <main className={`me-review ${reduced ? 'reduce-motion' : ''}`}>
    <header className="review-head"><div><div className="brand-line"><Feather size={19} /> Me Online / 基础设计</div><h1>轻一点的颜色，有记忆的细节。</h1><p>奶雾紫、分类圆点与插画收藏。先把共同语言设计好，再让它走进每一页。</p></div><span className="review-status">设计评审稿 · 01</span></header>
    <div className="review-toolbar"><span className="caption">所有按钮和选项均可试用</span><label className="toggle-control right"><input type="checkbox" checked={reduced} onChange={e => setReduced(e.target.checked)} />减少动态效果</label><Button variant="quiet" onClick={() => {
        setAnswers({
          0: 1,
          1: 1,
          2: 1,
          3: 1,
          4: 1
        });
        setName('Clare');
        setInvalid(false);
        setReaction(0);
        setWaiting(false);
        setReplay(x => x + 1);
      }}><RotateCcw size={15} />重置示例</Button></div>
    <div className="foundations-layout">
      <SectionTitle number="01" title="颜色与阅读" note="保留原有品牌，改善浅色文字的可读性" />
      <div className="foundation-grid">
        <section className="sample-panel"><h3>奶雾紫与留白</h3><div className="swatch-row">{[['奶雾紫', '#A68CC8'], ['深紫', '#7E64A6'], ['浅紫', '#EFE9F5'], ['纸白', '#FFFFFF']].map(([label, color]) => <div className="swatch" key={color}><div className="swatch-color" style={{
                background: color
              }} /><b>{label}</b><code>{color}</code></div>)}</div><p className="caption">浅色用于背景和插画；重要操作使用深紫。正文用深墨色，说明用更清楚的灰紫色。</p><div className="category-row">{categories.map((_, i) => <Category key={i} index={i} />)}</div><p className="caption">圆点和名称一起出现。五种颜色只表达分类，不表示好坏或等级。</p></section>
        <section className="sample-panel"><h3>思源宋体 · 书页的阅读层级</h3><div className="type-sample"><div><strong style={{
                fontSize: 28
              }}>生活档案</strong><small>展示标题</small></div><div><strong style={{
                fontSize: 24
              }}>这像你吗？</strong><small>24 / 600</small></div><div><strong style={{
                fontSize: 18
              }}>一条新的小路</strong><small>18 / 600</small></div><div><span>把这次经历留在这里。</span><small>16 / 400</small></div><div><span className="caption">约 10 分钟 · 开放性</span><small>13 / 400</small></div></div><p className="caption">Noto Serif SC / 思源宋体风格；正文行高 1.65–1.9。中英文均自然换行，避免细小、过淡的说明文字。</p></section>
        <section className="sample-panel"><h3>轻盈，但有边界</h3><div style={{
            background: '#F7F5F8',
            padding: 16,
            borderRadius: 14
          }}><div style={{
              background: '#fff',
              border: '1px solid #DED7E5',
              borderRadius: 16,
              padding: 16,
              boxShadow: '0 4px 0 -1px #EAE3EF'
            }}><Category /><p style={{
                marginTop: 8,
                fontWeight: 500
              }}>把一件小事收进档案</p></div></div><div className="measure">{[8, 12, 16, 24, 32].map(n => <span key={n} style={{
              height: n + 20
            }}>{n}</span>)}</div><p className="caption">控件圆角 10–12；卡片 16；重要容器 20–24。层叠只用于展示板与书页。</p></section>
      </div>
      <SectionTitle number="02" title="基础组件" note="同一套样式覆盖默认、选中、禁用、加载与错误" />
      <div className="foundation-grid">
        <section className="sample-panel stack"><h3>操作与状态</h3><div className="button-row"><Button onClick={() => setLoading(true)} disabled={loading}>{loading ? <LoaderCircle className="spinner" size={16} /> : <Check size={16} />} {loading ? '保存中' : '保存记录'}</Button><Button variant="secondary" onClick={() => setDialog(true)}>查看详情</Button></div><div className="button-row"><Button disabled>下一步</Button><Button variant="quiet" onClick={() => setToast('已取消示例操作')}>暂时不了</Button></div><div className="status-message success"><Check size={16} />记录已保存，你可以稍后回来。</div><div className="status-message"><CloudOff size={16} />已保存在此设备，联网后同步。</div><p className="caption">主按钮突出下一步；禁用状态保留文字可读性；操作不会只靠颜色表达。</p></section>
        <section className="sample-panel"><h3>输入与即时反馈</h3><label className="field-label" htmlFor="sample-name">你希望被怎样称呼？</label><input id="sample-name" className="review-input" value={name} maxLength={30} aria-invalid={invalid} aria-describedby="name-help" onChange={e => {
            setName(e.target.value);
            setInvalid(false);
          }} onBlur={() => setInvalid(!name.trim())} /><p id="name-help" className={invalid ? 'error-message' : 'field-hint'}>{invalid ? '请填写一个称呼，再继续。' : '可以使用昵称，之后也能修改。'}</p><Button className="full" variant="secondary" style={{
            marginTop: 16
          }} onClick={() => name.trim() ? setToast(`已保存：${name}`) : setInvalid(true)}>保存称呼</Button><hr className="soft-rule" /><div className="status-message error"><CircleAlert size={16} />暂时没有保存成功。<button type="button" onClick={() => setToast('重试成功 · 示例')}>重试</button></div></section>
        <section className="sample-panel"><h3>选择与分页签</h3><p className="field-label">这次尝试的感受</p><div className="options">{['喜欢', '一般', '不喜欢'].map((x, i) => <button className="option" key={x} aria-pressed={reaction === i} onClick={() => setReaction(i)}>{reaction === i && '✓ '}{x}</button>)}</div><div className="segment" style={{
            marginTop: 26
          }}>{['人格档案', '徽章收藏'].map((x, i) => <button key={x} aria-pressed={tab === i} onClick={() => setTab(i)}>{x}</button>)}</div><p className="caption" aria-live="polite">{tab === 0 ? '这里保留大五人格结果，不随打卡变化。' : '每枚徽章连接一次真实经历。'}</p><p className="caption">按钮状态通过描边、背景和文字一起表达。键盘 Tab 可看到紫色焦点框。</p></section>
      </div>
      <SectionTitle number="03" title="产品组件" note="任务用分类圆点，人格用双向倾向条；插画留给收藏" />
      <div className="foundation-grid">
        <section className="sample-panel"><h3>任务卡</h3><article className="task-card"><div className="task-meta"><Category /><span className="time">约 10 分钟</span></div><h3>走一条没走过的小路</h3><p className="task-description">留意一个平时没有发现的细节。</p><div className="task-actions"><span className="pill">舒适区</span><Button variant="secondary" onClick={() => setToast('任务详情可在第二张交互稿中体验')}>查看任务<ChevronRight size={15} /></Button></div></article><p className="caption">正文区域保持干净，分类圆点固定在任务前面。卡片不铺满五彩渐变。</p></section>
        <section className="sample-panel"><h3>徽章与制作中</h3><div className="badge-sample">{waiting ? <div className="badge-placeholder"><Sparkles size={28} /></div> : <Keepsake label="一条新的小路" />}<div><h3>{waiting ? '纪念正在制作' : '一条新的小路'}</h3><p>{waiting ? '你可以先去做别的。' : '为一次不同于往常的选择。'}</p><span className="pill">{waiting ? '制作中' : '已收藏'}</span></div></div><div className="button-row" style={{
            marginTop: 20
          }}><Button variant="secondary" onClick={() => setWaiting(x => !x)}>{waiting ? '查看就绪样式' : '查看等待样式'}</Button></div><p className="caption">徽章有名称与来历；等待时保持位置和大小，不使用虚假倒计时。</p></section>
        <section className="sample-panel"><h3>章节封面</h3><button className="chapter-cover" onClick={() => setDialog(true)}><span className="cover-date">11.30 — 12.06 · 第二章</span><h3>熟悉的日子里，<br />留一点新鲜。</h3><Keepsake kind={1} size={70} /><div className="chapter-footer"><span>6 次经历 · 已收录</span><BookOpen size={17} /></div></button></section>
      </div>
      <section className="sample-panel personality-sample"><h3>双向人格条</h3><div className="personality-sample-grid">{categories.map((c, i) => <PersonalityBar key={c.zh} index={i} />)}</div></section>
      <SectionTitle number="04" title="自我核对与动效" note="包含你截图中的页面；这里的动效可以反复试用" />
      <div className="foundation-grid final-grid">
        <section className="sample-panel"><h3>这像你吗？</h3><p className="caption">看看这些结果，和你对自己的感觉一样吗？</p><div className="self-check-sample">{categories.map((c, i) => <div className="self-check-item" key={c.zh}><div className="self-check-heading"><strong><Category index={i} /></strong><span>{c.result}</span></div><div className="self-check-control"><input type="range" min="0" max="2" step="1" value={answers[i]} aria-label={`${c.zh}：符合程度`} aria-valuetext={labels[answers[i]]} onChange={e => setAnswers({
                  ...answers,
                  [i]: Number(e.target.value)
                })} /><div className="slider-labels" aria-hidden="true">{labels.map((label, n) => <span key={label} className={answers[i] === n ? 'selected' : ''}>{label}</span>)}</div></div></div>)}</div><div className="self-check-progress"><Button onClick={() => setToast('自我核对已完成 · 示例')}>下一步<ChevronRight size={16} /></Button></div></section>
        <section className="sample-panel"><h3>动效试映</h3><div className="filter-row">{[['badge', '徽章揭晓'], ['chapter', '章节切换'], ['modal', '弹窗']].map(([id, label]) => <button key={id} className="option" aria-pressed={motion === id} onClick={() => {
              setMotion(id);
              setReplay(x => x + 1);
            }}>{label}</button>)}</div><div className="motion-stage" key={`${motion}-${replay}`}>{motion === 'badge' ? <Keepsake size={110} className="reveal-art" /> : motion === 'chapter' ? <div className="page-reveal" style={{
              padding: 18
            }}><span className="caption">一个值得记住的片段</span><h3 style={{
                marginTop: 8
              }}>你给日常留了一个小小的岔路。</h3></div> : <Button variant="secondary" onClick={() => setDialog(true)}>打开弹窗</Button>}</div><Button variant="secondary" className="full" onClick={() => motion === 'modal' ? setDialog(true) : setReplay(x => x + 1)}><Play size={15} />重播动效</Button><hr className="soft-rule" /><div className="state-stack caption"><p>操作反馈：150ms</p><p>分页与弹层：260ms</p><p>徽章揭晓：600ms，仅播放一次</p><p>章节切换：300ms</p></div><p className="caption">顶部可切换减少动态效果；也自动遵循系统设置。没有持续漂浮、闪烁或水彩流动。</p></section>
      </div>
    </div>
    <footer className="review-foot"><span>基于原有奶雾紫设计与当前 V2 功能</span><span>独立设计原型 · 不写入真实账户</span></footer>
    {dialog && <Modal title="每件收藏，都有来历" onClose={() => setDialog(false)}><div className="dialog-art"><Keepsake size={120} /></div><p>这枚徽章记录了你走过的一条新路。详细内容、原始经历和展示位选择会使用同一套弹窗。</p><Button className="full" onClick={() => setDialog(false)}>知道了</Button></Modal>}
    {toast && <div className="toast" role="status">{toast}</div>}
  </main>;
};