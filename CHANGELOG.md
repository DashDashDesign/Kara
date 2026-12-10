# What's new in Kara

Each version, newest first. The section of a version is also the text of its release on GitHub.

## v1.6.1 (9 December 2026)

### New
- Nano Banana 3 is now also at KIE and WaveSpeed (74 models in all).
- Five models that run on your own machine, free: FLUX 2 Klein 4B and 9B, FLUX.2 dev (very heavy, about 54 GB: Kara asks before installing it), Krea 2 Turbo and Krea 2 Raw. Text only for now.
- Models window: a switch "Online / Local" at the top of the left column. In "Local", every model you can install is shown, the ones not installed yet are greyed with their download size.
- Models window: sorted by "New" by default (the latest additions first), with a short pulse of the Model button when you pick a model.
- Balance typed by hand for the providers that do not give theirs to other apps (ImagineArt, Replicate, AceDataCloud, OpenRouter, Higgsfield): you type it once, in US dollars, and Kara takes off the price of each image. A button clears it.
- Press M anywhere to open the models window. Choosing a provider under another model picks that model with that provider, and the provider at the top follows.
- Models window: the description at the bottom is bigger. It shows how the model is offered (API or open), its licence as a link with a one-line explanation of what it allows, and the providers that run it, with their logos.

### Changed
- Models window: the "Open weights" box is gone (the badge stays on each model). "Accepts reference images" only shows in "Online", and the "Add a model" button comes after the providers, also in "Online" only.
- The "Remember on this device" box for keys is shown once, at the bottom of the providers list, instead of under each provider.
- Typing anywhere in the models window goes straight to the search field.
- Providers window: bigger, "Forget my key" in dark red, a clearer "Your machine" page (each step has a light, the box turns green when everything is set up), and the connection light at the top only shows for ComfyUI on your machine (red when it does not answer).

### Fixed
- The "No fal API key" banner no longer greets you on a first visit.

## v1.6.0 (8 December 2026)

### New
- Nano Banana 3 (Google, 8 December 2026), 73 models in all: precise edits, transparent backgrounds, up to 8K, up to 14 reference images. Available at KIE, fal, WaveSpeed, Replicate, and OpenRouter. It is the model chosen on a first visit.
- Two more providers, each with your own key: OpenRouter (39 of Kara's models) and Higgsfield, with its own models Soul 2, Soul Cinema and Soul. Kara now has 13 providers.
- Twenty-three other new models: Muse Image, Krea 2, Krea 2 Large and Medium, Recraft V2, V3, V4, V4 Pro, 4.1 Flash, 4.1 Utility and Utility Pro, Grok Imagine, Grok Imagine Pro and Quality, FLUX 1 dev, FLUX 1.1 Pro Ultra, FLUX Kontext Pro and Max, FLUX 2 Klein 9B and 4B, Soul 2, Soul Cinema and Soul. Many models already there can now run at more providers.
- Installed version: add your own models by pasting the address of a fal, Replicate, WaveSpeed, Black Forest Labs or Comfy Router model page. A test image becomes its preview, with its time and price.
- Models window: a menu by maker, with logos, next to the provider menu.
- Export or import your keys: in "Balance and keys", a file locked with a password, to take your keys to another computer. Online, the page locks and opens the file itself: neither the keys nor the password reach the server.
- The total balance is back, at the top of "Balance and keys": every balance in dollars. You choose which providers it counts.
- A short safety tip under the key field: spending limits at each provider, and what to do on a shared computer.
- Some providers have a "Create an account" button. It says "referral link": Kara's author may earn a commission.

### Changed
- Models window: the filters stay in place and only the models scroll.
- ComfyUI on your own machine: the panel no longer singles out Z-Image Turbo, and the Hugging Face steps are one per line.
- The online version also counts clicks on referral links, with the provider's name and nothing else about you.

### Fixed
- A Hugging Face token containing the letter "s" was refused as "does not look right".
- Gallery, grouped by batch: single images are no longer squashed into thin strips.
- ImagineArt: valid API keys are accepted.

## v1.5.0 (7 December 2026)

### New
- Six more providers, each with your own key: WaveSpeed, Replicate, Black Forest Labs, ImagineArt, ToAPIs and AceDataCloud. Kara now has 11 providers.
- Midjourney V8.2, through AceDataCloud, marked as unofficial access (Midjourney has no API and its terms forbid reselling it): text only, four images at once.
- Twenty-one more models, 49 in all: Midjourney V8.2, Seedream 5.5, 4.5 and 4, FLUX 3.1, FLUX 2 Flex, FLUX 2 Turbo, FLUX 1.1 Pro, Kling Image 4.0, MiniMax H3 Image, Grok Imagine 2.0, Ideogram 4.6 and 4, Recraft 4.1 Pro and 4.1, MAI-Image 2.7, Magnific One, Mystic, ImagineArt 2.0, 1.5 Pro and 1.5. Many models already there can now run at more providers.
- The balance can now be read for Comfy Router, and for Magnific when the key allows it.

### Changed
- Models and providers now open in two large windows. "Balance and keys" replaces "Keys".

## v1.4.3 (7 November 2026)

### New
- Two new models: GPT Image 2.6 Flare and GPT Image 2.6 Sunburst, with your own KIE or fal key, on your own machine and in the online version. Kara now has 28 models. Their prices in the models window are estimates for now: both providers bill by the token, at the same rates as GPT Image 2.5.

## v1.4.2 (4 November 2026)

### New
- The face editor can export its drawing. "Download PNG" saves the drawing as shown (front or profile, anatomy plate or avatar). Thanks to Anurag Dubey for this one (#23, closes #22). A right click on the drawing offers Download and Copy image, like on a generated image.
- "Export pack" in the face editor: a small form asks which drawings to export (avatar, anatomy plate, anatomy plate with guide lines), then one zip is made with a folder for each choice. A folder holds the front and side drawings (blurred, as Kara sends them to the models), three ready prompts (front face, side face, both side by side) that ask for the face only, with the image format written on top, and the same drawings sharp in a sub folder. A README explains it all. This is for using the face outside Kara, in another image tool. Image models follow such a drawing only loosely: the words of the prompt count much more.
- A "Guide lines" check box on the anatomy plate hides the dashed construction lines and the A B C marks.
- Right click on an image, then Download: Chrome and Edge now open a "Save as" window, to choose the folder and rename the file (other browsers keep the plain download).

### Changed
- In the face editor, the side view now looks to the right of the image, like every side view in Kara (its points follow). The A B C marks sit on the left of the lines, in both views.

### Fixed
- In the face editor's side view, a very short, scooped, drooping nose no longer sinks into the face: the tip always juts out a little and the bridge stays in front of the forehead line.

### Under the hood
- One more automatic check, for the face-only prompts of the export pack.

## v1.4.1 (3 November 2026)

### New
- About has a "Watch the demo" button: the 74-second video plays right there, loaded from YouTube only when you click, so nothing is requested from YouTube just by opening the window. Closing the window stops the video.

## v1.4.0 (3 November 2026)

### New
- The menu column can be resized: drag the handle between the menus and the image (double-click it to go back to the usual width, or use the arrow keys). Its round button moves the menus to the right of the image, or back to the left. Both choices are remembered. Thanks to Anurag Dubey for this first contribution (#20).
- About lists the people who contributed to Kara: a small avatar each, their name on hover, their GitHub page on click.
- In the models window, only the list of models scrolls, on a slightly darker ground: the search, providers and filters stay on top and the description line at the bottom.

### Fixed
- The green title of a menu panel ("// Model") stays at the top when the panel scrolls.
- Tooltips now show inside windows such as About and Keys.
- In the bottom bar, a menu that opened a colour picker stays open, and no other menu opens on hover meanwhile.
- In About, "Send feedback" has the same size as the buttons beside it.
- The empty image window says on which side the menus are.
- With the Tab key, the green focus ring in the menus is no longer cut off on one side, and follows their round corners.

### Under the hood
- The choices saved in the browser are renamed from `cd-` (Character Designer, the old name) to `kara-`. They are moved once when the page opens: nobody loses their settings. Session files exported before still import.

## v1.3.0 (1 November 2026)

### New
- Kara is an MCP server (`mcp.js`, no dependency): Claude can list the menus, set them, see the prompt and generate a character (tools `kara_menus`, `kara_status`, `kara_prompt`, `kara_apply`, `kara_generate`, `kara_result`).
- Claude can drive the open Kara window: it sets the menus and presses Generate, and the image lands in the app's history and gallery.
- Paid generations never start at once from Claude: a quote with the price comes first, then your yes. The real cost is reported for KIE and fal.
- Claude Desktop extension `Kara.mcpb`, attached to every release and offered by the MCP button in the app, with the command and settings to copy.
- Phones and tablets: icons only, one row of tools on iPad, a fixed Generate bar, menus kept inside the screen.
- Balance menu in the top bar: the provider running the model, its balance, and the others on click.
- Every menu panel starts with a green "// Name" title.

## v1.2.0 (1 November 2026)

### New
- Links to top up your credits with each provider.
- A prompt too long for the model is cut at the last full sentence that fits, and the app says so.
- The images of one click form a film strip.
- Right click on an image: download it or copy it.
- Icons for the buttons under the image, the version number in About.
- An image made with other settings than the current menus fades slightly, and Generate glows.

### Fixed
- Undo, Redo and the history of steps.

## v1.1.0 (31 October 2026)

### New
- Models window: one box per model with its price and render time, search, sort by price or time, open weights or API only, the models a provider does not have hidden unless "Show all", dollars or credits.
- New models: Qwen-Image 3 and 3 Pro, FLUX 2 Pro and Max, Krea 2 Turbo, Z-Image Base, HiDream-I1, FLUX.2 dev.
- Your own machine: install a model in one click with its size (MOSS, Qwen-Image 2.1, Z-Image Base, HiDream, FLUX 3 Klein with a Hugging Face token), pause and resume, delete to free disk space.
- Eyebrows: unibrow as a tick box, Length, Height, Spacing and Tail sliders, symmetric points in the face editor, eyebrow colour inside the Eyebrows menu.
- Preview card for shared links, new app icon, guide for contributors (CONTRIBUTING.md), tests run on every pull request.

### Fixed
- Generate glows again after a setting change, app-styled confirmation boxes, height in metres by default, the open menu kept when switching language, the models window no longer closes when a group folds.

## v1.0.0 (30 October 2026)

First public version.
- Design a character sheet from simple menus, without writing a prompt: identity, body, face (with a face editor, front and profile), hair, expression (Plutchik wheel), outfit, accessories, look and background.
- Ten sheet layouts: front, back and face, turnaround, three quarters, profile, face from three angles...
- Start from one or more images of a character, or take inspiration from them; reference images for outfit, accessories and style.
- Generate for free on your own machine with ComfyUI (Z-Image Turbo, with the face drawing as a guide through ControlNet), or with your own API key on Comfy Router, KIE, fal or Magnific.
- History with undo, gallery with favourites, session export as a single HTML file.
- English and French, a step-by-step guide for beginners, installers for Windows and macOS.
