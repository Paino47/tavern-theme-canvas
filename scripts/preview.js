const TAVERN_PREVIEW_COMMIT="82b64a45c34facbc98ff4b9f33c067d3ccab6a17";
const TAVERN_PREVIEW_STYLES=[
 "webfonts/NotoSans/stylesheet.css",
 "webfonts/NotoSansMono/stylesheet.css",
 "css/fontawesome.min.css",
 "css/solid.min.css",
 "css/brands.min.css",
 "css/jquery-ui.min.css",
 "css/bright.min.css",
 "css/cropper.min.css",
 "css/toastr.min.css",
 "css/select2.min.css",
 "style.css",
 "css/st-tailwind.css",
 "css/rm-groups.css",
 "css/group-avatars.css",
 "css/toggle-dependent.css",
 "css/world-info.css",
 "css/extensions-panel.css",
 "css/select2-overrides.css",
 "css/mobile-styles.css",
 "css/macros.css"
];
let stageRoot=null;
let suppressNextToolbarClick=false;
function setPreviewVar(name,value){const stage=document.querySelector('#stage');if(stage)stage.style.setProperty(name,value);if(stageRoot?.documentElement)stageRoot.documentElement.style.setProperty(name,value);}
function mountTavernPreview(){
 const host=document.querySelector('#stage');
 if(!host)return;
 const existing=host.querySelector('iframe[data-tavern-preview]');
 if(existing?.contentDocument){stageRoot=existing.contentDocument;return;}
 const markup=host.innerHTML;
 const frame=document.createElement('iframe');
 frame.dataset.tavernPreview='true';
 frame.title='SillyTavern preview';
 frame.setAttribute('scrolling','no');
 frame.style.cssText='display:block;width:100%;height:100%;border:0;background:transparent;';
 host.innerHTML='';
 host.appendChild(frame);
 const doc=frame.contentDocument;
 const assetBase='https://raw.githubusercontent.com/SillyTavern/SillyTavern/'+TAVERN_PREVIEW_COMMIT+'/public';
 const links=TAVERN_PREVIEW_STYLES.map(path=>'<link rel="stylesheet" href="'+assetBase+'/'+path+'">').join('');
 const adaptation=[
  ':root{--sheldWidth:100%;--fontScale:1;--mainFontSize:15px;--mainFontFamily:"Noto Sans",sans-serif;--monoFontFamily:"Noto Sans Mono",monospace;--blurStrength:12;--shadowWidth:2;--SmartThemeBodyColor:rgb(220,220,210);--SmartThemeEmColor:rgb(145,145,145);--SmartThemeUnderlineColor:rgb(188,231,207);--SmartThemeQuoteColor:rgb(225,138,36);--SmartThemeBlurTintColor:rgba(23,23,23,1);--SmartThemeChatTintColor:rgba(23,23,23,1);--SmartThemeUserMesBlurTintColor:rgba(0,0,0,.3);--SmartThemeBotMesBlurTintColor:rgba(60,60,60,.3);--SmartThemeShadowColor:rgba(0,0,0,.5);--SmartThemeBorderColor:rgba(0,0,0,.5);--SmartThemeBlurStrength:12px;--topBarBlockPadding:5px;--topBarIconSize:30px;--topBarBlockSize:40px;--bottomFormBlockPadding:6px;--bottomFormIconSize:25px;--bottomFormBlockSize:36px}',
  'html,body{width:100%;height:100%;min-width:0;margin:0;overflow:hidden}',
  'body{position:relative;overflow:hidden;font-family:var(--mainFontFamily);font-size:var(--mainFontSize);color:var(--SmartThemeBodyColor)}',
  '#bg1{position:absolute!important;inset:0!important;width:100%!important;height:100%!important}',
  '#sheld{position:absolute!important;top:var(--topBarBlockSize)!important;left:0!important;right:0!important;width:var(--sheldWidth)!important;height:calc(100% - var(--topBarBlockSize))!important;max-height:calc(100% - var(--topBarBlockSize))!important;margin:0 auto!important;min-width:0!important;min-height:0!important}',
  '#chat{flex:1 1 auto;min-height:0;overflow-y:auto}',
  '#form_sheld{flex:0 0 auto}',
  '.stage-node.selected{outline:2px solid #c18d72!important;outline-offset:2px}',
  '.deco-layer{position:absolute;inset:0;z-index:9000;pointer-events:none}',
  '.deco-image{position:absolute;object-fit:contain;pointer-events:auto;cursor:grab;filter:drop-shadow(0 5px 9px rgba(0,0,0,.12))}',
  '.deco-image.selected{outline:2px solid #c18d72;outline-offset:2px}',
  'body[data-avatar-style="1"] #chat .avatar,body[data-avatar-style="2"] #chat .avatar{border-radius:0}',
  'body[data-avatar-style="3"] #chat .avatar{border-radius:10px}',
  'body[data-chat-style="0"] #chat .mes{box-shadow:none}',
  'body[data-chat-style="2"] #chat .mes{background:transparent;border-color:transparent;box-shadow:none}'
 ].join('');
 doc.open();
 doc.write('<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, viewport-fit=cover, initial-scale=1, maximum-scale=1.0, user-scalable=no, interactive-widget=resizes-content"><title>SillyTavern preview</title>'+links+'<style>'+adaptation+'</style></head><body class="no-blur">'+markup+'</body></html>');
 doc.close();
 stageRoot=doc;
 stageRoot.addEventListener('click',event=>{if(suppressNextToolbarClick){suppressNextToolbarClick=false;event.preventDefault();event.stopImmediatePropagation();}},true);
 stageRoot.addEventListener('click',event=>{const toggle=event.target.closest('.drawer-toggle');if(!toggle)return;const drawer=toggle.closest('#top-settings-holder > .drawer');const panel=drawer?.querySelector(':scope > .drawer-content');const icon=toggle.querySelector('.drawer-icon');if(!panel)return;const wasOpen=panel.classList.contains('openDrawer');if(!wasOpen){stageRoot.querySelectorAll('.openDrawer:not(.pinnedOpen)').forEach(item=>{item.classList.remove('openDrawer');item.classList.add('closedDrawer');});stageRoot.querySelectorAll('.openIcon:not(.drawerPinnedOpen)').forEach(item=>{item.classList.remove('openIcon');item.classList.add('closedIcon');});icon?.classList.remove('closedIcon');icon?.classList.add('openIcon');panel.classList.remove('closedDrawer');panel.classList.add('openDrawer');}else{icon?.classList.remove('openIcon');icon?.classList.add('closedIcon');panel.classList.remove('openDrawer');panel.classList.add('closedDrawer');}});
}