import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
const preview = readFileSync(resolve(process.cwd(), 'preview.html'), 'utf8');
const build = readFileSync(resolve(process.cwd(), 'scripts', 'build.mjs'), 'utf8');
const scriptFiles = ['editor-core-1.js','editor-core-2.js','editor-core-3.js','editor-core-4.js','editor-ui-1.js','editor-ui-2.js','editor-ui-3.js'];
const script = scriptFiles.map((name) => {
  const src = `./scripts/${name}`;
  if (!html.includes(`src=\"${src}\"`)) throw new Error(`HTML 未加载脚本：${src}`);
  return readFileSync(resolve(process.cwd(), 'scripts', name), 'utf8');
}).join('\n');
new Function(script);
if (!html.includes('href=\"./styles.css\"')) throw new Error('HTML 未加载样式表');

const requiredIds = [
  'stage', 'stageFrame', 'leftContent', 'rightContent',
  'importProjectBtn', 'exportProjectBtn', 'projectFileInput',
  'importThemeBtn', 'exportThemeBtn', 'themeFileInput',
  'exportModal', 'jsonPreview', 'themeSettingsTab',
];
for (const id of requiredIds) {
  if (!html.includes(`id="${id}"`)) throw new Error(`缺少界面节点：${id}`);
}

const getConst = (name, nextMarker) => {
  const start = script.indexOf(`const ${name}=`);
  if (start < 0) throw new Error(`缺少常量：${name}`);
  const end = script.indexOf(nextMarker, start);
  if (end < 0) throw new Error(`无法定位常量结束位置：${name}`);
  const source = script.slice(start, end).trim().replace(/;$/, '');
  return new Function(`${source}; return ${name};`)();
};

const defaultTheme = getConst('DEFAULT_THEME', '\nconst NODE_META=');
const nodeMeta = getConst('NODE_META', '\nconst DEFAULT_NODES=');
const defaultNodes = getConst('DEFAULT_NODES', '\nlet state=');

const expectedThemeKeys = [
  'name', 'blur_strength', 'main_text_color', 'italics_text_color',
  'underline_text_color', 'quote_text_color', 'blur_tint_color',
  'chat_tint_color', 'user_mes_blur_tint_color', 'bot_mes_blur_tint_color',
  'shadow_color', 'shadow_width', 'border_color', 'font_scale',
  'avatar_style', 'chat_display', 'chat_width', 'toastr_position',
  'media_display', 'custom_css',
];
for (const key of expectedThemeKeys) {
  if (!(key in defaultTheme)) throw new Error(`默认主题缺少原生字段：${key}`);
}
for (const selector of ['#top-bar','#top-settings-holder','#sheld','#chat','#send_form','#leftSendForm','#send_textarea','#rightSendForm','#send_but','#right-nav-panel']) {
  const id = selector.slice(1);
  if (!preview.includes(`id="${id}"`)) throw new Error(`官方预览缺少真实节点：${selector}`);
}
for (const [id, node] of Object.entries(nodeMeta)) {
  if (!defaultNodes[id]) throw new Error(`组件 ${id} 缺少默认属性`);
  if (!node.selector || !node.label) throw new Error(`组件 ${id} 缺少选择器或名称`);
  if (!preview.includes(`data-node="${id}"`)) throw new Error(`官方预览未挂载可编辑节点：${id}`);
}

const generateStart = script.indexOf('function generateLayoutCss(){');
const generateEnd = script.indexOf('\nfunction buildTheme()', generateStart);
if (generateStart < 0 || generateEnd < 0) throw new Error('缺少 CSS 生成函数');
const generateFunctionSource = script.slice(generateStart, generateEnd);
const state = {
  name: '自动化测试主题',
  device: 'desktop',
  theme: { ...defaultTheme, custom_css: '.existing{color:red}' },
  nodes: structuredClone(defaultNodes),
  assets: [],
  decorations: [],
  backgroundUrl: 'https://images.example.test/background.webp',
  extraCss: '.final-override{opacity:.9}',
};
state.nodes.aiMessage.dx = 12;
state.nodes.aiMessage.dy = -8;
state.nodes.aiMessage.zIndex = 7;
state.decorations.push({ id: 'd1', url: 'https://images.example.test/deco.webp', x: 140, y: 180, width: 120, height: 90, opacity: 65, rotate: 12, visible: true });
const cssUrl = (value) => `url("${String(value).replace(/"/g, '%22')}")`;
const decorationSlots = ['body::before','body::after','#bg1::before','#bg1::after','#top-bar::before','#top-bar::after','#chat::before','#chat::after','#sheld::before','#sheld::after','#send_form::before','#send_form::after'];
const generateLayoutCss = new Function('state','NODE_META','DECORATION_SLOTS','cssUrl', `${generateFunctionSource}; return generateLayoutCss;`)(state, nodeMeta, decorationSlots, cssUrl);
const generatedCss = generateLayoutCss();
for (const token of ['.mes[is_user="false"]', 'translate(12px,-8px)', 'z-index:7', '#bg1{background-image:', 'background-size:contain', 'opacity:0.65', 'rotate(12deg)']) {
  if (!generatedCss.includes(token)) throw new Error(`生成 CSS 缺少预期内容：${token}`);
}
const buildStart = script.indexOf('function buildTheme(){');
const buildEnd = script.indexOf('\nfunction download(', buildStart);
if (buildStart < 0 || buildEnd < 0) throw new Error('缺少主题 JSON 生成函数');
const buildFunctionSource = script.slice(buildStart, buildEnd);
const buildTheme = new Function('state','DEFAULT_THEME','generateLayoutCss', `${buildFunctionSource}; return buildTheme;`)(state, defaultTheme, generateLayoutCss);
const exportedTheme = buildTheme();
const serialized = JSON.stringify(exportedTheme);
const parsedTheme = JSON.parse(serialized);
if (parsedTheme.format === 'tavern-canvas-project' || 'nodes' in parsedTheme || 'assets' in parsedTheme) {
  throw new Error('导出的酒馆主题 JSON 混入了画布工程字段');
}
if (!parsedTheme.custom_css.includes('.existing{color:red}') || !parsedTheme.custom_css.includes('.final-override{opacity:.9}')) {
  throw new Error('原主题 CSS 或附加 CSS 未被保留');
}
if (!parsedTheme.custom_css.includes('https://images.example.test/deco.webp')) throw new Error('装饰图片 URL 未写入主题 CSS');

for (const token of ['tavern-canvas-project', 'projectPayload', 'applyProjectPayload', 'generateLayoutCss', 'DECORATION_SLOTS', 'validHttpUrl']) {
  if (!script.includes(token)) throw new Error(`缺少关键功能：${token}`);
}
for (const token of ['id="avatar_style"', 'id="chat_display"', 'id="media_display"', 'id="toastr_position"']) {
  if (!script.includes(token)) throw new Error(`缺少主题设置控件：${token}`);
}

if (!html.includes('preview.html') || !build.includes('preview.html')) throw new Error('构建未包含官方 DOM 预览页');
console.log(`Build check passed: JS syntax, ${Object.keys(nodeMeta).length} official-DOM editable components, native SillyTavern theme JSON structure, generated CSS, and project/theme separation.`);
