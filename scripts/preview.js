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
function mountNativeMediaSamples(){
 if(!stageRoot||stageRoot.querySelector('[data-node="aiMediaImage"]'))return;
 const avatar='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><rect width="256" height="256" rx="36" fill="#eee8dc"/><path d="M28 256c8-63 43-101 100-101s92 38 100 101" fill="#788c7b"/><circle cx="128" cy="105" r="53" fill="#d6a486"/><path d="M70 105c0-56 25-85 61-85 40 0 64 28 64 82-19-22-40-31-64-31-24 0-44 10-61 34" fill="#465b50"/><path d="M90 157c10 10 23 15 38 15s29-5 39-15" fill="none" stroke="#a97560" stroke-width="5" stroke-linecap="round"/></svg>');
 const setTemplateImage=(templateId,selector)=>{const template=stageRoot.querySelector('#'+templateId);const image=template?.content.querySelector(selector);if(image)image.src=avatar;};
 setTemplateImage('preview_zoomed_avatar_template','.zoomed_avatar_img');
 setTemplateImage('preview_user_avatar_template','.avatar img');
 setTemplateImage('preview_inline_avatar_template','.inline_avatar img');
 setTemplateImage('preview_character_create_template','#avatar_load_preview');
 setTemplateImage('preview_group_chats_template','#group_avatar_preview img');
 stageRoot.querySelector('#preview_group_avatars_template')?.content.querySelectorAll('img').forEach(image=>image.src=avatar);
 const message=stageRoot.querySelector('.mes[is_user="false"]');
 const media=message?.querySelector('.mes_media_wrapper');
 const files=message?.querySelector('.mes_file_wrapper');
 if(!media||!files)return;
 media.classList.add('media-preview-samples');
 files.classList.add('media-preview-samples');
 const clone=(templateId,selector,nodeId,target)=>{
  const template=stageRoot.querySelector('#'+templateId);
  const source=template?.content.querySelector(selector);
  if(!source||!target)return null;
  const element=source.cloneNode(true);
  element.classList.add('stage-node');
  element.dataset.node=nodeId;
  target.appendChild(element);
  return element;
 };
 const landscape='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 420"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#b7c9c4"/><stop offset="1" stop-color="#e8d8c1"/></linearGradient><linearGradient id="water" x2="0" y2="1"><stop stop-color="#879f9a"/><stop offset="1" stop-color="#4e706e"/></linearGradient></defs><rect width="720" height="420" fill="url(#sky)"/><circle cx="535" cy="105" r="43" fill="#f2dfbd"/><path d="M0 250 145 112 260 238 390 94 570 252 720 145V420H0Z" fill="#8c9e8c"/><path d="m0 286 160-95 150 87 170-112 240 119v135H0Z" fill="#667f74"/><path d="M0 290q170-30 340 7t380-4v127H0Z" fill="url(#water)"/><path d="M0 340q180-20 360 3t360-2" fill="none" stroke="#d5d4c1" stroke-width="5" opacity=".55"/></svg>');
 const image=clone('preview_message_image_template','.mes_img_container','aiMediaImage',media);
 if(image){const img=image.querySelector('.mes_img');if(img){img.src=landscape;img.alt='示例风景图片';img.style.width='100%';img.style.height='100%';img.style.objectFit='contain';}const gallery=clone('preview_message_gallery_template','.mes_img_swipes','aiMediaGallery',image);if(gallery)gallery.querySelector('.mes_img_swipe_counter').textContent='1/3';}
 const video=clone('preview_message_video_template','.mes_media_container','aiMediaVideo',media);
 if(video){const player=video.querySelector('.mes_video');if(player){player.poster=landscape;player.setAttribute('aria-label','示例视频预览');player.style.width='100%';player.style.height='100%';player.style.objectFit='contain';}}
 const audio=clone('preview_message_audio_template','.mes_media_container','aiMediaAudio',media);
 if(audio){audio.querySelector('.audio-player-title').textContent='雨声与窗边 · 示例音频';audio.querySelector('.audio-player-current-time').textContent='0:42';audio.querySelector('.audio-player-total-time').textContent='2:18';audio.querySelector('.audio-player-progress-bar').style.width='31%';}
 const file=clone('preview_message_file_template','.mes_media_container','aiMediaFile',files);
 if(file){file.querySelector('.mes_file_name').textContent='角色设定补充.pdf';file.querySelector('.mes_file_size').textContent='2.4 MB';}
}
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
  '.stage-node.selected{outline:2px solid #c18d72!important;outline-offset:2px}',
  '.deco-layer{position:absolute;inset:0;z-index:9000;pointer-events:none}',
  '.deco-image{position:absolute;object-fit:contain;pointer-events:auto;cursor:grab;filter:drop-shadow(0 5px 9px rgba(0,0,0,.12))}',
  '.deco-image.selected{outline:2px solid #c18d72;outline-offset:2px}',
  'body[data-avatar-style="1"] #chat .avatar,body[data-avatar-style="2"] #chat .avatar{border-radius:0}',
  'body[data-avatar-style="3"] #chat .avatar{border-radius:10px}',
  'body[data-chat-style="0"] #chat .mes{box-shadow:none}',
  'body[data-chat-style="2"] #chat .mes{background:transparent;border-color:transparent;box-shadow:none}',
  '.media-preview-samples .mes_video_container{display:flex}',
  '.media-preview-samples .mes_audio_container{display:flex;flex-direction:column;gap:8px;min-width:0;max-width:100%;width:100%;padding:12px;box-sizing:border-box;border-radius:10px;background:var(--SmartThemeBlurTintColor);border:1px solid var(--SmartThemeBorderColor)}',
  '.media-preview-samples .audio-player-header,.media-preview-samples .audio-player-controls,.media-preview-samples .audio-player-time,.media-preview-samples .audio-player-volume-control{display:flex;align-items:center;gap:8px}',
  '.media-preview-samples .audio-player-header{justify-content:space-between;font-weight:600}',
  '.media-preview-samples .audio-player-controls{flex-wrap:wrap}',
  '.media-preview-samples .audio-player-progress{height:5px;flex:1;min-width:70px;border-radius:99px;background:rgba(128,145,132,.3);overflow:hidden}',
  '.media-preview-samples .audio-player-progress-bar{height:100%;border-radius:99px;background:var(--SmartThemeBodyColor)}',
  '.media-preview-samples .mes_file_container{display:flex;align-items:center;gap:10px;max-width:100%;padding:10px 12px;border:1px solid var(--SmartThemeBorderColor);border-radius:8px;background:var(--SmartThemeBlurTintColor)}',
  '.media-preview-samples .mes_file_name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
  '.media-preview-samples .mes_file_size{font-size:.85em;opacity:.7}'
 ].join('');
 doc.open();
 doc.write('<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, viewport-fit=cover, initial-scale=1, maximum-scale=1.0, user-scalable=no, interactive-widget=resizes-content"><title>SillyTavern preview</title>'+links+'<style>'+adaptation+'</style></head><body class="no-blur">'+markup+'</body></html>');
 doc.close();
 stageRoot=doc;
 mountNativeMediaSamples();
 stageRoot.addEventListener('click',event=>{if(suppressNextToolbarClick){suppressNextToolbarClick=false;event.preventDefault();event.stopImmediatePropagation();}},true);
 stageRoot.addEventListener('click',event=>{const toggle=event.target.closest('.drawer-toggle');if(!toggle)return;const drawer=toggle.closest('#top-settings-holder > .drawer');const panel=drawer?.querySelector(':scope > .drawer-content');const icon=toggle.querySelector('.drawer-icon');if(!panel)return;const wasOpen=panel.classList.contains('openDrawer');if(!wasOpen){stageRoot.querySelectorAll('.openDrawer:not(.pinnedOpen)').forEach(item=>{item.classList.remove('openDrawer');item.classList.add('closedDrawer');});stageRoot.querySelectorAll('.openIcon:not(.drawerPinnedOpen)').forEach(item=>{item.classList.remove('openIcon');item.classList.add('closedIcon');});icon?.classList.remove('closedIcon');icon?.classList.add('openIcon');panel.classList.remove('closedDrawer');panel.classList.add('openDrawer');}else{icon?.classList.remove('openIcon');icon?.classList.add('closedIcon');panel.classList.remove('openDrawer');panel.classList.add('closedDrawer');}});
}