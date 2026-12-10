# Kara: a visual character designer

https://github.com/user-attachments/assets/e732a8ad-7a76-491e-ba98-7c062a5a6c11

**▶ [Watch the 74 second demo on YouTube](https://youtu.be/sbWnhC0Yd08)** (full quality)

### Featured on

<a href="https://origintech.live/products/kara" target="_blank"><img src="docs/featured-origintech.svg" alt="Kara, featured on Origin Tech" width="170" height="44"></a>
<a href="https://shaike.ai/ai-tool/kara/" target="_blank"><img src="docs/featured-shaike.svg" alt="Kara, featured on Shaike" width="170" height="44"></a>

**Design a character with pictures and menus.** Kara is an open source visual character designer: pick a gender, an age, a face, a hairstyle, an outfit, an expression, and it writes the prompt, sends it to the image model you choose, and gives you a clean character sheet (front and back full body plus a face close-up, or nine other layouts) ready for a game, a comic, a film or a pitch.

It runs on **your own ComfyUI** for free, on **Comfy Router** with your Comfy key, or through another API provider with your own key. No account, no subscription, nothing stored on a server.

![Kara: menus on the left, a character sheet generated with Seedream 5.5 on the right](docs/kara-sheet.jpg)

- **Menus, not prompts.** Every choice has a picture. Identity, body, face, hair (28 hairstyles), outfit, accessories, expression (a Plutchik emotion wheel), look and background: each menu adds its own words to the prompt, and you can always type your own. A search box (Ctrl+K) finds any setting.
- **A real face editor.** A live drawing of the face, front or profile, as an anatomy plate or a flat avatar. Drag the points (face width and length, jaw, forehead, brows, eye spacing, size and tilt, nose, mouth and lips, ears, chin): the sliders and the prompt follow, and the sentences sent to the model are shown under the drawing.
- **10 sheet layouts, 8 looks.** Front, back and face; three-quarter portrait plus full body; turnaround; face from three angles; portrait or full body alone, front, three-quarter or profile. Photoreal, cinematic, illustration, stylized 3D, anime, comics, oil painting or watercolor.
- **Your references.** Drop one or several pictures of a character to get its sheet, or use pictures only for the outfit, the accessories or the visual style. Kara counts every image it will send and greys out the ones a model cannot take.
- **74 models, 13 providers, prices and times up front.** The model window shows every model at once, or those of one provider, with the price and the usual render time of each model, sorts by price or time, filters by maker or by reference images, switches between the online providers and your own machine, and finds a model by name. In the installed app you can add models of your own from a fal, Replicate, WaveSpeed, Black Forest Labs or Comfy Router page. On your own machine, a model's files install with one click (its size shown first, pausable), and delete just as easily. The menu at the top right shows the balance of each provider you have a key for.
- **Made for iteration.** Named history with undo and redo, batches of up to 4 images, seed control, a gallery with favourites and batches, a full screen viewer with zoom and minimap, and a one-file export of the whole session (images included).
- **Bilingual** (English and French), works on desktop, tablet and phone.

![The models window: every model with its price and render time, online or local, filtered by maker or provider](docs/kara-models.jpg)

## Built on the Comfy Developer Platform

Kara is a real app, not a workflow export: a small Node.js server and a plain HTML, CSS and JavaScript page, with **zero npm dependencies** and no build step. It uses two parts of Comfy:

- **ComfyUI's API on your own machine** (open weights, free): the workflows below.
- **Comfy Router** (`api.comfy.org/v2/models`): one Comfy API key for Nano Banana, GPT Image, Seedream 5, FLUX 3, Krea 3 and Ideogram 4.5, paid in Comfy credits. Kara queues each request, follows its status and brings the image back (`lib/router.js`).

On your own machine, Kara talks to ComfyUI through its API: it loads a workflow in API format from `workflows/`, finds the prompt, seed, size and image nodes by what they are (not by number), fills them in, uploads your reference images, queues the job and brings the image back. The workflows are the official ComfyUI templates, untouched:

| Model | Workflow | With reference images |
| --- | --- | --- |
| Z-Image Turbo | `zimage_turbo_t2i.api.json` | Face drawing as a ControlNet guide: `zimage_turbo_guide.api.json` (Z-Image Turbo Fun Union ControlNet) |
| FLUX 3 Klein | `flux3_klein_t2i.api.json` | `flux3_klein_edit.api.json`, up to 10 images |
| Qwen-Image 2.1 | `qwen_image_2_1_t2i.api.json` | `qwen_image_2_1_edit.api.json`, up to 10 images |
| MOSS-Image | `moss_image_t2i.api.json` | text only |

Drop any other text-to-image workflow exported with **Workflow > Export (API)** into `workflows/` and Kara can use it.

With an API model, the face drawing is sent as a reference image instead, so the face editor steers every model that takes images.

## Download

Kara itself needs no setup: each file carries its own Node.js and opens Kara in a window of its own. To generate images on your own machine you also need ComfyUI; otherwise just add a provider key.

- **Windows:** [Kara-Setup.exe](https://github.com/DashDashDesign/Kara/releases/latest/download/Kara-Setup.exe). No admin rights needed; it adds Kara to the Start menu and the desktop. It is not signed yet, so Windows SmartScreen warns: click **More info**, then **Run anyway**.
- **macOS:** [Kara.dmg](https://github.com/DashDashDesign/Kara/releases/latest/download/Kara.dmg) (Apple Silicon and Intel). Drag Kara to Applications. It is not signed by Apple: the first time, right-click Kara and choose **Open**, or allow it in **System Settings > Privacy & Security**. The Mac version is built and checked by GitHub Actions on a Mac runner, but has not been tried on a real Mac yet.

Kara opens in Chrome or Edge as an app window when one is installed, else in your default browser.

## Install in one line

Windows (PowerShell):

```
irm https://raw.githubusercontent.com/DashDashDesign/Kara/main/install.ps1 | iex
```

macOS or Linux (Terminal):

```
curl -fsSL https://raw.githubusercontent.com/DashDashDesign/Kara/main/install.sh | sh
```

The script checks Node.js 18+ (on Windows it installs it with winget if needed), downloads the latest version, keeps your settings and keys, and opens Kara at http://localhost:3210. Windows also gets a desktop shortcut. To update later: **About > Update** in the app.

Or by hand: clone this repository, then `npm start` (or double-click `start.bat` on Windows).

## Run the models

Open **Balance and keys** at the top right of the app. Each provider has its page; a key is saved in a local `.env` file and never sent back to the page.

| Provider | What you need | Models |
| --- | --- | --- |
| **Your own machine** (ComfyUI) | ComfyUI running on `http://127.0.0.1:8188` (the address can be changed there) and an NVIDIA GPU. The **Install the model** button downloads the Z-Image Turbo files (and its ControlNet) into your ComfyUI folders. | Z-Image Turbo, FLUX 3 Klein, FLUX 2 Klein 4B and 9B, FLUX.2 dev (very heavy, not recommended), Krea 2 Turbo and Raw, Qwen-Image 2.1, MOSS-Image, HiDream-I1, Z-Image Base. Free. |
| **Comfy Router** | A Comfy API key (platform.comfy.org) and Comfy credits, no subscription | Nano Banana (Pro, 2.1, 2, 2 Lite, first version), GPT Image 2, 2.5 and 2.6 (Flare and Sunburst), Seedream 5.5 and 5 (Pro, Lite, Flash), FLUX 3.1 and 3, Kling Image 4.0, MiniMax H3 Image, Grok Imagine 2.0, Recraft 4.1 Pro, Krea 3, Ideogram 4.6 and 4.5, Seedream 4.5 and 4, Ideogram 4, Recraft V2, V3, V4, V4 Pro and 4.1 (all kinds), Krea 2 (three sizes), Grok Imagine (Pro, Quality) |
| **KIE** (kie.ai) | An API key | Nano Banana (Pro, 3, 2.1, 2, 2 Lite, first version), GPT Image 2, 2.5 and 2.6 (Flare and Sunburst), Seedream 5.5 and 5 (Pro, Lite, Flash), Kling Image 4.0, MiniMax H3 Image, Grok Imagine 2.0, Qwen-Image 3, 3 Pro and 2.1, FLUX 3 Klein, FLUX 2 Pro, Z-Image Turbo |
| **fal** (fal.ai) | An API key | Nano Banana (all six), GPT Image 2, 2.5 and 2.6 (Flare and Sunburst), Seedream 5.5 and 5 (all three), FLUX 3.1, 3 and 3 Klein, Kling Image 4.0, MiniMax H3 Image, Grok Imagine 2.0, Recraft 4.1 Pro, MAI-Image 2.7, Krea 3, Ideogram 4.6 and 4.5, MOSS-Image, Z-Image Turbo, Muse Image, Krea 2 Large and Medium, Recraft V3, V4, V4 Pro, 4.1 Flash and Utility, Grok Imagine, FLUX 1 dev, 1.1 Pro Ultra, Kontext Pro and Max, FLUX 2 Klein 9B and 4B |
| **Magnific** | An API key | Nano Banana (Pro, 2.1, 2, first version), GPT Image 2, 2.5 Flare and 2.5 Sunburst, Seedream 5 Pro and Lite, Magnific One, Mystic, Qwen-Image 3 and 3 Pro, FLUX 2 Pro, Flex and Turbo, FLUX 1.1 Pro, Seedream 4.5 and 4, Recraft 4.1 and 4.1 Pro, Ideogram 4.5 and 4, Z-Image Turbo |
| **WaveSpeed** | An API key | Z-Image Turbo, MOSS-Image, Z-Image Base, HiDream-I1, FLUX.2 dev, Qwen-Image 2.1, FLUX 3, FLUX 2 Pro, FLUX 2 Max, FLUX 3 Klein, Qwen-Image 3, Qwen-Image 3 Pro, Nano Banana Pro, Nano Banana 3, Nano Banana 2.1, Nano Banana 2, Nano Banana 2 Lite, Nano Banana, GPT Image 2, GPT Image 2.5 Flare, GPT Image 2.5 Sunburst, GPT Image 2.6 Flare, GPT Image 2.6 Sunburst, Seedream 5 Pro, Seedream 5 Lite, Seedream 5 Flash, Krea 3, Krea 2 Turbo, Ideogram 4.5, Seedream 5.5, FLUX 3.1, Kling Image 4.0, MiniMax H3 Image, Ideogram 4.6, Grok Imagine 2.0, Recraft 4.1 Pro, MAI-Image 2.7, Muse Image |
| **Replicate** | An API token | Z-Image Turbo, Z-Image Base, FLUX.2 dev, FLUX 3, FLUX 2 Pro, FLUX 2 Max, Nano Banana Pro, Nano Banana 3, Nano Banana 2.1, Nano Banana 2, Nano Banana 2 Lite, Nano Banana, GPT Image 2, GPT Image 2.5 Flare, GPT Image 2.5 Sunburst, GPT Image 2.6 Flare, GPT Image 2.6 Sunburst, Seedream 5 Pro, Seedream 5 Lite, Krea 3, Kling Image 4.0, Grok Imagine 2.0, Recraft 4.1 Pro |
| **Black Forest Labs** | An API key | FLUX 3.1, 3, 3 Klein, 2 Pro and 2 Max, 2 Flex, 2 Klein 9B and 4B, FLUX 1 dev, 1.1 Pro, 1.1 Pro Ultra, Kontext Pro and Max |
| **ImagineArt** | An API key | Z-Image Turbo, ImagineArt 2.0, ImagineArt 1.5 Pro, ImagineArt 1.5 (text only) |
| **ToAPIs** | An API key | Nano Banana (Pro, 2.1, 2, first version), GPT Image 2, 2.5 and 2.6 (Flare and Sunburst), Qwen-Image 3 and 3 Pro, FLUX 2 Pro and Flex, Seedream 5.5, 5 Pro, 5 Lite, 4.5 and 4, Kling Image 4.0, MiniMax H3 Image, Grok Imagine 2.0 |
| **AceDataCloud** | An API key | Midjourney V8.2 (unofficial access, see below), Nano Banana (Pro, 2.1, 2, 2 Lite, first version), GPT Image 2, 2.5 and 2.6 (Flare and Sunburst), Seedream 5.5, 5 Pro, 5 Flash, 5 Lite, 4.5 and 4, FLUX 2 Pro, Flex and Max (text only), Qwen-Image 3 and 3 Pro (text only) |
| **OpenRouter** | An API key | 40 of Kara's models: Nano Banana, GPT Image, Seedream, FLUX, Qwen-Image 3, Recraft, Krea 2, Grok Imagine 2.0, MiniMax H3 Image, MAI-Image 2.7, Muse Image |
| **Higgsfield** | An API key (id and secret) | Soul 2 (one reference image), Soul Cinema, Soul, Seedream 5 Pro, Kling Image 4.0, Ideogram 4, Grok Imagine 2.0, Recraft 4.1, Qwen-Image 3, Z-Image Turbo |

When a model exists at several providers, Kara uses the first one you have a key for and remembers your choice per model. Every image keeps the name of the provider that made it.

**About Midjourney:** Midjourney has no official API, and its terms of service forbid automated tools and reselling access. AceDataCloud offers it anyway, through its own accounts. Kara lists it as unofficial: use it at your own risk, the rights on its images are uncertain, and it can stop working at any time. Kara is not affiliated with Midjourney.

Models with open weights are marked **Open** in the model window, the others **API**. Each model keeps its own license; this repository contains no model.

**Referral links:** in "Balance and keys", a "Create an account" button marked as a referral link may earn Kara's author a commission. It changes nothing in how Kara works.

## Online version

Kara also runs as a Cloudflare Worker: https://kara.dashdash.design

Bring your own key (any provider except your own machine): it is kept in your browser, sent with each request and never stored on the server. Images are served through signed links only.

To deploy your own copy: `npx wrangler deploy` (see `wrangler.jsonc`). Nothing is installed in this folder; `npx` fetches Wrangler on demand.

## How it works

```
page (public/)  ->  server.js  ->  ComfyUI on your own machine, Comfy Router, or one of the API providers
```

- `data/options.json`: every menu, in English and French, with the words each choice adds to the prompt and the slider positions of the face.
- `data/presets.json`: the starting characters (Inspirations).
- `data/models.json`: the models, what each provider offers (sizes, ratios, reference images, price).
- `lib/prompt.js`: builds the prompt from the choices, numbers the reference images in the order they are sent.
- `lib/comfy.js`: talks to ComfyUI and Comfy Cloud, fills the workflow, uploads images. `lib/router.js`: Comfy Router. `lib/kie.js`, `lib/fal.js`, `lib/magnific.js`, `lib/providers.js` (the others): the API providers.
- `worker/index.js`: the same API for Cloudflare.
- `public/`: the interface. The thumbnails were made once with image models, so the menus show a picture of each choice (grey mannequins, so the pictures never suggest a gender or a face).

## Use Kara from an AI agent (MCP)

Kara also speaks MCP, so Claude or any other agent can pick the menus and generate characters for you. It is one file, `mcp.js`, with no dependency, and your keys stay in Kara's `.env`.

In the app, the **MCP** button (top right) explains all this and gives the file and the lines to copy.

**Claude Desktop (the chat): double-click one file.** Click the **MCP** button in Kara and download `Kara.mcpb` (it is also on the latest [release](https://github.com/DashDashDesign/Kara/releases/latest)), double-click it, then click Install in Claude Desktop. Kara starts by itself when Claude needs it (if you already run Kara, that one is used, with its keys). Start ComfyUI first to generate on your own machine. Then ask, for example: "With the Kara extension, generate a 50 year old pirate as a front and back sheet."

**Claude Code:** `claude mcp add kara -- node /path/to/Kara/mcp.js`

**Another agent that takes an MCP config:**

```json
{ "mcpServers": { "kara": { "command": "node", "args": ["/path/to/Kara/mcp.js"] } } }
```

Tools: `kara_menus` (every menu and its choices), `kara_status` (models and keys), `kara_prompt` (the prompt, free), `kara_apply` (sets the menus in the open Kara window, so you see the choices appear), `kara_generate` (the image, also saved in `~/kara/mcp`). When a Kara window is open, the agent drives it: the menus are set there, the image is made by its own Generate button, and it lands in its history and gallery, shown large. Without a window, the server makes the image alone. This channel only exists on your own machine (never in the online version). On your own machine it is free. A paid provider (KIE, fal, Magnific, Comfy Router) never starts at once, even if you named it: Kara first gives the agent a quote (provider, model, price) to show you, and only generates after you have said yes. When it is done, the real cost is reported for KIE and fal.

To build the extension yourself: `npm run mcpb` (writes `dist/Kara.mcpb`).

## For developers

```
npm test
```

Runs the whole app against fake ComfyUI and API servers (about 90 checks): no key and no GPU needed. `npm run mock` starts only the fake ComfyUI, to try the interface without a GPU.

## License

MIT, see [LICENSE](LICENSE). Made by [Dash Dash](https://dashdash.design).
