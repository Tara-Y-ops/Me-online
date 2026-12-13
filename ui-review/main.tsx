import React from 'react';
import { createRoot } from 'react-dom/client';
import { GeneratedComponent as Foundations } from './foundations/src/components/generated/GeneratedComponent';
import { GeneratedComponent as Journey } from './journey/src/components/generated/GeneratedComponent';
const foundations = new URLSearchParams(location.search).get('view') === 'foundations';
createRoot(document.getElementById('root')!).render(<><nav className="preview-nav" aria-label="设计稿切换"><a href="/?view=foundations" aria-current={foundations?'page':undefined}>01 基础、组件与动效</a><a href="/?view=journey" aria-current={!foundations?'page':undefined}>02 Today / Profile / Book</a></nav>{foundations?<Foundations/>:<Journey/>}</>);
