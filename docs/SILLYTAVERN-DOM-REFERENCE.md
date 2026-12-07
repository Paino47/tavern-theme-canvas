# SillyTavern DOM reference
The preview component registry and fixture structure are checked against the upstream SillyTavern release source, not guessed from a generic chat mock.
- Upstream repository: https://github.com/SillyTavern/SillyTavern
- Pinned release: 1.19.1
- Immutable source commit: 82b64a45c34facbc98ff4b9f33c067d3ccab6a17
- DOM source: public/index.html
- Stylesheets loaded by the isolated preview: public/style.css and public/css/mobile-styles.css at the same commit
The preview is a source-aligned DOM fixture, not a running SillyTavern server. Server-backed data, dynamically generated toolbar controls, extensions, and account/API state are not executed. The official stylesheet is loaded in an isolated Shadow DOM so its selectors do not leak into the editor UI. The preview fixture includes only the verified nodes needed for theme layout editing.
SillyTavern is licensed under AGPL-3.0. This project references its public DOM and loads its pinned stylesheet from the upstream repository; consult the upstream license before redistributing any copied or modified upstream source.

## Toolbar and drawer verification
At the pinned release commit, `#top-bar` is an empty container. The nine actual navigation drawers are direct children of `#top-settings-holder`, in this order: AI Response Configuration (`#leftNavDrawerIcon`), API Connections (`#API-status-top`), AI Response Formatting (`#advanced-formatting-button .drawer-icon`), World Info (`#WIDrawerIcon`), User Settings (`#user-settings-button .drawer-icon`), Backgrounds (`#backgrounds-drawer-toggle`), Extensions (`#extensions-settings-button .drawer-icon`), Persona Management (`#persona-management-button .drawer-icon`), and Character Management (`#rightNavDrawerIcon`). The editor registry now maps these real entry nodes and their real drawer-content IDs. The preview uses compact content placeholders inside the real outer drawer hierarchy; it does not execute Tavern drawer functionality or reproduce every setting in those panels.
