const $=s=>document.querySelector(s);const $$=s=>[...document.querySelectorAll(s)];
const DEFAULT_THEME={name:"新主题",blur_strength:12,main_text_color:"rgba(54, 62, 54, 1)",italics_text_color:"rgba(102, 123, 99, 1)",underline_text_color:"rgba(111, 133, 103, 1)",quote_text_color:"rgba(147, 111, 91, 1)",blur_tint_color:"rgba(238, 236, 225, 0.86)",chat_tint_color:"rgba(246, 244, 236, 0.82)",user_mes_blur_tint_color:"rgba(222, 229, 215, 0.88)",bot_mes_blur_tint_color:"rgba(250, 249, 243, 0.88)",shadow_color:"rgba(40, 52, 39, 0.16)",shadow_width:2,border_color:"rgba(112, 132, 105, 0.28)",font_scale:1,fast_ui_mode:true,waifuMode:false,avatar_style:0,chat_display:1,toastr_position:"toast-top-center",noShadows:false,chat_width:55,timer_enabled:true,timestamps_enabled:true,timestamp_model_icon:false,mesIDDisplay_enabled:false,hideChatAvatars_enabled:false,message_token_count_enabled:false,expand_message_actions:false,enableZenSliders:false,enableLabMode:false,hotswap_enabled:false,bogus_folders:false,zoomed_avatar_magnification:"",reduced_motion:false,compact_input_area:false,show_swipe_num_all_messages:"",click_to_edit:false,media_display:"list",custom_css:""};
const NODE_META={
topbar:{label:"顶部工具栏",icon:"▤",selector:"#top-bar",x:0,y:0,width:980,height:40,category:"layout",description:"SillyTavern 原生顶部工具栏容器"},
leftNavPanel:{label:"AI 参数抽屉",icon:"☷",selector:"#left-nav-panel",x:0,y:40,width:260,height:650,category:"panel",description:"官方 DOM 中的 AI Response Configuration 抽屉"},
rightNavPanel:{label:"角色管理抽屉",icon:"▤",selector:"#right-nav-panel",x:720,y:40,width:260,height:650,category:"panel",description:"官方 DOM 中的 Character Management 抽屉"},
navAiConfig:{label:"AI 参数入口",icon:"☷",selector:"#leftNavDrawerIcon",x:0,y:0,width:36,height:36,category:"icon",description:"官方 AI 参数抽屉开关"},
navCharacters:{label:"角色管理入口",icon:"▤",selector:"#rightNavDrawerIcon",x:0,y:0,width:36,height:36,category:"icon",description:"官方角色管理抽屉开关"},
chatShell:{label:"聊天外壳",icon:"▱",selector:"#sheld",x:0,y:40,width:980,height:650,category:"layout",description:"官方聊天区域与输入表单的外层容器"},
chatArea:{label:"聊天消息区域",icon:"▤",selector:"#chat",x:0,y:0,width:980,height:520,category:"layout",description:"官方消息列表容器"},
aiMessage:{label:"角色消息",icon:"▭",selector:'.mes[is_user="false"]',x:0,y:0,width:720,height:160,category:"message",description:"官方角色消息节点"},
userMessage:{label:"用户消息",icon:"▭",selector:'.mes[is_user="true"]',x:0,y:0,width:650,height:115,category:"message",description:"官方用户消息节点"},
aiAvatar:{label:"角色头像容器",icon:"◉",selector:'.mes[is_user="false"] .mesAvatarWrapper',x:0,y:0,width:46,height:46,category:"avatar",description:"官方消息头像容器"},
userAvatar:{label:"用户头像容器",icon:"◉",selector:'.mes[is_user="true"] .mesAvatarWrapper',x:0,y:0,width:46,height:46,category:"avatar",description:"官方消息头像容器"},
aiText:{label:"角色消息正文",icon:"¶",selector:'.mes[is_user="false"] .mes_text',x:0,y:0,width:680,height:90,category:"message",description:"官方消息正文容器"},
userText:{label:"用户消息正文",icon:"¶",selector:'.mes[is_user="true"] .mes_text',x:0,y:0,width:610,height:55,category:"message",description:"官方消息正文容器"},
composer:{label:"消息输入表单",icon:"▱",selector:"#send_form",x:0,y:0,width:740,height:58,category:"input",description:"官方发送表单容器"},
composerTools:{label:"输入栏左侧工具",icon:"✣",selector:"#leftSendForm",x:0,y:0,width:90,height:34,category:"icon",description:"官方输入栏左侧工具容器"},
inputArea:{label:"消息输入框",icon:"✎",selector:"#send_textarea",x:0,y:0,width:520,height:40,category:"input",description:"官方消息 textarea"},
sendButton:{label:"发送按钮",icon:"➤",selector:"#send_but",x:0,y:0,width:33,height:33,category:"icon",description:"官方发送按钮"},
aiName:{label:"角色消息名称栏",icon:"Aa",selector:'.mes[is_user="false"] .ch_name',x:0,y:0,width:680,height:32,category:"message",description:"官方消息名称与时间戳容器"},
userName:{label:"用户消息名称栏",icon:"Aa",selector:'.mes[is_user="true"] .ch_name',x:0,y:0,width:610,height:32,category:"message",description:"官方用户消息名称与时间戳容器"},
messageActions:{label:"消息操作区",icon:"⋯",selector:'.mes[is_user="false"] .mes_buttons',x:0,y:0,width:90,height:32,category:"icon",description:"官方消息操作按钮容器"},
composerRightTools:{label:"输入栏右侧工具",icon:"✣",selector:"#rightSendForm",x:0,y:0,width:100,height:36,category:"icon",description:"官方输入栏右侧工具容器"},
optionsButton:{label:"输入选项按钮",icon:"☰",selector:"#options_button",x:0,y:0,width:36,height:36,category:"icon",description:"官方输入栏选项菜单按钮"},
topSettingsHolder:{label:"顶部工具入口栏",icon:"▤",selector:"#top-settings-holder",x:0,y:0,width:980,height:40,category:"layout",description:"官方九个抽屉入口的容器；#top-bar 在该版本中为空"},
navApiConnections:{label:"API 连接入口",icon:"⌁",selector:"#API-status-top",x:0,y:0,width:36,height:36,category:"icon",description:"官方 API Connections 抽屉入口"},
apiConnectionsPanel:{label:"API 连接抽屉",icon:"⌁",selector:"#rm_api_block",x:0,y:40,width:250,height:500,category:"panel",description:"官方 API 连接设置抽屉内容容器"},
navFormatting:{label:"格式化入口",icon:"Aa",selector:"#advanced-formatting-button .drawer-icon",x:0,y:0,width:36,height:36,category:"icon",description:"官方 AI Response Formatting 抽屉入口"},
formattingPanel:{label:"格式化抽屉",icon:"Aa",selector:"#AdvancedFormatting",x:0,y:40,width:250,height:500,category:"panel",description:"官方 AI 格式化抽屉内容容器"},
navWorldInfo:{label:"世界书入口",icon:"▤",selector:"#WIDrawerIcon",x:0,y:0,width:36,height:36,category:"icon",description:"官方 World Info 抽屉入口"},
worldInfoPanel:{label:"世界书抽屉",icon:"▤",selector:"#WorldInfo",x:0,y:40,width:250,height:500,category:"panel",description:"官方 World Info 抽屉内容容器"},
navUserSettings:{label:"用户设置入口",icon:"⚙",selector:"#user-settings-button .drawer-icon",x:0,y:0,width:36,height:36,category:"icon",description:"官方 User Settings 抽屉入口"},
userSettingsPanel:{label:"用户设置抽屉",icon:"⚙",selector:"#user-settings-block",x:0,y:40,width:250,height:500,category:"panel",description:"官方 User Settings 抽屉内容容器"},
navBackgrounds:{label:"背景入口",icon:"▧",selector:"#backgrounds-drawer-toggle",x:0,y:0,width:36,height:36,category:"icon",description:"官方 Change Background Image 抽屉入口"},
backgroundsPanel:{label:"背景抽屉",icon:"▧",selector:"#Backgrounds",x:0,y:40,width:250,height:500,category:"panel",description:"官方 Backgrounds 抽屉内容容器"},
navExtensions:{label:"扩展入口",icon:"▦",selector:"#extensions-settings-button .drawer-icon",x:0,y:0,width:36,height:36,category:"icon",description:"官方 Extensions 抽屉入口"},
extensionsPanel:{label:"扩展抽屉",icon:"▦",selector:"#rm_extensions_block",x:0,y:40,width:250,height:500,category:"panel",description:"官方 Extensions 抽屉内容容器"},
navPersona:{label:"Persona 入口",icon:"☺",selector:"#persona-management-button .drawer-icon",x:0,y:0,width:36,height:36,category:"icon",description:"官方 Persona Management 抽屉入口"},
personaPanel:{label:"Persona 抽屉",icon:"☺",selector:"#PersonaManagement",x:0,y:40,width:250,height:500,category:"panel",description:"官方 Persona Management 抽屉内容容器"}
};
const DEFAULT_NODES={
topbar:{dx:0,dy:0,width:980,height:40,bg:"rgba(247,246,238,.94)",color:"#53624f",radius:0,opacity:100,border:"rgba(93,111,88,.19)",borderWidth:1,rotate:0,visible:true,zIndex:0},
leftNavPanel:{dx:0,dy:0,width:260,height:650,bg:"rgba(247,246,238,.96)",color:"#566553",radius:12,opacity:100,border:"rgba(93,111,88,.19)",borderWidth:1,rotate:0,visible:true,zIndex:0},
rightNavPanel:{dx:0,dy:0,width:260,height:650,bg:"rgba(247,246,238,.96)",color:"#566553",radius:12,opacity:100,border:"rgba(93,111,88,.19)",borderWidth:1,rotate:0,visible:true,zIndex:0},
navAiConfig:{dx:0,dy:0,width:36,height:36,bg:"rgba(95,119,92,.08)",color:"#536a55",radius:9,opacity:100,border:"rgba(93,111,88,.19)",borderWidth:1,rotate:0,visible:true,zIndex:0},
navCharacters:{dx:0,dy:0,width:36,height:36,bg:"rgba(95,119,92,.08)",color:"#536a55",radius:9,opacity:100,border:"rgba(93,111,88,.19)",borderWidth:1,rotate:0,visible:true,zIndex:0},
chatShell:{dx:0,dy:0,width:980,height:650,bg:"transparent",color:"#384139",radius:0,opacity:100,border:"rgba(93,111,88,.19)",borderWidth:0,rotate:0,visible:true,zIndex:0},
chatArea:{dx:0,dy:0,width:980,height:520,bg:"transparent",color:"#384139",radius:0,opacity:100,border:"rgba(93,111,88,.19)",borderWidth:0,rotate:0,visible:true,zIndex:0},
aiMessage:{dx:0,dy:0,width:720,height:160,bg:"rgba(250,249,243,.82)",color:"#384139",radius:13,opacity:100,border:"rgba(93,111,88,.19)",borderWidth:1,rotate:0,visible:true,zIndex:0},
userMessage:{dx:0,dy:0,width:650,height:115,bg:"rgba(220,228,215,.86)",color:"#384139",radius:13,opacity:100,border:"rgba(93,111,88,.19)",borderWidth:1,rotate:0,visible:true,zIndex:0},
aiAvatar:{dx:0,dy:0,width:46,height:46,bg:"#9ba98d",color:"#ffffff",radius:50,opacity:100,border:"rgba(93,111,88,.19)",borderWidth:0,rotate:0,visible:true,zIndex:0},
userAvatar:{dx:0,dy:0,width:46,height:46,bg:"#bc927b",color:"#ffffff",radius:50,opacity:100,border:"rgba(93,111,88,.19)",borderWidth:0,rotate:0,visible:true,zIndex:0},
aiText:{dx:0,dy:0,width:680,height:90,bg:"transparent",color:"#384139",radius:0,opacity:100,border:"rgba(93,111,88,.19)",borderWidth:0,rotate:0,visible:true,zIndex:0},
userText:{dx:0,dy:0,width:610,height:55,bg:"transparent",color:"#384139",radius:0,opacity:100,border:"rgba(93,111,88,.19)",borderWidth:0,rotate:0,visible:true,zIndex:0},
composer:{dx:0,dy:0,width:740,height:58,bg:"rgba(249,248,241,.96)",color:"#495747",radius:13,opacity:100,border:"rgba(93,111,88,.19)",borderWidth:1,rotate:0,visible:true,zIndex:0},
composerTools:{dx:0,dy:0,width:90,height:34,bg:"transparent",color:"#84927d",radius:6,opacity:100,border:"rgba(93,111,88,.19)",borderWidth:0,rotate:0,visible:true,zIndex:0},
inputArea:{dx:0,dy:0,width:520,height:40,bg:"transparent",color:"#495747",radius:6,opacity:100,border:"rgba(93,111,88,.19)",borderWidth:0,rotate:0,visible:true,zIndex:0},
sendButton:{dx:0,dy:0,width:33,height:33,bg:"#82977e",color:"#ffffff",radius:9,opacity:100,border:"rgba(93,111,88,.19)",borderWidth:0,rotate:0,visible:true,zIndex:0},
aiName:{dx:0,dy:0,width:680,height:32,bg:"transparent",color:"#81907b",radius:0,opacity:100,border:"transparent",borderWidth:0,rotate:0,visible:true,zIndex:0},
userName:{dx:0,dy:0,width:610,height:32,bg:"transparent",color:"#81907b",radius:0,opacity:100,border:"transparent",borderWidth:0,rotate:0,visible:true,zIndex:0},
messageActions:{dx:0,dy:0,width:90,height:32,bg:"transparent",color:"#81907b",radius:0,opacity:100,border:"transparent",borderWidth:0,rotate:0,visible:true,zIndex:0},
composerRightTools:{dx:0,dy:0,width:100,height:36,bg:"transparent",color:"#84927d",radius:0,opacity:100,border:"transparent",borderWidth:0,rotate:0,visible:true,zIndex:0},
optionsButton:{dx:0,dy:0,width:36,height:36,bg:"transparent",color:"#84927d",radius:6,opacity:100,border:"transparent",borderWidth:0,rotate:0,visible:true,zIndex:0},
topSettingsHolder:{dx:0,dy:0,width:980,height:40,bg:"transparent",color:"#53624f",radius:0,opacity:100,border:"transparent",borderWidth:0,rotate:0,visible:true,zIndex:0},
navApiConnections:{dx:0,dy:0,width:36,height:36,bg:"transparent",color:"#536a55",radius:8,opacity:100,border:"transparent",borderWidth:0,rotate:0,visible:true,zIndex:0},
apiConnectionsPanel:{dx:0,dy:0,width:250,height:500,bg:"rgba(247,246,238,.96)",color:"#566553",radius:10,opacity:100,border:"rgba(93,111,88,.19)",borderWidth:1,rotate:0,visible:true,zIndex:0},
navFormatting:{dx:0,dy:0,width:36,height:36,bg:"transparent",color:"#536a55",radius:8,opacity:100,border:"transparent",borderWidth:0,rotate:0,visible:true,zIndex:0},
formattingPanel:{dx:0,dy:0,width:250,height:500,bg:"rgba(247,246,238,.96)",color:"#566553",radius:10,opacity:100,border:"rgba(93,111,88,.19)",borderWidth:1,rotate:0,visible:true,zIndex:0},
navWorldInfo:{dx:0,dy:0,width:36,height:36,bg:"transparent",color:"#536a55",radius:8,opacity:100,border:"transparent",borderWidth:0,rotate:0,visible:true,zIndex:0},
worldInfoPanel:{dx:0,dy:0,width:250,height:500,bg:"rgba(247,246,238,.96)",color:"#566553",radius:10,opacity:100,border:"rgba(93,111,88,.19)",borderWidth:1,rotate:0,visible:true,zIndex:0},
navUserSettings:{dx:0,dy:0,width:36,height:36,bg:"transparent",color:"#536a55",radius:8,opacity:100,border:"transparent",borderWidth:0,rotate:0,visible:true,zIndex:0},
userSettingsPanel:{dx:0,dy:0,width:250,height:500,bg:"rgba(247,246,238,.96)",color:"#566553",radius:10,opacity:100,border:"rgba(93,111,88,.19)",borderWidth:1,rotate:0,visible:true,zIndex:0},
navBackgrounds:{dx:0,dy:0,width:36,height:36,bg:"transparent",color:"#536a55",radius:8,opacity:100,border:"transparent",borderWidth:0,rotate:0,visible:true,zIndex:0},
backgroundsPanel:{dx:0,dy:0,width:250,height:500,bg:"rgba(247,246,238,.96)",color:"#566553",radius:10,opacity:100,border:"rgba(93,111,88,.19)",borderWidth:1,rotate:0,visible:true,zIndex:0},
navExtensions:{dx:0,dy:0,width:36,height:36,bg:"transparent",color:"#536a55",radius:8,opacity:100,border:"transparent",borderWidth:0,rotate:0,visible:true,zIndex:0},
extensionsPanel:{dx:0,dy:0,width:250,height:500,bg:"rgba(247,246,238,.96)",color:"#566553",radius:10,opacity:100,border:"rgba(93,111,88,.19)",borderWidth:1,rotate:0,visible:true,zIndex:0},
navPersona:{dx:0,dy:0,width:36,height:36,bg:"transparent",color:"#536a55",radius:8,opacity:100,border:"transparent",borderWidth:0,rotate:0,visible:true,zIndex:0},
personaPanel:{dx:0,dy:0,width:250,height:500,bg:"rgba(247,246,238,.96)",color:"#566553",radius:10,opacity:100,border:"rgba(93,111,88,.19)",borderWidth:1,rotate:0,visible:true,zIndex:0}
};
Object.values(DEFAULT_NODES).forEach(node=>{node.zIndex=0;});
let state={name:"未命名主题",theme:{...DEFAULT_THEME},nodes:structuredClone(DEFAULT_NODES),assets:[],decorations:[],selected:"aiMessage",selectedAsset:null,placingAssetId:null,tab:"components",device:"desktop",zoom:1,extraCss:"",backgroundUrl:"",projectVersion:2};
let history=[],future=[],drag=null,latestBlob=null;
function snapshot(){return JSON.stringify({name:state.name,theme:state.theme,nodes:state.nodes,assets:state.assets,decorations:state.decorations,selected:state.selected,extraCss:state.extraCss,backgroundUrl:state.backgroundUrl});}
function pushHistory(){history.push(snapshot());if(history.length>40)history.shift();future=[];}
function restoreSnapshot(raw){const x=JSON.parse(raw);Object.assign(state,x);renderAll();}
function undo(){if(!history.length)return;future.push(snapshot());restoreSnapshot(history.pop());}
function redo(){if(!history.length)return;history.push(snapshot());restoreSnapshot(future.pop());}
function safeText(x){return String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function validHttpUrl(value){try{const u=new URL(String(value).trim());return u.protocol==='https:'||u.protocol==='http:';}catch(_){return false;}}
function cssUrl(value){const url=String(value).trim();if(!validHttpUrl(url))return 'none';const safe=url.replace(/\\/g,'%5C').replace(/"/g,'%22').replace(/[()]/g,c=>c==='('? '%28':'%29').replace(/[\r\n\t]/g,'');return `url("${safe}")`;}
function validSelector(value){const selector=String(value||'').trim();if(!selector||/[{};]/.test(selector))return false;try{(stageRoot||document).querySelector(selector);return true;}catch(_){return false;}}
function safeKey(value,fallback){const key=String(value||'').replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,64);return key||fallback;}
function notify(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(notify.t);notify.t=setTimeout(()=>t.classList.remove('show'),2200)}
function saveLocal(){try{localStorage.setItem('tavern-canvas-editor-v2',JSON.stringify(projectPayload()));$('#saveStatus').textContent='已自动保存到本机';}catch(e){$('#saveStatus').textContent='本地空间不足，请保存工程文件';}}
function loadLocal(){try{const raw=localStorage.getItem('tavern-canvas-editor-v2')||localStorage.getItem('tavern-canvas-editor-v1');if(raw){const x=JSON.parse(raw);if(x.format==='tavern-canvas-project')applyProjectPayload(x,false);else state={...state,...x};$('#projectName').value=state.name;}}catch(e){$('#saveStatus').textContent='本地数据读取失败';}}
