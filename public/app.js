'use strict';
// Kara (character designer) front end. Plain JavaScript, no framework, no build step.
(() => {
  const $ = (id) => document.getElementById(id);

  // The saved choices used to start with "cd-" (Character Designer, the old name): they move to "kara-" once,
  // before anything reads them, so nobody loses their settings.
  for (const name of ['localStorage', 'sessionStorage']) {
    try {
      const box = window[name];
      for (const key of Object.keys(box)) {
        if (!key.startsWith('cd-')) continue;
        const next = `kara-${key.slice(3)}`;
        if (box.getItem(next) === null) box.setItem(next, box.getItem(key));
        box.removeItem(key);
      }
    } catch (err) {
      /* storage can be blocked, the page still works */
    }
  }

  const STR = {
    en: {
      lede: 'Ready-made characters to start from. Your current settings stay one click away with Undo.',
      startFrom: 'Inspirations',
      random: 'Random',
      randomTitle: 'A character picked at random (the settings at the bottom stay as they are)',
      undo: 'Undo',
      redo: 'Redo',
      sideToRight: 'Move the menus to the right',
      sideToLeft: 'Move the menus to the left',
      sideResize: 'Drag to widen or narrow the menus (double-click: back to the usual width)',
      steps: 'History',
      start: 'Start',
      resumed: 'Settings from last visit',
      edit: 'Edit',
      cleared: 'cleared',
      reuse: 'Reuse these settings',
      deleteCard: 'Delete',
      layout: 'Layout',
      layouts: { auto: 'Auto', side: 'Side by side', top: 'Image on top' },
      session: 'Session',
      exportSession: 'Export the session (.html)',
      importSession: 'Import a session',
      clearSession: 'Clear the session',
      sessionNote: 'Your images, prompts and settings are kept in this browser. The export is one .html file: it opens anywhere and can be imported back here.',
      confirmClear: 'Delete every image of this session from this browser? Export it first if you want to keep it.',
      confirmDelete: 'Delete this image from the session?',
      emptySession: 'Nothing to export yet.',
      badFile: 'This file is not a Kara session.',
      imported: 'images imported',
      exportTitle: 'Kara session',
      exportSub: 'Exported from Kara, open source character designer, MIT license.',
      extraLabel: '// Extra details',
      extraPlaceholder: 'e.g. a red scarf, a tired look, rain on the jacket',
      extraShort: 'Details',
      extraEmpty: 'Add…',
      seedLabel: '// Seed',
      seedName: 'Seed',
      lock: 'Keep this seed',
      generate: 'Generate',
      generating: 'Generating',
      cancel: 'Cancel',
      deleteWord: 'Delete',
      download: 'Download',
      prompt: '// Prompt sent to the model',
      promptBtn: 'Prompt',
      copy: 'Copy',
      copied: 'Copied',
      waiting: '// Your character will appear here',
      waitingHint: 'Make your choices on the left, then click Generate.',
      waitingHintRight: 'Make your choices on the right, then click Generate.',
      queued: '// Waiting in the {p} queue',
      running: '// Generating',
      failed: 'The generation failed.',
      timeout: 'This is taking too long. Check ComfyUI, then try again.',
      noImage: 'ComfyUI finished but returned no image.',
      comfyOn: 'ComfyUI connected',
      comfyOff: 'ComfyUI not reachable',
      comfyHelp: 'Start ComfyUI first, then reload this page. Expected at',
      cloudOn: 'Comfy Cloud connected',
      cloudOff: 'Comfy Cloud not available',
      cloudHelp_nokey: 'No Comfy Cloud key found. Put COMFY_CLOUD_API_KEY in the .env file, then restart the app.',
      cloudHelp_badkey: 'Comfy Cloud refused the key. Check COMFY_CLOUD_API_KEY in the .env file.',
      cloudHelp_credits: 'Not enough Comfy Cloud credits.',
      cloudHelp_nosub: 'Comfy Cloud needs an active paid plan to use the API.',
      cloudHelp_unreachable: 'Cannot reach Comfy Cloud. Check your internet connection.',
      cloudHelp_http: 'Comfy Cloud returned an unexpected error. Try again in a moment.',
      magnificOn: 'Magnific connected',
      magnificOff: 'Magnific not available',
      magnificHelp_nokey: 'No Magnific key found. Put MAGNIFIC_API_KEY in the .env file, then restart the app.',
      magnificHelp_badkey: 'Magnific refused the key. Check MAGNIFIC_API_KEY in the .env file.',
      magnificHelp_unreachable: 'Cannot reach Magnific. Check your internet connection.',
      magnificHelp_http: 'Magnific returned an unexpected error. Try again in a moment.',
      max: 'max',
      customPlaceholder: 'Or describe it yourself',
      pickColor: 'Pick a colour',
      resetColor: 'Back to the choice above (no custom colour)',
      agePlaceholder: 'Or an age',
      years: 'years',
      heightPick: 'Or slide to set a height',
      addOutfitRefs: 'Add outfit images (top, bottom, shoes...)',
      addAccessoryRefs: 'Add accessory images',
      addLookRefs: 'Add style images (the look to imitate)',
      wheelHint: 'Mild inside, intense outside',
      zoomHint: 'Click to zoom',
      viewerHint: 'Scroll or pinch to zoom, drag to move, double-click for actual size.',
      fit: 'Fit',
      about: 'About',
      versionWord: 'version',
      aboutText: 'Kara is an open-source character designer. Build a character from simple menus, add reference images if you like, and get a clean character sheet from the image model of your choice: on your own computer through ComfyUI, or online through Comfy Router, KIE, fal or Magnific with your own key.',
      aboutBy: 'Made by',
      aboutContrib: 'Contributors: ',
      aboutContribAll: 'all on GitHub',
      budgetLabel: 'Balance and keys',
      budgetTip: 'Your image providers: what is left with each one, and your keys.',
      modelsTitle: 'Models',
      filterType: 'Show only',
      filterMaker: 'Maker',
      mine: 'Imported',
      makerAll: 'All makers',
      makerClear: 'Show all makers',
      weightsRefs: 'Accepts reference images',
      onlyBadge: 'Only',
      onlyTip: 'In Kara, only {p} has this model',
      provAll: 'All',
      provWindow: 'Providers',
      provGroupReady: 'Ready',
      totalLabel: 'Total balance',
      totalPick: 'Click a provider to leave it out of the total, or to count it again.',
      totalCounted: 'Counted: {list}.',
      totalEstimated: 'The credits of {list} are turned into dollars, hence the ≈.',
      totalExact: 'Exact amount, as given by each provider.',
      totalMissing: 'Not counted (balance unknown): {list}.',
      provGroupAdd: 'To add',
      provFind: 'Search a provider...',
      provCount: '{n} models',
      provCount1: '1 model',
      provModels: 'See its models',
      provBack: 'All providers',
      provNone: 'No provider matches.',
      provSetUp: 'set up',
      keySavedShort: 'key saved',
      provReady: '{p}: ready.',
      provDown: '{p}: not answering.',
      provBalance: 'Left: {m}.',
      provFree: 'Free.',
      aboutLicense: 'MIT license: free to use, change and share.',
      aboutFeatured: 'Featured on',
      mcpBtn: 'MCP',
      mcpTip: 'Use Kara from Claude or another AI agent',
      mcpTitle: 'Connect Kara to Claude',
      mcpIntro: 'With MCP, Claude (or another AI agent) can use Kara for you: you describe the character in the chat, Claude sets the menus in this window and makes the image, which then shows here.',
      mcpDesktop: 'Claude Desktop (the chat)',
      mcpStep1: '1. Download the Kara extension.',
      mcpDownload: 'Download Kara.mcpb',
      mcpStep2: '2. Double-click the file you downloaded, then click Install in Claude.',
      mcpStep3: '3. Start a new conversation and ask, for example: "With Kara, make a 50 year old pirate as a front and back sheet." Keep this window open.',
      mcpCode: 'Claude Code (the terminal)',
      mcpOther: 'Another agent that takes an MCP configuration',
      mcpCopy: 'Copy',
      mcpFree: 'On your own machine, images are free. A paid provider (KIE, fal, Magnific, Comfy Router) never starts without a quote with its price and your yes in the chat. ComfyUI must be running to make images on your own machine.',
      aboutRepo: 'Code on GitHub',
      aboutDemo: 'Watch the demo (1 min 14)',
      aboutDemoNote: 'Loads the video from YouTube only when you click.',
      aboutFeedback: 'Send feedback',
      aboutFeedbackNote: 'Opens a new issue on GitHub (a free GitHub account is needed).',
      updTitle: 'Updates',
      updChecking: 'Looking for a new version…',
      updUpToDate: 'This is the latest version.',
      updAvailable: 'A new version is available ({d}).',
      updUnknown: 'Version of this copy unknown: updating installs the latest one.',
      updError: 'Could not reach GitHub: {e}',
      updBtn: 'Update',
      updBusy: 'Updating…',
      updDone: 'Updated. Restart Kara to use the new version.',
      updRestart: 'Restart Kara',
      updRestarting: 'Restarting…',
      updFailed: 'The update failed: {e}',
      aboutSite: 'Website',
      info: 'Image details',
      infoModel: 'Model',
      infoProvider: 'Provider',
      infoFormat: 'Format',
      infoSeed: 'Seed',
      infoMade: 'Made',
      infoTime: 'Render time',
      infoRefs: 'Reference images',
      infoNoRefs: 'None',
      infoRefsOld: 'Not kept (image made before this was recorded)',
      infoPrompt: 'Full prompt',
      refKinds: { main: 'Start', guide: 'Face drawing', outfit: 'Outfit', accessories: 'Accessories', look: 'Style' },
      refModes: { sheet: 'sheet of this character', inspire: 'inspired by it' },
      payeeTip: 'These images are made and billed by {p}.',
      payeeFree: 'These images are made on your own machine, for free.',
      localSetupDone: 'ComfyUI is installed and running: ready to use',
      localSetupOff: 'ComfyUI is installed',
      localOffNow: 'ComfyUI is installed but not running. Start it, then reopen this panel.',
      localSetupTodo: 'ComfyUI is not installed yet',
      localSteps: ['Install ComfyUI Desktop (free) from {link}, then start it.', 'Leave it open in the background: the dot at the top turns green.', 'Open the Model window, choose "Your machine" and click "Install" on the model you want: its size is shown, once only.'],
      localNoComfy: 'ComfyUI does not answer at this address. Start it, then reopen this panel.',
      localReady: 'Z-Image Turbo is installed in ComfyUI. You can generate for free.',
      localMissing: 'Files missing for Z-Image Turbo:',
      installModel: 'Install Z-Image Turbo ({gb} GB)',
      installing: 'Downloading',
      installDone: 'Installation finished.',
      installError: 'Installation failed: ',
      comfyDirLabel: 'ComfyUI folder (only if asked)',
      hfLabel: 'Hugging Face token (only for models that ask you to accept a licence)',
      hfHelp: ['Create a free account on huggingface.co.', 'Open the model page and accept its licence (one click).', 'Create a "read" token with the link below, paste it here, then Save. Kara then downloads the model for you.'],
      hfLink: 'Create a Hugging Face token',
      hfSaved: 'A token is saved. Type a new one to replace it.',
      comfyDirAsk: 'ComfyUI does not say where its folders are: give the ComfyUI folder below, then Save.',
      noModelLocal: 'This model is not installed in ComfyUI. Open the Model window, choose "Your machine", then click "Install" on its card.',
      batch: 'Images per click',
      groupBatches: 'Group by batch',
      batchOf: 'Batch of',
      groupHint: 'Images made in one click stay together. Ungroup to reorder.',
      hexPlaceholder: 'Hex code, e.g. #3FA068',
      gallery: 'Gallery',
      galleryAll: 'All',
      galleryFav: 'Favourites',
      galleryHint: 'Drag to reorder. Click an image to open it.',
      galleryEmpty: 'No image here yet.',
      close: 'Close',
      trimmedNote: '{model} takes {max} characters at most and your description has {from}: it was cut at the last full sentence, so the final details were ignored.',
      copyImage: 'Copy image',
      copyFailed: 'Copy not possible here',
      fav: 'Favourite',
      refsTitle: '// Start from images',
      dropText: 'Drop one or more photos or drawings here (several views of the same character help), or click to choose',
      refSheet: 'Make the sheet of this character',
      refInspire: 'Use as inspiration',
      refNoModel: 'The selected model works from text only. Pick a model with the image badge (Qwen, FLUX 3 Klein, Nano Banana, Seedream) to use these images.',
      refSheetNote: 'Sheet mode: the character in your images is kept as is (face, hair, body, outfit) and laid out as a clean sheet. The menus about the person are left out; use Extra details for changes.',
      refInspireNote: 'Inspiration mode: the menus describe the character; your images only guide the look (style, outfit, colours, mood). The result is a new character, not a copy of the one in the images.',
      refMax: 'This model takes up to',
      refOver: 'This model takes {max} images in all and there are {total}: the {n} greyed ones will not be sent.',
      refImages: 'images',
      refBadFile: 'Only PNG, JPEG or WebP images.',
      needsRefsBadge: 'Needs an image',
      dockTitle: '// Settings',
      oddEyes: 'Odd eyes (two colours)',
      faceEditor: 'Face editor',
      viewFront: 'Front',
      viewProfile: 'Profile',
      searchPlaceholder: 'Find a setting (Ctrl+K)',
      tilesTitle: 'Size of the pictures in the menus',
      searchNone: 'Nothing found.',
      clearAll: 'Remove all',
      clearField: 'Clear',
      sameAsHair: 'Same colour as the hair',
      hairLink: 'Choose the hair colour',
      topUp: 'Add credits',
      accountConnect: 'Connect my ImagineArt account',
      accountOn: '✅ Account connected',
      accountOnTip: 'Click to disconnect your ImagineArt account',
      accountWait: 'Waiting for the ImagineArt sign-in…',
      accountKeyLabel: 'API key (only used once the account is disconnected, 4 models)',
      onCredits: 'on your credits',
      viewBalance: 'View my {p} balance',
      manualSave: 'Save this amount',
      manualTitle: 'Keep track of my balance',
      manualReset: 'Forget this amount',
      manualPh: 'Amount',
      manualNote: "{p} does not let other apps read your balance, so Kara cannot show it by itself. Look at your balance on their site (green button above), then type it here once, in US dollars. From then on Kara takes off the price of each image you make (when the price is known), so the figure stays roughly right. It is an estimate: type it again whenever you want to correct it.",
      guide: 'Guide the image with this drawing',
      guideShort: 'Face drawing',
      layoutGuided: 'Portrait (locked)',
      layoutGuidedTip: 'The face drawing guides the image, so the layout is a portrait. Turn the face drawing off (bottom bar) to choose another layout.',
      layoutLockNote: 'Locked: the face drawing forces a portrait. To change the layout, turn off “Face drawing” in the bottom bar (the button that is blinking).',
      guideStateOn: 'On',
      guideStateOff: 'Off',
      guideStrength: 'Strength',
      guideLoose: 'Free',
      guideStrict: 'Strict',
      guideExplain: 'The drawing made in the Face editor steers the picture, so the face keeps its proportions (width, jaw, eyes, nose, mouth). A high strength follows the drawing closely; a low one leaves the model more freedom.',
      guideWhyLock: 'While it is on, the image is always a portrait (the drawing is a face), so the sheet layouts are locked.',
      compareGuide: 'Compare with the face drawing',
      guideOff: 'The drawing is only a help: the words of the menus make the face.',
      guideControl: 'On your own machine, the drawing steers the image (ControlNet): a head and shoulders portrait in its proportions.',
      guideRef: 'The drawing is sent with the prompt as a reference image for the face proportions.',
      guideNone: 'This model takes no image: only the words of the menus are used.',
      styleAvatar: 'Avatar',
      stylePlate: 'Anatomy plate',
      packButton: 'Export pack',
      packTip: 'A zip with the face drawings (front and profile, blurred and sharp) and the prompt, to use the face outside Kara',
      packNote: 'Image models follow the drawing only loosely: the words of the prompt count much more, so the face will not match the drawing exactly.',
      packDlgTitle: 'Which drawings do you want to export? Tick one or more.',
      packExport: 'Export',
      packLookAvatar: 'Avatar',
      packLookAvatarHint: 'Flat colours, no lines. The softest.',
      packLookPlate: 'Anatomy plate, no guide lines',
      packLookPlateHint: 'Ink lines on paper.',
      packLookLines: 'Anatomy plate, with guide lines',
      packLookLinesHint: 'Same, with the dashed construction lines and the A B C marks.',
      packReadme: "FACE PACK, made with Kara\n\nWhat it is: schematic drawings of the face (front and side) with prompts that ask for the face only, to use in another tool (Nano Banana, GPT Image, Seedream...).\n\nEach folder is one kind of drawing (the one you ticked when exporting):\n- avatar : flat colours, no lines. The softest, the least likely to be copied line by line.\n- plate : anatomy plate, ink lines on paper, without the dashed guide lines.\n- plate-with-guide-lines : the same with the dashed construction lines and the A B C marks.\n\nIn each folder:\n- face-front.png and face-profile.png : the drawings, blurred like Kara sends them to the models. Use these as reference images. The profile looks to the right of the image, like every side view in Kara.\n- prompt-front.txt, prompt-profile.txt, prompt-both.txt : the prompt for a face seen from the front, from the side, or both side by side. The top of each file says which image(s) to give, in which order, and the format of the image (indication only, it is not in the prompt).\n- sharp : the same drawings, sharp, for any other use.\n\nHow to use it: pick a folder, pick a prompt, give the tool the image(s) named at the top of the prompt (images first), then paste the prompt. The drawing only gives proportions: if the model copies its lines, try another folder. Models follow the drawing only loosely and the words of the prompt count much more, so the face will not match the drawing exactly.",
      packFront: 'Face, front view',
      packProfile: 'Face, side view',
      packBoth: 'Face, front and side views together',
      packUse: 'Reference image(s), in this order:',
      packFormat: 'Format in Kara (indication only, not in the prompt): {size} pixels, ratio {ratio}',
      feLines: 'Guide lines',
      feLinesTip: 'Show or hide the dashed construction lines and the A B C marks',
      faceHint: 'Drag the points on the face, or use the settings. Keys: V front or profile, S drawing style.',
      feViewKey: 'Front or profile (V key)',
      feStyleKey: 'Drawing style (S key)',
      feDone: 'Done',
      feWords: 'In the prompt',
      otherEye: 'Colour of the other eye',
      custom: 'Custom',
      exportList: 'Details',
      exportMedium: 'Medium',
      downloadAll: 'Download all',
      tiles_small: 'Small thumbnails',
      tiles_big: 'Large thumbnails',
      modelTiles_list: 'List (names and prices)',
      modelTiles_small: 'Small tiles',
      modelTiles_medium: 'Medium tiles',
      modelTiles_big: 'Large tiles',
      moneyTip: "Show prices and balances in dollars (≈: an estimate) or in the provider's credits",
      searchModel: 'Search a model...',
      installBtn: '↓ {gb} GB',
      installTipSize: 'Install: downloads {gb}\u00a0GB into your ComfyUI. A\u00a0download you stop continues where it stopped.',
      installStop: 'Click to pause the download (it continues where it stopped).',
      notLocal: 'not local',
      hfNeeded: 'This model asks you to accept its licence on Hugging Face: follow the three steps under "Hugging Face token" below.',
      installGatedTip: 'This model asks you to accept its licence on Hugging Face (free account). One click on the button, and Kara explains the three steps.',
      installTip: 'Downloads the missing files into your ComfyUI',
      noModelFound: 'No model matches.',
      weightsOpen: 'Open weights',
      weightsTip: "Open weights: you can download them. API only: they run on the provider's servers.",
      installedWord: 'installed',
      installedTip: 'Its files are already in your ComfyUI',
      removeTip: 'Delete this model from your ComfyUI (frees disk space)',
      removeConfirm: 'Delete {name} from your ComfyUI? This frees up to {gb} GB and cannot be undone (you can download it again). Files that another installed model needs are kept.',
      removedMsg: '{name} deleted: {gb} GB freed. Files shared with another model kept: {kept}.',
      sortBy: 'Sort by',
      sortNew: 'New',
      heavyConfirm: '{name} is very heavy: {gb} GB to download, and it needs a high-end graphics card. Install anyway?',
      whereOnline: 'Online',
      whereLocal: 'Local',
      sortDefault: 'A-Z',
      sortPrice: 'Price',
      sortTime: 'Time',
      pricePerImage: 'Price of one image with this provider',
      priceLater: 'price after 1 image',
      priceBy_token: 'Billed by the token: an estimate for one 1K image.',
      priceBy_gpu: 'Billed by compute time: an estimate from the usual render time.',
      priceBy_list: "From the provider's price list: the real price can differ a little.",
      timeLater: 'to measure',
      timeLaterTip: 'Depends on your machine: the time shows after your first image.',
      timeMeasured: 'Measured on your images',
      timeEstimate: 'Estimate',
      notWith: 'not at {p}',
      keyMissing: 'add a key',
      balanceShort: 'no balance',
      noKeyTip: '{p}: no key yet',
      noKeyShort: 'no key',
      provChoose: 'Use {p}',
      provPick: 'Choose the provider',
      provMore: '{n} more providers have this model',
      noKeyTitle: 'Your {p} key is missing',
      noKeyText: 'To use these models, add your {p} key in the providers window.',
      noKeyModel: 'To use {m}, add your {p} key in the providers window.',
      noKeyGo: 'Add my key',
      provider: 'Provider',
      tiles_none: 'Names only',
      noAnswer: 'No answer from the app (connection lost, or the app was closed on your own machine). Reload the page and try again.',
      providers: {
        local: ['ComfyUI on your own machine', 'Free, runs on your own graphics card.'],
        cloud: ['Comfy Cloud', "ComfyUI running on Comfy's servers: the same open models as on your own machine (Z-Image Turbo), without a graphics card. Needs a Comfy Cloud subscription and its API key."],
        router: ['Comfy Router', "Comfy's API for partner models (Nano Banana, GPT Image, Seedream, FLUX 3...): paid per image in Comfy credits, no subscription. Uses your Comfy API key (platform.comfy.org)."],
        magnific: ['Magnific', 'Paid per image. Needs a Magnific API key.'],
        kie: ['KIE', 'Paid per image, many models (Qwen, Z-Image...). Needs a KIE API key.'],
        fal: ['fal', 'Paid per image, prices known in advance (Z-Image, FLUX, Krea...). Needs a fal API key.'],
        wavespeed: ['WaveSpeed', 'Paid per image, often among the cheapest (Seedream, FLUX, Kling...). Needs a WaveSpeed API key.'],
        replicate: ['Replicate', 'Paid per image (Nano Banana, Kling, Grok...). Needs a Replicate API token.'],
        bfl: ['Black Forest Labs', 'The makers of FLUX, without a middleman. Paid per image. Needs a BFL API key.'],
        imagineart: ['ImagineArt', 'Paid per image. Connect your ImagineArt account (the credits of your plan, 33 models) or use an API key (4 models). Text only: no reference images yet.'],
        toapis: ['ToAPIs', 'Paid per image, many models (Nano Banana, GPT Image, Seedream...). An independent reseller. Needs a ToAPIs API key.'],
        acedata: ['AceDataCloud', 'Paid per image, many models (Midjourney, Nano Banana, GPT Image, Seedream...). An independent reseller. Needs an AceDataCloud API key.'],
        openrouter: ['OpenRouter', 'Paid per image, many models (Nano Banana, GPT Image, Seedream, Recraft, FLUX...). Needs an OpenRouter API key.'],
        higgsfield: ['Higgsfield', 'Paid per image, from the balance of your Higgsfield API account. Its own Soul models. Paste your key as keyid:secret.'],
      },
      kieOn: 'KIE connected',
      kieOff: 'KIE not available',
      falOn: 'fal connected',
      routerOn: 'Comfy Router connected',
      routerOff: 'Comfy Router not available',
      falOff: 'fal not available',
      free: 'free',
      credits: 'credits',
      comfyUrlLabel: 'ComfyUI address',
      keyLabel: 'API key',
      keySaved: 'A key is saved. Type a new one to replace it.',
      keyNone: 'Paste your key here',
      keyOwn: 'Your {p} key',
      getKey: 'Create a key',
      join: 'Create an account',
      joinHiggsfield: 'Regular Higgsfield account',
      referral: 'referral link',
      remember: 'Remember on this device',
      rememberHint: 'Applies to all your keys. Unticked, they are forgotten when you close the page. They are kept only in this browser, never sent to Kara.',
      byokNote: 'Your key is sent with each generation over an encrypted connection, used for that call only, never stored on the server.',
      localNote: 'Saved in the .env file on your own machine. The key is never shown again.',
      save: 'Save',
      forget: 'Forget my key',
      savedOk: 'Saved.',
      forgotOk: 'Key removed from your machine.',
      keySafetyWeb: 'Tip: set a spending limit at each provider when you can, and do not top up too much at once. On a shared computer, untick "Remember on this device".',
      keySafetyLocal: 'Tip: your key is kept on this computer, readable by anyone who uses it. Set a spending limit at each provider when you can, and do not top up too much at once. Before lending the computer, use "Forget my key".',
      keyFileBtn: 'Export or import keys',
      keyFileTitle: 'Take your keys elsewhere',
      keyFileIntro: 'Put your keys in a file locked with a password, to use them on another computer or give them to a colleague. The file is locked on your side: neither the keys nor the password go through our servers.',
      keyExportHead: 'Export',
      keyExportPick: 'Keys to put in the file',
      keyExportNone: 'No key saved here yet.',
      keyPassword: 'Password (at least 12 characters)',
      keyPassword2: 'Same password again',
      keyExportGo: 'Download the file',
      keyExportOk: 'File ready, {n} key(s). Keep the password somewhere else than the file: without it, nobody can open it, not even us.',
      keyImportHead: 'Import',
      keyImportFile: 'Key file',
      keyImportPassword: 'Password',
      keyImportGo: 'Import the keys',
      keyImportOk: 'Imported: {list}.',
      keyImportEmpty: 'This file holds no key Kara knows.',
      keyPassShort: 'The password needs at least 12 characters.',
      keyPassDiffer: 'The two passwords are not the same.',
      keyBadPass: 'Wrong password, or the file was changed.',
      keyBadFile: 'This is not a Kara key file.',
      keyNoFile: 'Choose the file first.',
      keyPickFile: 'Choose a file',
      keyNoFileYet: 'No file chosen',
      keyWorking: 'One moment...',
      keyShareNote: 'Giving your keys to a colleague means they spend on your account. Send the file and the password by two different means (email for one, a text message for the other). To cut them off, create a new key at the provider.',
      model: 'Model',
      localModels: 'On your own machine, free (a click runs it here)',
      openBadge: 'Open',
      apiBadge: 'API',
      refsBadge: 'Reference images',
      soon: 'Soon',
      notHere: 'Not available with this provider',
      localOff: 'ComfyUI is not running on your own machine',
      otherProvider: 'With another provider',
      needKey: 'Needs a key',
      thisPc: 'Your machine',
      missingKey: '{p} key missing',
      runWith: 'Run this model with',
      via: 'via',
      clickToSwitch: 'click to switch to',
      switchConfirm: 'Switch to {p} to use this model? The page reloads; your settings and images are kept.',
      needKeyFor: 'Paste your {p} key, then Save, to use this model.',
      balance: 'Balance',
      balanceNone: 'not given by the API',
      balanceNoRight: 'this key cannot read the balance',
      balanceNoKey: 'no key',
      balanceError: 'balance unavailable',
      advanced: 'Advanced',
      moreSettings: 'Settings',
      ratio: 'Ratio',
      resolution: 'Resolution',
      auto: 'Auto (sheet layout)',
      seedModes: { random: 'Random', fixed: 'Keep', inc: '+1', dec: '-1' },
      seedModeTitle: 'After each generation',
      seedDown: 'Seed minus 1',
      seedUp: 'Seed plus 1',
      seedDice: 'New random seed',
      namePlaceholder: 'character',
      nameTitle: 'Name of this character (used for file names)',
      footer: '// Open source, MIT license. Built for ComfyUI.',
      sections: {},
    },
    fr: {
      lede: 'Des personnages tout prêts pour démarrer. Vos réglages actuels restent récupérables avec Annuler.',
      startFrom: 'Inspirations',
      random: 'Au hasard',
      randomTitle: 'Un personnage tiré au hasard (les réglages du bas restent comme ils sont)',
      undo: 'Annuler',
      redo: 'Rétablir',
      sideToRight: 'Passer les menus à droite',
      sideToLeft: 'Passer les menus à gauche',
      sideResize: 'Glissez pour élargir ou rétrécir les menus (double-clic : revenir à la largeur de départ)',
      steps: 'Historique',
      start: 'Départ',
      resumed: 'Réglages de la dernière visite',
      edit: 'Modification',
      cleared: 'effacé',
      reuse: 'Reprendre ces réglages',
      deleteCard: 'Supprimer',
      layout: 'Disposition',
      layouts: { auto: 'Auto', side: 'Côte à côte', top: 'Image en haut' },
      session: 'Session',
      exportSession: 'Exporter la session (.html)',
      importSession: 'Importer une session',
      clearSession: 'Vider la session',
      sessionNote: 'Vos images, prompts et réglages sont gardés dans ce navigateur. L\'export est un seul fichier .html : il s\'ouvre partout et se réimporte ici.',
      confirmClear: 'Supprimer toutes les images de cette session de ce navigateur ? Exportez-la avant si vous voulez la garder.',
      confirmDelete: 'Supprimer cette image de la session ?',
      emptySession: 'Rien à exporter pour l\'instant.',
      badFile: "Ce fichier n'est pas une session Kara.",
      imported: 'images importées',
      exportTitle: 'Session Kara',
      exportSub: 'Exporté depuis Kara, créateur de personnages open source, licence MIT.',
      extraLabel: '// Détails en plus',
      extraPlaceholder: "ex. une écharpe rouge, l'air fatigué, de la pluie sur la veste",
      extraShort: 'Détails',
      extraEmpty: 'Ajouter…',
      seedLabel: '// Seed',
      seedName: 'Seed',
      lock: 'Garder cette seed',
      generate: 'Générer',
      generating: 'Génération',
      cancel: 'Annuler',
      deleteWord: 'Supprimer',
      download: 'Télécharger',
      prompt: '// Prompt envoyé au modèle',
      promptBtn: 'Prompt',
      copy: 'Copier',
      copied: 'Copié',
      waiting: '// Votre personnage apparaîtra ici',
      waitingHint: 'Faites vos choix à gauche, puis cliquez sur Générer.',
      waitingHintRight: 'Faites vos choix à droite, puis cliquez sur Générer.',
      queued: '// En attente dans la file de {p}',
      running: '// Génération en cours',
      failed: 'La génération a échoué.',
      timeout: 'Ça prend trop de temps. Vérifiez ComfyUI, puis réessayez.',
      noImage: "ComfyUI a terminé mais n'a renvoyé aucune image.",
      comfyOn: 'ComfyUI connecté',
      comfyOff: 'ComfyUI injoignable',
      comfyHelp: "Lancez d'abord ComfyUI, puis rechargez cette page. Adresse attendue :",
      cloudOn: 'Comfy Cloud connecté',
      cloudOff: 'Comfy Cloud indisponible',
      cloudHelp_nokey: "Aucune clé Comfy Cloud trouvée. Mettez COMFY_CLOUD_API_KEY dans le fichier .env, puis relancez l'app.",
      cloudHelp_badkey: 'Comfy Cloud a refusé la clé. Vérifiez COMFY_CLOUD_API_KEY dans le fichier .env.',
      cloudHelp_credits: 'Pas assez de crédits Comfy Cloud.',
      cloudHelp_nosub: "Comfy Cloud demande un abonnement payant actif pour utiliser l'API.",
      cloudHelp_unreachable: 'Comfy Cloud est injoignable. Vérifiez votre connexion internet.',
      cloudHelp_http: 'Comfy Cloud a renvoyé une erreur inattendue. Réessayez dans un instant.',
      magnificOn: 'Magnific connecté',
      magnificOff: 'Magnific indisponible',
      magnificHelp_nokey: "Aucune clé Magnific trouvée. Mettez MAGNIFIC_API_KEY dans le fichier .env, puis relancez l'app.",
      magnificHelp_badkey: 'Magnific a refusé la clé. Vérifiez MAGNIFIC_API_KEY dans le fichier .env.',
      magnificHelp_unreachable: 'Magnific est injoignable. Vérifiez votre connexion internet.',
      magnificHelp_http: 'Magnific a renvoyé une erreur inattendue. Réessayez dans un instant.',
      max: 'max',
      customPlaceholder: 'Ou décrivez-le vous-même',
      pickColor: 'Choisir une couleur',
      resetColor: 'Revenir au choix au-dessus (sans couleur perso)',
      agePlaceholder: 'Ou un âge',
      years: 'ans',
      heightPick: 'Ou faites glisser pour choisir une taille',
      addOutfitRefs: 'Ajouter des images de tenue (haut, bas, chaussures...)',
      addAccessoryRefs: "Ajouter des images d'accessoires",
      addLookRefs: 'Ajouter des images de style (le rendu à imiter)',
      wheelHint: 'Léger au centre, intense au bord',
      zoomHint: 'Cliquez pour zoomer',
      viewerHint: 'Molette ou pincement pour zoomer, glisser pour se déplacer, double clic pour la taille réelle.',
      fit: 'Ajuster',
      about: 'À propos',
      versionWord: 'version',
      aboutText: "Kara est un créateur de personnages open source. Composez un personnage avec des menus simples, ajoutez des images de référence si vous voulez, et obtenez une planche de personnage propre avec le modèle d'image de votre choix : sur votre machine via ComfyUI, ou en ligne via Comfy Router, KIE, fal ou Magnific avec votre propre clé.",
      aboutBy: 'Conçu par',
      aboutContrib: 'Contributeurs : ',
      aboutContribAll: 'tous sur GitHub',
      budgetLabel: 'Solde et clés',
      budgetTip: "Vos fournisseurs d'images : ce qu'il reste chez chacun, et vos clés.",
      modelsTitle: 'Modèles',
      filterType: 'Afficher seulement',
      filterMaker: 'Créateur',
      mine: 'Importés',
      makerAll: 'Tous les créateurs',
      makerClear: 'Afficher tous les créateurs',
      weightsRefs: 'Accepte des images de référence',
      onlyBadge: 'Exclu',
      onlyTip: 'Dans Kara, ce modèle n’existe que chez {p}',
      provAll: 'Tous',
      provWindow: 'Fournisseurs',
      provGroupReady: 'Prêts',
      totalLabel: 'Solde total',
      totalPick: 'Cliquez sur un fournisseur pour le retirer du total, ou le remettre.',
      totalCounted: 'Compté : {list}.',
      totalEstimated: "Les crédits de {list} sont convertis en dollars, d'où le ≈.",
      totalExact: 'Montant exact, tel que donné par chaque fournisseur.',
      totalMissing: 'Non compté (solde inconnu) : {list}.',
      provGroupAdd: 'À ajouter',
      provFind: 'Chercher un fournisseur...',
      provCount: '{n} modèles',
      provCount1: '1 modèle',
      provModels: 'Voir ses modèles',
      provBack: 'Tous les fournisseurs',
      provNone: 'Aucun fournisseur ne correspond.',
      provSetUp: 'à lancer',
      keySavedShort: 'clé enregistrée',
      provReady: '{p} : prêt.',
      provDown: '{p} : ne répond pas.',
      provBalance: 'Reste : {m}.',
      provFree: 'Gratuit.',
      aboutLicense: "Licence MIT : libre d'utiliser, de modifier et de partager.",
      aboutFeatured: 'Vu sur',
      mcpBtn: 'MCP',
      mcpTip: 'Utiliser Kara depuis Claude ou un autre agent IA',
      mcpTitle: 'Connecter Kara à Claude',
      mcpIntro: "Avec MCP, Claude (ou un autre agent IA) peut utiliser Kara pour vous : vous décrivez le personnage dans le chat, Claude règle les menus de cette fenêtre et fait l'image, qui s'affiche ici.",
      mcpDesktop: 'Claude Desktop (le chat)',
      mcpStep1: "1. Téléchargez l'extension Kara.",
      mcpDownload: 'Télécharger Kara.mcpb',
      mcpStep2: '2. Double-cliquez sur le fichier téléchargé, puis cliquez sur Installer dans Claude.',
      mcpStep3: '3. Ouvrez une nouvelle conversation et demandez par exemple : « Avec Kara, fais un pirate de 50 ans en planche face et dos. » Gardez cette fenêtre ouverte.',
      mcpCode: 'Claude Code (le terminal)',
      mcpOther: 'Un autre agent qui prend une configuration MCP',
      mcpCopy: 'Copier',
      mcpFree: "Sur votre machine, les images sont gratuites. Un fournisseur payant (KIE, fal, Magnific, Comfy Router) ne démarre jamais sans un devis avec son prix et votre accord dans le chat. ComfyUI doit être lancé pour faire des images sur votre machine.",
      aboutRepo: 'Code source sur GitHub',
      aboutDemo: 'Voir la démo (1 min 14)',
      aboutDemoNote: 'La vidéo ne se charge depuis YouTube que si vous cliquez.',
      aboutFeedback: 'Donner un avis',
      aboutFeedbackNote: 'Ouvrez un nouveau sujet sur GitHub (un compte GitHub gratuit est nécessaire).',
      updTitle: 'Mises à jour',
      updChecking: 'Recherche d’une nouvelle version…',
      updUpToDate: 'C’est la dernière version.',
      updAvailable: 'Une nouvelle version est disponible ({d}).',
      updUnknown: 'Version de cette copie inconnue : mettre à jour installe la dernière.',
      updError: 'GitHub ne répond pas : {e}',
      updBtn: 'Mettre à jour',
      updBusy: 'Mise à jour…',
      updDone: 'C’est fait. Redémarrez Kara pour utiliser la nouvelle version.',
      updRestart: 'Redémarrer Kara',
      updRestarting: 'Redémarrage…',
      updFailed: 'La mise à jour a échoué : {e}',
      aboutSite: 'Site',
      info: "Détails de l'image",
      infoModel: 'Modèle',
      infoProvider: 'Fournisseur',
      infoFormat: 'Format',
      infoSeed: 'Seed',
      infoMade: 'Faite le',
      infoTime: 'Temps de rendu',
      infoRefs: 'Images de référence',
      infoNoRefs: 'Aucune',
      infoRefsOld: 'Non gardées (image plus ancienne que cette fonction)',
      infoPrompt: 'Prompt complet',
      refKinds: { main: 'Départ', guide: 'Dessin du visage', outfit: 'Tenue', accessories: 'Accessoires', look: 'Style' },
      refModes: { sheet: 'planche de ce perso', inspire: "s'en inspirer" },
      payeeTip: 'Ces images sont faites et facturées par {p}.',
      payeeFree: 'Ces images sont faites sur votre machine, gratuitement.',
      localSetupDone: 'ComfyUI est installé et lancé : prêt à l\'emploi',
      localSetupOff: 'ComfyUI est installé',
      localOffNow: 'ComfyUI est installé mais pas lancé. Démarrez-le, puis rouvrez ce panneau.',
      localSetupTodo: 'ComfyUI n\'est pas encore installé',
      localSteps: ['Installez ComfyUI Desktop (gratuit) depuis {link}, puis lancez-le.', 'Laissez-le ouvert en arrière-plan : le point en haut passe au vert.', 'Ouvrez la fenêtre Modèle, choisissez « Votre machine » et cliquez sur « Installer » sur le modèle voulu : sa taille est indiquée, une seule fois.'],
      localNoComfy: 'ComfyUI ne répond pas à cette adresse. Lancez-le, puis rouvrez ce panneau.',
      localReady: 'Z-Image Turbo est installé dans ComfyUI. Vous pouvez générer gratuitement.',
      localMissing: 'Fichiers manquants pour Z-Image Turbo :',
      installModel: 'Installer Z-Image Turbo ({gb} Go)',
      installing: 'Téléchargement',
      installDone: 'Installation terminée.',
      installError: "L'installation a échoué : ",
      comfyDirLabel: 'Dossier ComfyUI (seulement si demandé)',
      hfLabel: "Jeton Hugging Face (seulement pour les modèles qui demandent d'accepter une licence)",
      hfHelp: ['Créez un compte gratuit sur huggingface.co.', 'Ouvrez la page du modèle et acceptez sa licence (un clic).', 'Créez un jeton « read » avec le lien ci-dessous, collez-le ici, puis Enregistrer. Kara télécharge ensuite le modèle pour vous.'],
      hfLink: 'Créer un jeton Hugging Face',
      hfSaved: 'Un jeton est enregistré. Tapez-en un nouveau pour le remplacer.',
      comfyDirAsk: "ComfyUI ne dit pas où sont ses dossiers : indiquez le dossier ComfyUI ci-dessous, puis Enregistrer.",
      noModelLocal: "Ce modèle n'est pas installé dans ComfyUI. Ouvrez la fenêtre Modèle, choisissez « Votre machine », puis cliquez sur « Installer » sur sa carte.",
      batch: 'Images par clic',
      groupBatches: 'Grouper par lot',
      batchOf: 'Lot de',
      groupHint: 'Les images faites en un clic restent ensemble. Dégroupez pour réorganiser.',
      hexPlaceholder: 'Code hexa, ex. #3FA068',
      gallery: 'Galerie',
      galleryAll: 'Toutes',
      galleryFav: 'Favoris',
      galleryHint: 'Glissez pour réorganiser. Cliquez sur une image pour l\'ouvrir.',
      galleryEmpty: 'Aucune image ici pour l\'instant.',
      close: 'Fermer',
      trimmedNote: 'Votre description fait {from} caractères et {model} en accepte {max} au maximum : elle a été coupée à la dernière phrase entière, les derniers détails sont donc ignorés.',
      copyImage: "Copier l'image",
      copyFailed: 'Copie impossible ici',
      fav: 'Favori',
      refsTitle: "// Partir d'images",
      dropText: 'Déposez une ou plusieurs photos ou dessins ici (plusieurs vues du même perso aident), ou cliquez pour choisir',
      refSheet: 'Faire la planche de ce perso',
      refInspire: "S'en inspirer",
      refNoModel: 'Le modèle choisi ne travaille que sur du texte. Choisissez un modèle avec le badge image (Qwen, FLUX 3 Klein, Nano Banana, Seedream) pour utiliser ces images.',
      refSheetNote: 'Mode planche : le personnage de vos images est repris tel quel (visage, coiffure, corps, tenue) et mis en planche propre. Les menus sur le personnage sont mis de côté ; utilisez Détails en plus pour les changements.',
      refInspireNote: "Mode inspiration : ce sont les menus qui décrivent le personnage ; vos images guident seulement le look (style, tenue, couleurs, ambiance). Le résultat est un nouveau personnage, pas une copie de celui des images.",
      refMax: "Ce modèle prend jusqu'à",
      refOver: 'Ce modèle prend {max} images en tout et il y en a {total} : les {n} grisées ne seront pas envoyées.',
      refImages: 'images',
      refBadFile: 'Seulement des images PNG, JPEG ou WebP.',
      needsRefsBadge: 'Demande une image',
      dockTitle: '// Réglages',
      oddEyes: 'Yeux vairons (deux couleurs)',
      faceEditor: 'Éditeur de visage',
      viewFront: 'Face',
      viewProfile: 'Profil',
      searchPlaceholder: 'Chercher un réglage (Ctrl+K)',
      tilesTitle: 'Taille des images dans les menus',
      searchNone: 'Rien trouvé.',
      clearAll: 'Tout retirer',
      clearField: 'Effacer',
      sameAsHair: 'Même couleur que les cheveux',
      hairLink: 'Choisir la couleur des cheveux',
      topUp: 'Recharger des crédits',
      accountConnect: 'Connecter mon compte ImagineArt',
      accountOn: '✅ Compte connecté',
      accountOnTip: 'Cliquer pour déconnecter votre compte ImagineArt',
      accountWait: 'En attente de la connexion à ImagineArt…',
      accountKeyLabel: 'Clé API (utilisée seulement compte déconnecté, 4 modèles)',
      onCredits: 'sur vos crédits',
      viewBalance: 'Voir mon solde {p}',
      manualSave: 'Enregistrer ce montant',
      manualTitle: 'Suivre mon solde',
      manualReset: 'Effacer ce montant',
      manualPh: 'Montant',
      manualNote: "{p} ne laisse pas les autres applis lire votre solde, donc Kara ne peut pas l'afficher toute seule. Regardez votre solde sur leur site (bouton vert ci-dessus), puis tapez-le ici une seule fois, en dollars américains. Ensuite Kara retire le prix de chaque image que vous faites (quand le prix est connu), pour que le chiffre reste à peu près juste. C'est une estimation : retapez-le quand vous voulez le corriger.",
      guide: "Guider l'image avec ce dessin",
      guideShort: 'Dessin du visage',
      layoutGuided: 'Portrait (verrouillé)',
      layoutGuidedTip: 'Le dessin du visage guide l’image, la mise en page est donc un portrait. Coupez le dessin du visage (barre du bas) pour choisir une autre mise en page.',
      layoutLockNote: 'Verrouillé : le dessin du visage impose un portrait. Pour changer de mise en page, coupez « Dessin du visage » dans la barre du bas (le bouton qui clignote).',
      guideStateOn: 'Oui',
      guideStateOff: 'Non',
      guideStrength: 'Force',
      guideLoose: 'Libre',
      guideStrict: 'Fidèle',
      guideExplain: 'Le dessin fait dans l’éditeur de visage guide l’image : le visage garde ses proportions (largeur, mâchoire, yeux, nez, bouche). Une force élevée suit le dessin de près ; une force basse laisse plus de liberté au modèle.',
      guideWhyLock: 'Tant qu’il est activé, l’image est toujours un portrait (le dessin est un visage) : les mises en page de planche sont verrouillées.',
      compareGuide: 'Comparer avec le dessin du visage',
      guideOff: 'Le dessin est une aide : ce sont les mots des menus qui font le visage.',
      guideControl: "Sur votre machine, le dessin pilote l'image (ControlNet) : un portrait aux proportions du dessin.",
      guideRef: "Le dessin part avec le prompt comme image de référence pour les proportions du visage.",
      guideNone: "Ce modèle ne prend pas d'image : seuls les mots des menus comptent.",
      styleAvatar: 'Avatar',
      stylePlate: "Planche d'anatomie",
      packButton: "Pack d'export",
      packTip: 'Un zip avec les dessins du visage (face et profil, flous et nets) et le prompt, pour utiliser le visage hors de Kara',
      packNote: 'Les modèles ne suivent le dessin que de loin : ce sont surtout les mots du prompt qui comptent, le visage ne sera donc pas fidèle au dessin.',
      packDlgTitle: 'Quels dessins voulez-vous exporter ? Cochez-en un ou plusieurs.',
      packExport: 'Exporter',
      packLookAvatar: 'Avatar',
      packLookAvatarHint: 'Aplats de couleur, sans lignes. Le plus doux.',
      packLookPlate: "Planche d'anatomie, sans lignes de repère",
      packLookPlateHint: "Traits d'encre sur papier.",
      packLookLines: "Planche d'anatomie, avec lignes de repère",
      packLookLinesHint: 'La même, avec les lignes pointillées de construction et les repères A B C.',
      packReadme: "PACK VISAGE, fait avec Kara\n\nCe que c'est : des dessins schématiques du visage (de face et de profil) avec des prompts qui demandent le visage seul, pour les utiliser dans un autre outil (Nano Banana, GPT Image, Seedream...).\n\nChaque dossier est un type de dessin (celui que vous avez coché à l'export) :\n- avatar : aplats de couleur, sans lignes. Le plus doux, celui qui risque le moins d'être recopié trait pour trait.\n- plate : planche d'anatomie, traits d'encre sur papier, sans les lignes pointillées de repère.\n- plate-with-guide-lines : la même avec les lignes pointillées de construction et les repères A B C.\n\nDans chaque dossier :\n- face-front.png et face-profile.png : les dessins, flous comme Kara les envoie aux modèles. À donner comme images de référence. Le profil regarde vers la droite de l'image, comme toutes les vues de profil dans Kara.\n- prompt-front.txt, prompt-profile.txt, prompt-both.txt : le prompt pour un visage de face, de profil, ou les deux côte à côte. Le haut de chaque fichier dit quelle(s) image(s) donner, dans quel ordre, et le format de l'image (simple indication, ce n'est pas dans le prompt).\n- sharp : les mêmes dessins, nets, pour tout autre usage.\n\nComment faire : choisissez un dossier, un prompt, donnez à l'outil la ou les images indiquées en haut du prompt (les images d'abord), puis collez le prompt. Le dessin ne donne que les proportions : si le modèle en recopie les traits, essayez un autre dossier. Les modèles ne suivent le dessin que de loin et ce sont surtout les mots du prompt qui comptent, le visage ne sera donc pas fidèle au dessin.",
      packFront: 'Visage de face',
      packProfile: 'Visage de profil',
      packBoth: 'Visage de face et de profil ensemble',
      packUse: 'Image(s) de référence, dans cet ordre :',
      packFormat: "Format dans Kara (simple indication, pas dans le prompt) : {size} pixels, ratio {ratio}",
      feLines: 'Lignes de repère',
      feLinesTip: 'Afficher ou masquer les lignes pointillées et les repères A B C',
      faceHint: 'Faites glisser les points sur le visage, ou utilisez les réglages. Touches : V face ou profil, S style du dessin.',
      feViewKey: 'Face ou profil (touche V)',
      feStyleKey: 'Style du dessin (touche S)',
      feDone: 'Terminé',
      feWords: 'Dans le prompt',
      otherEye: "Couleur de l'autre œil",
      custom: 'Sur mesure',
      exportList: 'Détails',
      exportMedium: 'Moyen',
      downloadAll: 'Tout télécharger',
      tiles_small: 'Petites vignettes',
      tiles_big: 'Grandes vignettes',
      modelTiles_list: 'Liste (noms et prix)',
      modelTiles_small: 'Petites cases',
      modelTiles_medium: 'Cases moyennes',
      modelTiles_big: 'Grandes cases',
      moneyTip: "Afficher les prix et les soldes en dollars (≈ : estimation) ou en crédits du fournisseur",
      searchModel: 'Rechercher un modèle...',
      installBtn: '↓ {gb} Go',
      installTipSize: "Installer : télécharge {gb}\u00a0Go dans votre ComfyUI. Un\u00a0téléchargement arrêté reprend là où il s'était arrêté.",
      installStop: "Cliquez pour mettre le téléchargement en pause (il reprend là où il s'était arrêté).",
      notLocal: 'pas en local',
      hfNeeded: "Ce modèle demande d'accepter sa licence sur Hugging Face : suivez les trois étapes sous « Jeton Hugging Face » ci-dessous.",
      installGatedTip: "Ce modèle demande d'accepter sa licence sur Hugging Face (compte gratuit). Un clic sur le bouton, et Kara explique les trois étapes.",
      installTip: 'Télécharge les fichiers manquants dans votre ComfyUI',
      noModelFound: 'Aucun modèle ne correspond.',
      weightsOpen: 'Poids libres',
      weightsTip: "Poids libres : on peut les télécharger. API seulement : ils tournent sur les serveurs du fournisseur.",
      installedWord: 'installé',
      installedTip: 'Ses fichiers sont déjà dans votre ComfyUI',
      removeTip: 'Supprimer ce modèle de votre ComfyUI (libère de la place)',
      removeConfirm: "Supprimer {name} de votre ComfyUI ? Cela libère jusqu'à {gb} Go et ne peut pas s'annuler (vous pourrez le retélécharger). Les fichiers dont un autre modèle installé a besoin sont gardés.",
      removedMsg: '{name} supprimé : {gb} Go libérés. Fichiers partagés avec un autre modèle et gardés : {kept}.',
      sortBy: 'Trier par',
      sortNew: 'Nouveautés',
      heavyConfirm: '{name} est très lourd : {gb} Go à télécharger, et il demande une carte graphique haut de gamme. Installer quand même ?',
      whereOnline: 'En ligne',
      whereLocal: 'Local',
      sortDefault: 'A-Z',
      sortPrice: 'Prix',
      sortTime: 'Durée',
      pricePerImage: 'Prix d\'une image avec ce fournisseur',
      priceLater: 'prix après 1 image',
      priceBy_token: 'Facturé au jeton : estimation pour une image en 1K.',
      priceBy_gpu: "Facturé au temps de calcul : estimation d'après le temps de rendu habituel.",
      priceBy_list: "D'après la grille de prix du fournisseur : le prix réel peut varier un peu.",
      timeLater: 'à mesurer',
      timeLaterTip: "Dépend de votre machine : il s'affichera après votre première image.",
      timeMeasured: 'Mesuré sur vos images',
      timeEstimate: 'Estimation',
      notWith: 'pas chez {p}',
      keyMissing: 'ajouter une clé',
      balanceShort: 'pas de solde',
      noKeyTip: '{p} : pas encore de clé',
      noKeyShort: 'pas de clé',
      provChoose: 'Passer par {p}',
      provPick: 'Choisir le fournisseur',
      provMore: '{n} autres fournisseurs proposent ce modèle',
      noKeyTitle: 'Il manque votre clé {p}',
      noKeyText: 'Pour utiliser ces modèles, ajoutez votre clé {p} dans la fenêtre des fournisseurs.',
      noKeyModel: 'Pour utiliser {m}, ajoutez votre clé {p} dans la fenêtre des fournisseurs.',
      noKeyGo: 'Ajouter ma clé',
      provider: 'Fournisseur',
      tiles_none: 'Noms seulement',
      noAnswer: 'Pas de réponse de l’app (connexion coupée, ou app fermée sur votre machine). Rechargez la page et réessayez.',
      providers: {
        local: ['ComfyUI sur votre machine', 'Gratuit, tourne sur votre propre carte graphique.'],
        cloud: ['Comfy Cloud', 'ComfyUI qui tourne sur les serveurs de Comfy : les mêmes modèles libres que sur votre machine (Z-Image Turbo), sans carte graphique. Demande un abonnement Comfy Cloud et sa clé API.'],
        router: ['Comfy Router', "L'API de Comfy pour les modèles partenaires (Nano Banana, GPT Image, Seedream, FLUX 3...) : payée à l'image en crédits Comfy, sans abonnement. Utilise votre clé API Comfy (platform.comfy.org)."],
        magnific: ['Magnific', "Payant à l'image. Demande une clé API Magnific."],
        kie: ['KIE', "Payant à l'image, beaucoup de modèles (Qwen, Z-Image...). Demande une clé API KIE."],
        fal: ['fal', "Payant à l'image, prix connus d'avance (Z-Image, FLUX, Krea...). Demande une clé API fal."],
        wavespeed: ['WaveSpeed', "Payant à l'image, souvent parmi les moins chers (Seedream, FLUX, Kling...). Demande une clé API WaveSpeed."],
        replicate: ['Replicate', "Payant à l'image (Nano Banana, Kling, Grok...). Demande un jeton API Replicate."],
        bfl: ['Black Forest Labs', "Les créateurs de FLUX, sans intermédiaire. Payant à l'image. Demande une clé API BFL."],
        imagineart: ['ImagineArt', "Payant à l'image. Connectez votre compte ImagineArt (les crédits de votre forfait, 33 modèles) ou utilisez une clé API (4 modèles). Texte seulement : pas encore d'images de référence."],
        toapis: ['ToAPIs', "Payant à l'image, beaucoup de modèles (Nano Banana, GPT Image, Seedream...). Un revendeur indépendant. Demande une clé API ToAPIs."],
        acedata: ['AceDataCloud', "Payant à l'image, beaucoup de modèles (Midjourney, Nano Banana, GPT Image, Seedream...). Un revendeur indépendant. Demande une clé API AceDataCloud."],
        openrouter: ['OpenRouter', "Payant à l'image, beaucoup de modèles (Nano Banana, GPT Image, Seedream, Recraft, FLUX...). Demande une clé API OpenRouter."],
        higgsfield: ['Higgsfield', "Payant à l'image, sur le solde de votre compte API Higgsfield. Ses modèles maison Soul. Collez la clé sous la forme identifiant:secret."],
      },
      kieOn: 'KIE connecté',
      kieOff: 'KIE indisponible',
      falOn: 'fal connecté',
      routerOn: 'Comfy Router connecté',
      routerOff: 'Comfy Router indisponible',
      falOff: 'fal indisponible',
      free: 'gratuit',
      credits: 'crédits',
      comfyUrlLabel: 'Adresse de ComfyUI',
      keyLabel: 'Clé API',
      keySaved: 'Une clé est enregistrée. Tapez-en une nouvelle pour la remplacer.',
      keyNone: 'Collez votre clé ici',
      keyOwn: 'Votre clé {p}',
      getKey: 'Créer une clé',
      join: 'Créer un compte',
      joinHiggsfield: 'Compte Higgsfield classique',
      referral: 'lien affilié',
      remember: 'Retenir sur cet appareil',
      rememberHint: "Vaut pour toutes vos clés. Décochée, elles sont oubliées à la fermeture de la page. Elles restent uniquement dans ce navigateur, jamais envoyées à Kara.",
      byokNote: "Votre clé part avec chaque génération sur une connexion chiffrée, sert pour cet appel seulement et n'est jamais stockée sur le serveur.",
      localNote: "Enregistrée dans le fichier .env de votre machine. La clé n'est plus jamais affichée.",
      save: 'Enregistrer',
      forget: 'Oublier ma clé',
      savedOk: 'Enregistré.',
      forgotOk: 'Clé retirée de votre machine.',
      keySafetyWeb: "Conseil : mettez un plafond de dépense chez chaque fournisseur quand c'est possible, et ne rechargez pas trop d'un coup. Sur un ordinateur partagé, décochez « Retenir sur cet appareil ».",
      keySafetyLocal: "Conseil : votre clé est rangée sur cet ordinateur, lisible par qui l'utilise. Mettez un plafond de dépense chez chaque fournisseur quand c'est possible, et ne rechargez pas trop d'un coup. Avant de prêter l'ordinateur, utilisez « Oublier ma clé ».",
      keyFileBtn: 'Exporter ou importer les clés',
      keyFileTitle: 'Emporter vos clés ailleurs',
      keyFileIntro: "Mettez vos clés dans un fichier verrouillé par un mot de passe, pour les retrouver sur un autre ordinateur ou les donner à un collègue. Le fichier est verrouillé chez vous : ni les clés ni le mot de passe ne passent par nos serveurs.",
      keyExportHead: 'Exporter',
      keyExportPick: 'Clés à mettre dans le fichier',
      keyExportNone: 'Aucune clé enregistrée ici pour le moment.',
      keyPassword: 'Mot de passe (12 caractères minimum)',
      keyPassword2: 'Le même mot de passe, encore une fois',
      keyExportGo: 'Télécharger le fichier',
      keyExportOk: "Fichier prêt, {n} clé(s). Gardez le mot de passe ailleurs que le fichier : sans lui, personne ne peut l'ouvrir, pas même nous.",
      keyImportHead: 'Importer',
      keyImportFile: 'Fichier de clés',
      keyImportPassword: 'Mot de passe',
      keyImportGo: 'Importer les clés',
      keyImportOk: 'Importées : {list}.',
      keyImportEmpty: 'Ce fichier ne contient aucune clé connue de Kara.',
      keyPassShort: 'Le mot de passe doit faire au moins 12 caractères.',
      keyPassDiffer: 'Les deux mots de passe ne sont pas identiques.',
      keyBadPass: 'Mauvais mot de passe, ou le fichier a été modifié.',
      keyBadFile: "Ce n'est pas un fichier de clés Kara.",
      keyNoFile: "Choisissez d'abord le fichier.",
      keyPickFile: 'Choisir un fichier',
      keyNoFileYet: 'Aucun fichier choisi',
      keyWorking: 'Un instant...',
      keyShareNote: "Donner vos clés à un collègue, c'est le laisser dépenser sur votre compte. Envoyez le fichier et le mot de passe par deux moyens différents (l'un par mail, l'autre par SMS). Pour lui couper l'accès, créez une nouvelle clé chez le fournisseur.",
      model: 'Modèle',
      localModels: 'Sur votre machine, gratuit (un clic le lance ici)',
      openBadge: 'Libre',
      apiBadge: 'API',
      refsBadge: 'Images de référence',
      soon: 'Bientôt',
      notHere: 'Pas disponible avec ce fournisseur',
      localOff: 'ComfyUI ne tourne pas sur votre machine',
      otherProvider: 'Avec un autre fournisseur',
      needKey: 'Demande une clé',
      thisPc: 'Votre machine',
      missingKey: 'clé {p} manquante',
      runWith: 'Faire tourner ce modèle avec',
      via: 'via',
      clickToSwitch: 'cliquez pour passer sur',
      switchConfirm: 'Passer sur {p} pour utiliser ce modèle ? La page se recharge, vos réglages et vos images sont gardés.',
      needKeyFor: 'Collez votre clé {p}, puis Enregistrer, pour utiliser ce modèle.',
      balance: 'Solde',
      balanceNone: "non donné par l'API",
      balanceNoRight: "cette clé ne peut pas lire le solde",
      balanceNoKey: 'pas de clé',
      balanceError: 'solde indisponible',
      advanced: 'Avancé',
      moreSettings: 'Réglages',
      ratio: 'Ratio',
      resolution: 'Résolution',
      auto: 'Auto (mise en page)',
      seedModes: { random: 'Aléatoire', fixed: 'Garder', inc: '+1', dec: '-1' },
      seedModeTitle: 'Après chaque génération',
      seedDown: 'Seed moins 1',
      seedUp: 'Seed plus 1',
      seedDice: 'Nouvelle seed au hasard',
      namePlaceholder: 'personnage',
      nameTitle: 'Nom de ce personnage (sert aux noms de fichiers)',
      footer: '// Open source, licence MIT. Conçu pour ComfyUI.',
      sections: {},
    },
  };

  // Line icons (24 x 24, stroke), drawn here so the app needs no icon font or download.
  const ICONS = {
    reuse: '<path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v4.5h4.5"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6.5 7l1 13h9l1-13"/><path d="M10 11v6M14 11v6"/>',
    download: '<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>',
    ear: '<path d="M8 9a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-6 0"/><path d="M11 9a2 2 0 0 1 4 0c0 1.5-2 2-2 3"/>',
    chin: '<path d="M5 6c0 7 3 12 7 12s7-5 7-12"/><path d="M10 15c1 .8 3 .8 4 0"/>',
    forehead: '<path d="M5 14V10a7 7 0 0 1 14 0v4"/><path d="M7 15c1.5-1 3.5-1 5 0c1.5-1 3.5-1 5 0"/>',
    brow: '<path d="M3 12c2-3 5-4 8-3"/><path d="M13 9c3-1 6 0 8 3"/><path d="M6 16h3M15 16h3"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    plug: '<path d="M9 3v5M15 3v5"/><path d="M6 8h12v3a6 6 0 0 1-12 0z"/><path d="M12 17v4"/>',
    wallet: '<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H17v3"/><path d="M4 7.5V17a2 2 0 0 0 2 2h13V8H6.5A2.5 2.5 0 0 1 4 7.5z"/><circle cx="16" cy="13.5" r=".6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><path d="M12 7.5h.01"/>',
    spark: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 16v4M17 18h4"/>',
    person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    ruler: '<path d="M3 17 17 3l4 4L7 21z"/><path d="m7 13 2 2M10 10l2 2M13 7l2 2"/>',
    face: '<ellipse cx="12" cy="12" rx="7" ry="9"/>',
    nose: '<path d="M12 4c0 6-4 9-4 12a3 3 0 0 0 4 1 3 3 0 0 0 4-1c0-3-4-6-4-12"/>',
    mouth: '<path d="M4 12c3-3 5-3 8-1 3-2 5-2 8 1-3 4-13 4-16 0z"/><path d="M4 12h16"/>',
    tooth: '<path d="M7 4c2 0 3 1 5 1s3-1 5-1c3 0 4 3 3 6-1 4-1 10-3 10-2 0-2-6-5-6s-3 6-5 6c-2 0-2-6-3-10-1-3 0-6 3-6z"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    iris: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/>',
    drop: '<path d="M12 3s6 6.7 6 11a6 6 0 0 1-12 0c0-4.3 6-11 6-11z"/>',
    freckles: '<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="11" r=".9" fill="currentColor"/><circle cx="11" cy="13.5" r=".9" fill="currentColor"/><circle cx="15.5" cy="11.5" r=".9" fill="currentColor"/><circle cx="14" cy="15" r=".9" fill="currentColor"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14.5s1.5 2 4 2 4-2 4-2"/><path d="M9 9.5h.01M15 9.5h.01"/>',
    scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.2 8.2 20 20M8.2 15.8 20 4"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-1.9 0-1.2-1-1.4-1-2.5 0-1 .9-1.6 2-1.6h2a4 4 0 0 0 4-4C21 6.6 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
    moustache: '<path d="M2.5 12.5c1.5 2.5 5 3 7.5.5.8-.8 1.3-1.2 2-1.2s1.2.4 2 1.2c2.5 2.5 6 2 7.5-.5"/><path d="M12 11.8V8"/>',
    shirt: '<path d="M8 3 3.5 6l2 4.5L8 9.5V21h8V9.5l2.5 1 2-4.5L16 3c0 2-1.8 3.2-4 3.2S8 5 8 3z"/>',
    glasses: '<circle cx="6.5" cy="14" r="3.5"/><circle cx="17.5" cy="14" r="3.5"/><path d="M10 14h4M3 14 2 9M21 14l1-5"/>',
    layout: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M11 5v14"/>',
    camera: '<path d="M3.5 8h3.5l2-3h6l2 3h3.5v11h-17z"/><circle cx="12" cy="13" r="3.5"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m3 17 5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.5"/>',
    chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    ratio: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 11V9h2.5M17 13v2h-2.5"/>',
    grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    sprout: '<path d="M12 21v-9"/><path d="M12 12c0-4 3-7 8-7 0 5-3 7-8 7z"/><path d="M12 14.5c0-3-2.2-5-7-5 0 3.8 2.2 5 7 5z"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
    square: '<rect x="4" y="4" width="16" height="16" rx="2"/>',
    grid2: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 3v18M3 12h18"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="9" cy="15" r="1.2" fill="currentColor"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
    body: '<circle cx="12" cy="5" r="2.5"/><path d="M6 9.5h12M12 9.5v5M9 21l3-6.5 3 6.5"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9"/><path d="m16 7 3 3"/>',
    pencil: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    text: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  };

  function icon(name) {
    const span = document.createElement('span');
    span.className = 'ico';
    span.setAttribute('aria-hidden', 'true');
    // Static markup from the table above, never user text.
    span.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ICONS.text}</svg>`;
    return span;
  }

  // A button or menu title: its small icon, then the text.
  // The icon, then the name in its own span (small screens show the icon alone; the name stays as the tooltip and for screen readers).
  function labelWith(el, name, text) {
    el.textContent = '';
    const words = document.createElement('span');
    words.className = 'lbl';
    words.textContent = text;
    el.append(icon(name), words);
    if (el.closest('.top')) el.setAttribute('aria-label', text);
  }

  let lang = 'en';
  try {
    const saved = localStorage.getItem('kara-lang');
    if (saved === 'fr' || saved === 'en') lang = saved;
    else lang = (navigator.language || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en';
  } catch (err) {
    lang = (navigator.language || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en';
  }

  const state = {
    cfg: null,
    selection: {},
    custom: {},
    extra: '',
    activePreset: null,
    busy: false,
    jobToken: 0,
    history: [],
    view: -1,
    steps: [],
    pos: 0,
    model: null,
    render: { ratio: 'auto', resolution: null, on: false },
    seedMode: 'random',
    refs: [],
    groupRefs: {},
    // Free entries put aside by a click on a choice: kept in their field, greyed, back on a click.
    parked: {},
    refMode: 'sheet',
    batch: 1,
    name: '',
    comfyUrl: '',
    comfyOk: null,
    credits: NaN,
  };

  const t = (key) => STR[lang][key] || STR.en[key] || key;
  const label = (item) => (item && (item[lang] || item.en)) || '';
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // Each call names the provider it is for (header x-user-provider): the one picked for the current model.
  // Online, the visitor's own key for it goes along (x-user-key). Never in a URL. Keys stay in this browser.
  const BYOK = ['router', 'magnific', 'kie', 'fal', 'wavespeed', 'replicate', 'bfl', 'imagineart', 'toapis', 'acedata', 'openrouter', 'higgsfield'];
  const keys = {};
  let userProvider = '';
  try {
    const old = localStorage.getItem('kara-user-key');
    if (old) {
      localStorage.setItem('kara-user-key-magnific', old);
      localStorage.removeItem('kara-user-key');
    }
    for (const p of BYOK) keys[p] = localStorage.getItem(`kara-user-key-${p}`) || sessionStorage.getItem(`kara-user-key-${p}`) || '';
  } catch (err) {
    /* storage blocked: no saved key */
  }

  function storeKey(provider, key, remember) {
    keys[provider] = key;
    try {
      localStorage.removeItem(`kara-user-key-${provider}`);
      sessionStorage.removeItem(`kara-user-key-${provider}`);
      if (key) (remember ? localStorage : sessionStorage).setItem(`kara-user-key-${provider}`, key);
    } catch (err) {
      /* storage blocked: the key still works until the page is closed */
    }
  }

  async function api(path, options = {}) {
    const headers = { ...providerHeaders(userProvider), ...(options.headers || {}) };
    let res;
    try {
      res = await fetch(path, { ...options, headers });
    } catch (err) {
      // No answer at all: the connection dropped, or the app's server is not running.
      throw new Error(t('noAnswer'));
    }
    let data = {};
    try {
      data = await res.json();
    } catch (err) {
      data = {};
    }
    if (!res.ok) throw new Error(data.code === 'nomodel' ? t('noModelLocal') : data.error || `HTTP ${res.status}`);
    return data;
  }

  // Short provider names for small places (switch, labels, image info).
  // Logos of the providers and model makers: their own site icon, fetched through Google's favicon service
  // (nothing is copied into this repository). Offline, or when only a generic icon comes back, initials show instead.
  const LOGO_DOMAINS = {
    kie: 'kie.ai', fal: 'fal.ai', magnific: 'magnific.com', cloud: 'comfy.org', router: 'comfy.org', local: 'comfy.org',
    wavespeed: 'wavespeed.ai', replicate: 'replicate.com', bfl: 'bfl.ai', imagineart: 'imagine.art', toapis: 'toapis.com', acedata: 'acedata.cloud', openrouter: 'openrouter.ai', higgsfield: 'higgsfield.ai', HF: 'higgsfield.ai',
    MT: 'meta.com', KL: 'kling.ai', MM: 'minimax.io', GK: 'x.ai', RC: 'recraft.ai', MG: 'magnific.com', MS: 'microsoft.com', IA: 'imagine.art',
    ZI: 'tongyi.aliyun.com', QW: 'qwen.ai', FX: 'bfl.ai', NB: 'gemini.google.com', GPT: 'openai.com', SD: 'seed.bytedance.com', KR: 'krea.ai', ID: 'ideogram.ai', HD: 'hidream.ai',
  };
  function logo(id, text, cls = '') {
    const box = document.createElement('span');
    box.className = `logo ${cls}`.trim();
    const words = document.createElement('span');
    words.className = 'logo-text';
    words.textContent = text;
    box.appendChild(words);
    const domain = LOGO_DOMAINS[id];
    if (domain) {
      const img = document.createElement('img');
      img.alt = '';
      img.referrerPolicy = 'no-referrer';
      img.loading = 'lazy';
      img.addEventListener('load', () => {
        // A tiny answer is the service's generic globe: keep the initials.
        if (img.naturalWidth >= 32) box.classList.add('has-img');
        else img.remove();
      });
      img.addEventListener('error', () => img.remove());
      img.src = `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
      box.appendChild(img);
    }
    return box;
  }

  const shortName = (p) => (p === 'local' ? t('thisPc') : STR[lang].providers[p] ? STR[lang].providers[p][0] : p);
  // The same name in the middle of a sentence ("Your machine" becomes "your machine"; the others keep their own spelling).
  const inSentence = (p) => (p === 'local' ? shortName(p).charAt(0).toLowerCase() + shortName(p).slice(1) : shortName(p));

  function providerHeaders(provider) {
    if (!provider) return {};
    return { 'x-user-provider': provider, ...(keys[provider] ? { 'x-user-key': keys[provider] } : {}) };
  }

  function postJson(path, body, extra = {}) {
    return api(path, { method: 'POST', headers: { 'content-type': 'application/json', ...extra }, body: JSON.stringify(body) });
  }

  function store(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (err) {
      /* storage can be blocked, the page still works */
    }
  }

  function read(key) {
    try {
      return localStorage.getItem(key);
    } catch (err) {
      return null;
    }
  }

  /* ---------- Layout ---------- */

  function setRatio(w, h) {
    if (w && h) document.documentElement.style.setProperty('--ar', `${w} / ${h}`);
  }

  // Menus on the left, image on the right. Narrow screens stack everything.
  function applyLayout() {
    const narrow = window.matchMedia('(max-width: 900px)').matches;
    document.body.classList.toggle('layout-side', !narrow);
  }

  /* ---------- History of settings: undo, redo, jump to any step ---------- */

  const snapshot = () => JSON.stringify({ selection: state.selection, custom: state.custom, extra: state.extra, activePreset: state.activePreset });

  // Records the settings as they are now, after a change, under a readable name.
  function commit(text, at) {
    clearTimeout(typingTimer);
    const snap = snapshot();
    if (state.steps[state.pos] && state.steps[state.pos].snap === snap) return;
    state.steps = state.steps.slice(0, state.pos + 1);
    state.steps.push({ snap, text, time: Date.now(), at });
    if (state.steps.length > 120) state.steps.shift();
    state.pos = state.steps.length - 1;
    syncSteps();
  }

  // The image on screen no longer matches the settings (changed, and not set back exactly as before):
  // it is faded a little and Generate glows, until the settings match again or a new image is made.
  function syncStale() {
    const item = state.history[state.view];
    const stale = !!(item && item.settings && item.settings !== snapshot());
    $('result').classList.toggle('stale', stale);
    if (state.history.length) $('generate').classList.toggle('hint', stale);
  }

  // Typing records one step once the user pauses, not one per letter.
  let typingTimer = null;
  function commitSoon(text, at) {
    clearTimeout(typingTimer);
    typingTimer = setTimeout(() => commit(text(), at), 900);
  }

  function restore(snap) {
    const s = JSON.parse(snap);
    state.selection = s.selection;
    state.custom = s.custom || {};
    for (const k of Object.keys(state.custom)) delete state.parked[k];
    state.extra = s.extra || '';
    state.activePreset = s.activePreset || null;
    $('extra').value = state.extra;
    for (const f of document.querySelectorAll('input.own')) f.value = state.custom[f.dataset.custom] || state.parked[f.dataset.custom] || '';
    syncControls();
    renderPresets();
    schedulePreview();
  }

  function goToStep(index, fromUndo) {
    // A pending typed change is saved first, so it can be come back to.
    if (typingTimer) {
      clearTimeout(typingTimer);
      typingTimer = null;
      const snap = snapshot();
      if (state.steps[state.pos].snap !== snap) commit(t('edit'));
    }
    if (index < 0 || index >= state.steps.length || index === state.pos) return;
    // Undo shows the setting that was just taken back; jumping shows the step that was clicked.
    const shown = (fromUndo ? state.steps[state.pos] : state.steps[index]).at;
    state.pos = index;
    restore(state.steps[index].snap);
    syncSteps();
    showStepMenu(shown);
  }

  // Opens the menu a history step is about, and makes its choice blink.
  function showStepMenu(at) {
    const group = at && groupById(at.group);
    if (!group || ($('faceEditor') && !$('faceEditor').hidden)) return;
    jumpToMenu({ group, option: at.option ? optionById(group, at.option) : null });
  }

  const undo = () => goToStep(state.pos - 1, true);
  const redo = () => goToStep(state.pos + 1);

  function syncSteps() {
    syncStale();
    $('undo').disabled = state.pos <= 0;
    $('redo').disabled = state.pos >= state.steps.length - 1;
    const list = $('stepList');
    list.textContent = '';
    for (let i = state.steps.length - 1; i >= 0; i--) {
      const step = state.steps[i];
      const b = document.createElement('button');
      b.type = 'button';
      b.className = i > state.pos ? 'step future' : 'step';
      b.setAttribute('aria-current', i === state.pos ? 'step' : 'false');
      const what = document.createElement('span');
      what.textContent = step.text;
      const when = document.createElement('time');
      when.textContent = new Date(step.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      b.append(what, when);
      b.addEventListener('click', () => goToStep(i));
      list.appendChild(b);
    }
  }

  // French puts a space before the colon, English does not.
  const colon = () => (lang === 'fr' ? ' : ' : ': ');
  const quote = (text) => `"${String(text).trim().slice(0, 40)}${String(text).trim().length > 40 ? '...' : ''}"`;

  /* ---------- Controls ---------- */

  const groupById = (id) => state.cfg.options.groups.find((g) => g.id === id);
  const optionById = (group, id) => group.options.find((o) => o.id === id);

  function isSelected(group, id) {
    const v = state.selection[group.id];
    return group.type === 'multi' ? Array.isArray(v) && v.includes(id) : v === id;
  }

  function choose(group, id) {
    const was = isSelected(group, id);
    if (group.type === 'multi') {
      const list = Array.isArray(state.selection[group.id]) ? [...state.selection[group.id]] : [];
      const at = list.indexOf(id);
      if (at >= 0) list.splice(at, 1);
      else if (!group.max || list.length < group.max) list.push(id);
      state.selection[group.id] = list;
    } else {
      state.selection[group.id] = id;
    }
    // A single choice parks the free entry: it stays in its field, greyed, and comes back on a click.
    if (group.type !== 'multi' && (state.custom[group.id] || '').trim()) {
      state.parked[group.id] = state.custom[group.id];
      delete state.custom[group.id];
    }
    state.activePreset = null;
    syncControls();
    renderPresets();
    schedulePreview();
    const option = optionById(group, id);
    commit(`${label(group)}${colon()}${group.type === 'multi' ? (was ? '- ' : '+ ') : ''}${label(option)}`, { group: group.id, option: id });
    // A docked menu with a single choice closes once picked.
    const pop = document.querySelector(`details.pop[data-group="${group.id}"]`);
    if (pop && group.type !== 'multi') pop.open = false;
  }

  const payloadSelection = () => ({ ...state.selection, custom: state.custom });

  // A click on a parked free entry makes it the choice again.
  function wake(group) {
    const kept = state.parked[group.id];
    if (!kept || (state.custom[group.id] || '').trim()) return;
    delete state.parked[group.id];
    state.custom[group.id] = kept;
    state.activePreset = null;
    syncControls();
    renderPresets();
    schedulePreview();
    commit(`${label(group)}${colon()}${currentValue(group)}`, { group: group.id });
  }

  // One menu = a <details>. Section columns hold accordions; docked sections (render) open upwards from the bottom bar.
  function renderGroup(group, docked, accordionName) {
    const box = document.createElement('details');
    box.className = docked ? 'pop' : 'group';
    box.name = accordionName;
    box.dataset.group = group.id;

    const head = document.createElement('summary');
    if (docked) head.className = 'chipbtn';
    const name = document.createElement('span');
    name.className = 'g-name';
    name.textContent = label(group);
    const value = document.createElement('span');
    value.className = 'g-value';
    if (docked) {
      const words = document.createElement('span');
      words.className = 'words';
      words.append(name, value);
      head.append(icon(group.icon), words);
    } else {
      head.append(icon(group.icon), name, value);
    }
    box.appendChild(head);

    const body = document.createElement('div');
    body.className = docked ? 'pop-panel' : 'g-body';
    if (group.type === 'multi') {
      const bar = document.createElement('div');
      bar.className = 'multi-bar';
      if (group.max) {
        const hint = document.createElement('small');
        hint.className = 'g-hint';
        hint.textContent = `${t('max')} ${group.max}`;
        bar.appendChild(hint);
      }
      // Removes every choice of the menu at once.
      const clear = document.createElement('button');
      clear.type = 'button';
      clear.className = 'ghost small multi-clear';
      clear.dataset.clear = group.id;
      clear.textContent = t('clearAll');
      clear.addEventListener('click', () => {
        if (!(state.selection[group.id] || []).length) return;
        state.selection[group.id] = [];
        state.activePreset = null;
        syncControls();
        renderPresets();
        schedulePreview();
        commit(`${label(group)}${colon()}${t('cleared')}`, { group: group.id });
      });
      bar.appendChild(clear);
      body.appendChild(bar);
    }
    const tiles = document.createElement('div');
    tiles.className = 'tiles';
    for (const option of group.options) {
      // The wheel of emotions holds its options, neutral in the middle: no tiles for them.
      if (group.wheel) break;
      if (group.followHair && option.id === 'hair') continue;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tile';
      b.dataset.group = group.id;
      b.dataset.id = option.id;
      // Square thumbnail: a preview image when the option has one, else a colour swatch or a placeholder.
      const thumb = document.createElement('span');
      thumb.className = 'thumb';
      if (group.chips) {
        // Chips: the name only, no picture.
      } else if (option.img) {
        thumb.style.backgroundImage = `url("${option.img}")`;
      } else if (option.sw) {
        const sw = document.createElement('span');
        sw.className = 'sw';
        sw.style.background = option.sw;
        thumb.appendChild(sw);
      } else {
        const initial = document.createElement('span');
        initial.className = 'initial';
        initial.textContent = label(option).slice(0, 2);
        thumb.appendChild(initial);
      }
      const name2 = document.createElement('span');
      name2.textContent = label(option);
      if (group.chips) b.append(name2);
      else b.append(thumb, name2);
      b.addEventListener('click', () => choose(group, option.id));
      tiles.appendChild(b);
    }
    if (group.followHair) body.prepend(followHairToggle(group, body));
    if (group.chips) tiles.classList.add('chips');
    if (!group.wheel && !group.noTiles) body.appendChild(tiles);
    for (const inner of state.cfg.options.groups.filter((g) => g.toggleIn === group.id)) body.appendChild(toggleRow(inner));
    // A small menu that lives inside this one (eyebrow colour in Eyebrows): its choices under a title of their own.
    for (const inner of state.cfg.options.groups.filter((g) => g.mergeIn === group.id)) {
      const part = document.createElement('div');
      part.className = 'merged';
      const title = document.createElement('span');
      title.className = 'mono merged-title';
      title.textContent = label(inner);
      part.append(title, renderGroup(inner, false, 'merged').querySelector('.g-body'));
      body.appendChild(part);
    }
    if (group.wheel) body.appendChild(emotionWheel(group));
    if (group.facePanel) body.appendChild(facePanel(group));
    else if (group.editorLink) body.appendChild(faceEditorButton(group.id));

    const own = document.createElement('input');
    own.type = 'text';
    own.className = 'own';
    own.maxLength = 200;
    own.dataset.custom = group.id;
    own.placeholder = t('customPlaceholder');
    own.value = state.custom[group.id] || state.parked[group.id] || '';
    own.addEventListener('focus', () => wake(group));
    own.addEventListener('input', () => {
      delete state.parked[group.id];
      if (own.value.trim()) state.custom[group.id] = own.value;
      else delete state.custom[group.id];
      state.activePreset = null;
      syncControls();
      renderPresets();
      schedulePreview();
      commitSoon(() => `${label(group)}${colon()}${own.value.trim() ? quote(own.value) : t('cleared')}`, { group: group.id });
    });
    // A × in the field empties it (shown only when something is typed).
    const ownWrap = document.createElement('span');
    ownWrap.className = 'own-wrap';
    ownWrap.append(own, clearButton(() => {
      own.value = '';
      own.dispatchEvent(new Event('input'));
    }));
    body.appendChild(ownWrap);
    // The kind of free entry depends on the menu: none (gender), a number (age), a slider (height), a colour, or text.
    if (group.noCustom || group.color) own.hidden = true;
    if (group.customType === 'number') {
      own.type = 'number';
      own.min = group.min != null ? group.min : 0;
      own.max = group.max != null ? group.max : 120;
      own.step = 1;
      own.inputMode = 'numeric';
      own.placeholder = t('agePlaceholder');
      own.classList.add('own-number');
      body.appendChild(numberRow(group, own));
    }
    if (group.customType === 'height') {
      own.hidden = true;
      body.appendChild(heightRow(group, own));
    }
    // The field moved into a row of its own (age), or hidden: its wrapper goes too.
    if (own.parentElement !== ownWrap || own.hidden) ownWrap.hidden = true;
    if (group.refs) body.appendChild(groupRefsZone(group));
    // Colour menus: a hex code field, with a swatch that opens the system colour picker.
    if (group.color) {
      const row = document.createElement('div');
      row.className = 'hexrow';
      row.dataset.group = group.id;
      const well = document.createElement('label');
      well.className = 'well';
      well.title = t('pickColor');
      const input = document.createElement('input');
      input.type = 'color';
      input.value = '#888888';
      well.appendChild(input);
      input.addEventListener('click', () => wake(group));
      const hex = document.createElement('input');
      hex.type = 'text';
      hex.className = 'hex';
      hex.maxLength = 7;
      hex.spellcheck = false;
      hex.placeholder = t('hexPlaceholder');
      hex.addEventListener('focus', () => wake(group));
      // Eyes of two colours keep their second colour after a change of the first.
      const second = () => (group.id === 'eyeColor' ? ((state.custom[group.id] || '').split('|')[1] || '') : '');
      const apply = (value) => {
        own.value = value && second() ? `${value}|${second()}` : value;
        own.dispatchEvent(new Event('input'));
      };
      input.addEventListener('input', () => {
        hex.value = input.value.toUpperCase();
        apply(hex.value);
      });
      hex.addEventListener('input', () => {
        const v = hex.value.trim().replace(/^([0-9a-f]{6})$/i, '#$1').toUpperCase();
        if (/^#[0-9A-F]{6}$/.test(v)) apply(v);
        else if (!v && /^#[0-9a-f]{6}$/i.test(own.value.trim())) apply('');
      });
      // Reset: drops the custom colour (kept or not), the choice above applies again.
      const reset = document.createElement('button');
      reset.type = 'button';
      reset.className = 'ghost small hex-reset';
      reset.textContent = '×';
      reset.title = t('resetColor');
      reset.setAttribute('aria-label', t('resetColor'));
      reset.addEventListener('click', () => {
        delete state.parked[group.id];
        hex.value = '';
        apply('');
      });
      row.append(well, hex, reset);
      body.insertBefore(row, ownWrap);
    }
    box.appendChild(body);
    return box;
  }

  /* ---------- Parametric face: sliders with notches, and a schematic face that follows them ---------- */

  // Slider positions (0 to 100, 50 = neutral) live next to the free text of their menu, under "~<menu>".
  // A choice in the tiles puts the sliders at its notch ("at" in options.json).
  function sliderValues(group) {
    const vals = {};
    for (const sl of group.sliders || []) vals[sl.id] = 50;
    const kept = state.custom[group.id] ? state.custom[`~${group.id}`] : '';
    if (kept) {
      for (const pair of kept.split(',')) {
        const [k, v] = pair.split(':');
        if (k in vals && Number.isFinite(Number(v))) vals[k] = Number(v);
      }
      return vals;
    }
    const option = optionById(group, state.selection[group.id]);
    return { ...vals, ...((option && option.at) || {}) };
  }
  // Five steps per slider: very, slightly, neutral, slightly, very (the words come from options.json).
  const level = (v) => (v < 15 ? 0 : v < 38 ? 1 : v <= 62 ? 2 : v <= 85 ? 3 : 4);
  function sliderPhrase(group, vals) {
    const adjectives = [];
    const clauses = [];
    for (const sl of group.sliders) {
      const word = sl.words[level(vals[sl.id])];
      if (!word) continue;
      if (sl.noun) clauses.push(`${word} ${sl.noun}`);
      else adjectives.push(word);
    }
    const main = adjectives.length ? `${adjectives.join(', ')}${group.noun ? ` ${group.noun}` : ''}` : '';
    return [main, ...clauses].filter(Boolean).join(', ');
  }
  function setSlider(group, id, value) {
    const vals = sliderValues(group);
    vals[id] = value;
    const phrase = sliderPhrase(group, vals);
    delete state.parked[group.id];
    if (phrase) {
      state.custom[group.id] = phrase;
      state.custom[`~${group.id}`] = Object.entries(vals).map(([k, v]) => `${k}:${v}`).join(',');
    } else {
      // Every slider back in the middle: the neutral choice.
      delete state.custom[group.id];
      delete state.custom[`~${group.id}`];
      if (group.neutral) state.selection[group.id] = group.neutral;
    }
    state.activePreset = null;
    syncControls();
    renderPresets();
    schedulePreview();
    commitSoon(() => `${label(group)}${colon()}${phrase || label(optionById(group, group.neutral) || {})}`, { group: group.id });
  }

  // Colours of the two eyes: the chosen colour, or two different ones.
  function eyeColours() {
    const group = groupById('eyeColor');
    const own = (state.custom.eyeColor || '').trim();
    const option = optionById(group, state.selection.eyeColor);
    const base = (option && option.sw) || '#6b4a2b';
    const [a, b] = own.split('|');
    const first = /^#[0-9a-f]{6}$/i.test(a || '') ? a : base;
    return [first, /^#[0-9a-f]{6}$/i.test(b || '') ? b : first];
  }

  // Smooth closed (or open) path through points (Catmull-Rom turned into Bezier curves).
  function smoothPath(pts, closed = true) {
    const n = pts.length;
    const at = (k) => pts[closed ? (k + n) % n : Math.max(0, Math.min(n - 1, k))];
    const f = (v) => v.toFixed(1);
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let k = 0; k < (closed ? n : n - 1); k++) {
      const [p0, p1, p2, p3] = [at(k - 1), at(k), at(k + 1), at(k + 2)];
      d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
    }
    return closed ? `${d}Z` : d;
  }
  // Mirror of points on the right half, for a symmetric outline (right side top to bottom, then the left back up).
  const mirrored = (cx, right) => [...right, ...right.slice().reverse().map(([x, y]) => [2 * cx - x, y])];

  // Colours of the face drawing: the chosen skin, hair (for the brows) and eyes.
  // Eyebrows: the hair colour unless "same as hair" is unticked.
  const followsHair = () => state.selection.browColor === 'hair' && !(state.custom.browColor || '').trim();
  const browColour = (hair) => (followsHair() ? hair : swatch('browColor', hair));

  // "Same colour as the hair" box of a menu that follows the hair (eyebrows): ticked, the colours are hidden.
  function followHairToggle(group, holder) {
    const row = document.createElement('label');
    row.className = 'follow-hair';
    const box = document.createElement('input');
    box.type = 'checkbox';
    const words = document.createElement('span');
    words.textContent = t('sameAsHair');
    // Hair comes later in the menus: a link goes there, so nobody has to wonder what "the hair" is.
    const link = document.createElement('button');
    link.type = 'button';
    link.className = 'link-btn';
    link.textContent = `${t('hairLink')} →`;
    link.addEventListener('click', (e) => {
      e.preventDefault();
      if ($('faceEditor') && !$('faceEditor').hidden) closeFaceEditor();
      jumpToMenu({ group: groupById('hairColor'), option: null });
    });
    row.append(box, words, link);
    box.addEventListener('change', () => {
      if (box.checked) {
        delete state.parked[group.id];
        setColour(group.id, '');
        choose(group, 'hair');
      } else {
        // Starts from the hair colour, ready to be changed.
        setColour(group.id, swatch('hairColor', '#3b2417'));
      }
    });
    row.sync = () => {
      box.checked = followsHair();
      holder.classList.toggle('follow-on', box.checked);
    };
    return row;
  }

  // A yes/no group as a box (cleft chin, inside the Chin menu and its block in the face editor).
  function toggleRow(group) {
    const row = document.createElement('label');
    row.className = 'follow-hair toggle-row';
    const box = document.createElement('input');
    box.type = 'checkbox';
    const words = document.createElement('span');
    words.textContent = label(group);
    row.append(box, words);
    box.addEventListener('change', () => choose(group, box.checked ? 'yes' : 'no'));
    row.sync = () => {
      box.checked = state.selection[group.id] === 'yes';
    };
    return row;
  }

  function swatch(groupId, fallback) {
    const group = groupById(groupId);
    const own = (state.custom[groupId] || '').trim().split('|')[0];
    if (/^#[0-9a-f]{6}$/i.test(own)) return own;
    const option = group && optionById(group, state.selection[groupId]);
    return (option && option.sw) || fallback;
  }
  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)));
    return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  }

  let faceSeq = 0;
  // Drawing style of the face: 'avatar' (flat colours) or 'plate' (anatomy plate: ink lines on paper, construction guides).
  let faceStyle = read('kara-face-style') === 'avatar' ? 'avatar' : 'plate';
  // Construction lines of the anatomy plate (dashed circle, thirds, A B C): can be hidden, e.g. before using the drawing as a reference image.
  let faceGuides = read('kara-face-lines') !== '0';
  // Which side of the head the drawings show: front or profile (the guide sent to the models stays the front).
  let faceView = read('kara-face-view') === 'profile' ? 'profile' : 'front';
  // out: 'control' (lines only, open skull so the hair stays free: the image for ControlNet) or 'ref' (flat colours: a reference image).
  // An ear seen from the front: an oval, its top drawn out to a point when the tip slider is high.
  function earFront(x, y, rx, ry, side, tip, attrs) {
    const p = Math.max(0, tip - 55) / 45;
    const top = [x + side * rx * (0.3 + 0.5 * p), y - ry * (1 + 0.9 * p)];
    const d = smoothPath([[x, y - ry * 0.9], top, [x + side * rx, y - ry * 0.2], [x + side * rx * 0.8, y + ry * 0.6], [x + side * rx * 0.1, y + ry], [x - side * rx * 0.4, y + ry * 0.2]]);
    return `<path d="${d}" ${attrs}/>`;
  }

  // Face drawing seen from the side (looking left), with the same settings as the front view.
  function profileSvg(focus, edit) {
    const plate = faceStyle === 'plate';
    const ink = '#4a3a2c';
    const paper = '#f1ebdd';
    const c = (avatar, inPlate) => (plate ? inPlate : avatar);
    const uid = `fp${(faceSeq += 1)}`;
    const g = (id) => sliderValues(groupById(id));
    const f = g('faceShape');
    const e = g('eyeShape');
    const n = g('nose');
    const m = g('mouth');
    const [c1] = eyeColours();
    const skin = swatch('skin', '#d9a97c');
    const hair = swatch('hairColor', '#3b2417');
    const browC = browColour(hair);
    const lipColour = state.selection.lipColor === 'natural' && !(state.custom.lipColor || '').trim() ? shade(skin, -0.28) : swatch('lipColor', shade(skin, -0.28));
    const cy = 106;
    const h = 64 + (f.length - 50) * 0.26;
    const j = f.jaw / 100;
    const depth = 92 + (f.width - 50) * 0.12;
    const fx = 56;
    const eyeY = cy + h * 0.04;
    const ew = 11 * (0.75 + e.size / 200);
    const eh = ew * 0.48;
    const browY = eyeY - eh * 2.6;
    const noseLen = 24 + (n.length - 50) * 0.18;
    const nasion = [fx + 5, eyeY - 2];
    const baseY = nasion[1] + noseLen;
    // Limits, so that the nose never sinks into the face: the tip always juts out a little, never hangs lower than the nostril,
    // and the bridge (even deeply scooped) stays in front of the line of the nasion.
    const tipX = Math.min(fx - 6, fx - 9 - (n.length - 50) * 0.1 - (n.width - 50) * 0.02);
    const tipY = Math.min(baseY + 1, baseY - 2 + (50 - n.tip) * 0.09);
    const bump = (n.bridge - 50) * 0.2;
    const bridgeMid = [Math.min((nasion[0] + tipX) / 2 - bump, nasion[0] - 0.5), (nasion[1] + tipY) / 2];
    const mouthY = baseY + (cy + h - baseY) * 0.38;
    const lip = 1.5 + m.fullness * 0.035;
    const chinY = cy + h * 0.96;
    const ch = g('chin');
    const ea = g('ears');
    const fo = g('forehead');
    const br = g('brows');
    const browYp = browY - (br.height - 50) * 0.08;
    const earK = 0.75 + ea.size / 200;
    // Forehead: higher, sloping back, with a brow ridge that juts out.
    const foreH = (fo.height - 50) * 0.12;
    const slope = (fo.slope - 50) * 0.16;
    const ridge = (fo.ridge - 50) * 0.06;
    // Jaw angle: further back and higher when the jaw is soft, sharper and lower when square.
    const jawPt = [fx + depth * (0.5 - 0.06 * j), cy + h * (0.5 + 0.14 * j)];
    const front = [
      [fx + depth * 0.45 + slope * 0.6, cy - h - foreH],
      [fx + 10 + slope, cy - h * 0.82 - foreH * 0.8],
      [fx + 1 + slope * 0.5, cy - h * 0.4 - foreH * 0.4],
      [fx - 1 - ridge, browY + 1],
      nasion,
      bridgeMid,
      [tipX, tipY],
      [fx - 2, baseY + 2],
      [fx + 3, baseY + 3],
      [fx - lip + 1, mouthY - 3],
      [fx + 3, mouthY],
      [fx - lip + 2, mouthY + 3.5],
      [fx + 4, mouthY + 8],
      [fx + 1 - j * 2 - (ch.jut - 50) * 0.12, chinY - 4],
      [fx + 9, chinY + 1],
      [fx + depth * 0.28, chinY - 2 - j * 2],
      jawPt,
      // Behind the jaw: down to the neck, no notch under the ear.
      [fx + depth * 0.64, cy + h * 0.5],
      [fx + depth * 0.86, cy + h * 0.5],
      [fx + depth * 1.0, cy + h * 0.05],
      [fx + depth * 1.02, cy - h * 0.45],
      [fx + depth * 0.82, cy - h * 0.88 - foreH * 0.5],
    ];
    const head = smoothPath(front);
    // Neck and shoulders: the throat under the jaw, the nape behind, down to the chest and the back.
    const neck = smoothPath([
      [fx + depth * 0.3, chinY - 6],
      [fx + depth * 0.32, chinY + 20],
      [fx + depth * 0.18, chinY + 40],
      [fx - 6, 238],
      [fx + depth * 1.25, 238],
      [fx + depth * 1.0, chinY + 30],
      [fx + depth * 0.9, cy + h * 0.55],
      [fx + depth * 0.66, cy + h * 0.45],
      [fx + depth * 0.42, cy + h * 0.5],
    ]);
    const line = plate ? ` stroke="${ink}" stroke-width="1.1" stroke-linejoin="round"` : '';
    const ex = fx + 9;
    const eyeShape = `M${ex - ew * 0.15} ${eyeY - eh * 0.2}Q${ex + ew * 0.5} ${eyeY - eh * 1.1} ${ex + ew * 0.75} ${eyeY - eh * 0.1 - (e.tilt - 50) * 0.04}Q${ex + ew * 0.45} ${eyeY + eh * 0.9} ${ex - ew * 0.1} ${eyeY + eh * 0.25}Z`;
    const guide = (x1, y1, x2, y2) => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
    const guides = !plate || !faceGuides ? '' : `<g fill="none" stroke="#a0522d" stroke-width=".5" stroke-dasharray="2 2" opacity=".7">
        <circle cx="${(fx + depth * 0.55).toFixed(1)}" cy="${(cy - h * 0.28).toFixed(1)}" r="${(depth * 0.45).toFixed(1)}"/>
        ${[browY, eyeY, baseY, mouthY, chinY].map((y) => guide(fx - 22, y, fx + depth + 8, y)).join('')}
        ${guide(fx + depth * 0.62, cy - h - 6, fx + depth * 0.62, chinY + 8)}
      </g>`;
    // The marks are drawn after the mirror, at the left end of the lines (the lines end at 200 - (fx + depth + 8) once mirrored).
    const letters = !plate || !faceGuides ? '' : `<g fill="#a0522d" font-family="monospace" font-size="5" opacity=".8" text-anchor="end">
        ${[[browY, 'A'], [baseY, 'B'], [chinY, 'C']].map(([y, k]) => `<text x="${(200 - (fx + depth + 8) - 3).toFixed(1)}" y="${(y + 1.7).toFixed(1)}">${k}</text>`).join('')}
      </g>`;
    const handles = !edit ? '' : [
      [tipX, tipY, 'nose', 'nose.length:x:-9 nose.tip:y:-11'],
      [bridgeMid[0], bridgeMid[1], 'nose', 'nose.bridge:x:-8'],
      [fx - lip + 1, mouthY - 3, 'mouth', 'mouth.fullness:x:-25'],
      [fx + 1 - j * 2 - (ch.jut - 50) * 0.12, chinY - 4, 'chin', 'chin.jut:x:-8'],
      [fx + depth * 0.6 + 6 * earK, eyeY + 8 - h * 0.12, 'ears', 'ears.size:y:-9 ears.tip:x:10'],
      [fx + 10 + slope, cy - h * 0.82 - foreH * 0.8, 'forehead', 'forehead.slope:x:6 forehead.height:y:-8'],
      [fx - 1 - ridge, browY + 1, 'forehead', 'forehead.ridge:x:-12'],
      [fx + 10, browYp - 2 - br.arch * 0.04, 'brows', 'brows.arch:y:-14 brows.thick:x:10'],
      [fx + 20 + (br.length - 50) * 0.1, browYp - 1 - (br.tail - 50) * 0.04, 'brows', 'brows.length:x:10 brows.tail:y:-14'],
      [fx + 2 - ridge * 0.5, browYp - 1 + (br.angle - 50) * 0.05 + 4, 'brows', 'brows.height:y:-10'],
      [jawPt[0], jawPt[1], 'faceShape', 'faceShape.jaw:y:8'],
      [fx + depth * 1.02, cy - h * 0.45, 'faceShape', 'faceShape.width:x:8'],
      [ex + ew * 0.75, eyeY, 'eyeShape', 'eyeShape.size:x:9 eyeShape.tilt:y:-9'],
    ].map(([x0, y, g2, map0]) => {
      const x = 200 - x0;
      const map = map0.replace(/:x:(-?[\d.]+)/g, (m, k) => `:x:${-Number(k)}`);
      return `<g class="fp-h${focus === g2 ? ' on' : ''}" data-h="${map}" data-g="${g2}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" class="fp-hit"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" class="fp-dot"/></g>`;
    }).join('');
    return `<svg viewBox="0 0 200 230" aria-hidden="true">
      <defs><radialGradient id="${uid}s" cx="60%" cy="38%" r="70%"><stop offset="0" stop-color="${shade(skin, 0.14)}"/><stop offset=".7" stop-color="${skin}"/><stop offset="1" stop-color="${shade(skin, -0.22)}"/></radialGradient></defs>
      ${plate ? `<rect width="200" height="230" fill="${paper}"/>` : ''}
      <g transform="translate(200 0) scale(-1 1)">
      <path d="${neck}" fill="${c(shade(skin, -0.18), paper)}"${line}/>
      <path d="${head}" fill="${c(`url(#${uid}s)`, paper)}"${line}/>
      ${earFront(fx + depth * 0.6, eyeY + 8, 6 * earK, h * 0.17 * earK, 1, ea.tip, `fill="${c(shade(skin, -0.1), paper)}"${line || ` stroke="${shade(skin, -0.3)}" stroke-width=".8"`}`)}
      <path d="M${fx + depth * 0.62 - 1.5} ${eyeY + 3}q3 5 0 10" fill="none" stroke="${c(shade(skin, -0.35), ink)}" stroke-width=".8" opacity=".7"/>
      ${guides}
      <path d="M${fx + 1 - ridge * 0.5} ${browYp - 1 + (br.angle - 50) * 0.05}Q${fx + 10} ${browYp - 1.5 - br.arch * 0.04} ${fx + 20 + (br.length - 50) * 0.1} ${browYp - 1 - (br.tail - 50) * 0.04}" fill="none" stroke="${c(browC, ink)}" stroke-width="${(0.9 + br.thick * 0.035).toFixed(2)}" stroke-linecap="round" opacity="${c('.9', '.75')}"/>
      <path d="${eyeShape}" fill="${c('#f4f1ea', '#fbf8f1')}"${plate ? ` stroke="${ink}" stroke-width=".7"` : ''}/>
      <ellipse cx="${ex + ew * 0.12}" cy="${eyeY}" rx="${eh * 0.35}" ry="${eh * 0.8}" fill="${c1}"${plate ? ' opacity=".75"' : ''}/>
      <path d="M${ex - ew * 0.15} ${eyeY - eh * 0.2}Q${ex + ew * 0.5} ${eyeY - eh * 1.1} ${ex + ew * 0.75} ${eyeY - eh * 0.1 - (e.tilt - 50) * 0.04}" fill="none" stroke="${c(shade(skin, -0.75), ink)}" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M${tipX + 5} ${baseY - 1}q3 -2 6 1" fill="none" stroke="${c(shade(skin, -0.5), ink)}" stroke-width="1" stroke-linecap="round"/>
      <path d="M${fx - lip + 1} ${mouthY - 3}Q${fx + 1} ${mouthY - 1} ${fx + 3} ${mouthY}Q${fx + 1} ${mouthY + 1} ${fx - lip + 2} ${mouthY + 3.5}" fill="${lipColour}"${plate ? ` fill-opacity=".45"${line}` : ''}/>
      <path d="M${fx + 1} ${mouthY}L${fx + 7} ${mouthY + 0.5}" stroke="${c(shade(lipColour, -0.45), ink)}" stroke-width="1" stroke-linecap="round"/>
      </g>
      ${letters}
      ${handles}
    </svg>`;
  }

  // Face editor: download the drawing as a PNG
  async function faceDrawingBlob(view, blur, style, guides) {
    const keep = [faceView, faceStyle, faceGuides];
    if (view) faceView = view;
    if (style) faceStyle = style;
    if (guides !== undefined) faceGuides = guides;
    const plateLook = faceStyle === 'plate';
    let svg;
    try {
      svg = faceSvg(null, false).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="230" ');
    } finally {
      [faceView, faceStyle, faceGuides] = keep;
    }
    const img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = 1000;
    canvas.height = 1150;
    const ctx = canvas.getContext('2d');
    if (blur) {
      // Blurred like the drawing Kara sends to the models: they take the proportions, not the drawn lines.
      ctx.fillStyle = plateLook ? '#f1ebdd' : '#e9e9e6';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.filter = `blur(${blur}px)`;
    }
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    ctx.filter = 'none';
    return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  }

  // Export pack: the schematic drawings (front and profile, sharp and blurred) and the prompt, to use the face outside Kara.
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();
  function crc32Bytes(u8) {
    let c = 0xffffffff;
    for (let i = 0; i < u8.length; i++) c = CRC_TABLE[(c ^ u8[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }
  // A zip without compression (the PNG files are already compressed), written by hand: no dependency.
  function makeZip(files) {
    const enc = new TextEncoder();
    const now = new Date();
    const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    const parts = [];
    const central = [];
    let offset = 0;
    for (const { name, data } of files) {
      const nameBuf = enc.encode(name);
      const crc = crc32Bytes(data);
      const local = new DataView(new ArrayBuffer(30));
      local.setUint32(0, 0x04034b50, true);
      local.setUint16(4, 20, true);
      local.setUint16(6, 0x0800, true);
      local.setUint16(10, time, true);
      local.setUint16(12, date, true);
      local.setUint32(14, crc, true);
      local.setUint32(18, data.length, true);
      local.setUint32(22, data.length, true);
      local.setUint16(26, nameBuf.length, true);
      parts.push(local, nameBuf, data);
      const head = new DataView(new ArrayBuffer(46));
      head.setUint32(0, 0x02014b50, true);
      head.setUint16(4, 20, true);
      head.setUint16(6, 20, true);
      head.setUint16(8, 0x0800, true);
      head.setUint16(12, time, true);
      head.setUint16(14, date, true);
      head.setUint32(16, crc, true);
      head.setUint32(20, data.length, true);
      head.setUint32(24, data.length, true);
      head.setUint16(28, nameBuf.length, true);
      head.setUint32(42, offset, true);
      central.push(head, nameBuf);
      offset += 30 + nameBuf.length + data.length;
    }
    let size = 0;
    for (const c of central) size += c.byteLength;
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, files.length, true);
    end.setUint16(10, files.length, true);
    end.setUint32(12, size, true);
    end.setUint32(16, offset, true);
    return new Blob([...parts, ...central, end], { type: 'application/zip' });
  }
  // The export pack asks first which kinds of drawing to export (a small form with check boxes).
  const PACK_LOOKS = [
    { id: 'avatar', style: 'avatar', lines: false, name: 'packLookAvatar', hint: 'packLookAvatarHint' },
    { id: 'plate', style: 'plate', lines: false, name: 'packLookPlate', hint: 'packLookPlateHint' },
    { id: 'plate-with-guide-lines', style: 'plate', lines: true, name: 'packLookLines', hint: 'packLookLinesHint' },
  ];
  function askPackLooks() {
    return new Promise((resolve) => {
      let saved = [];
      try {
        saved = JSON.parse(read('kara-pack-looks') || '[]');
      } catch (err) {
        saved = [];
      }
      const dlg = document.createElement('dialog');
      dlg.className = 'ask';
      const title = document.createElement('p');
      title.textContent = t('packDlgTitle');
      title.style.marginBottom = '12px';
      const list = document.createElement('div');
      list.className = 'pack-looks';
      const boxes = [];
      for (const look of PACK_LOOKS) {
        const row = document.createElement('label');
        row.className = 'guide-toggle';
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.checked = saved.length ? saved.includes(look.id) : look.id === 'avatar';
        const text = document.createElement('span');
        text.textContent = t(look.name);
        const hint = document.createElement('small');
        hint.textContent = t(look.hint);
        row.append(input, text, hint);
        list.appendChild(row);
        boxes.push([look, input]);
      }
      const row = document.createElement('div');
      row.className = 'ask-actions';
      const no = document.createElement('button');
      no.type = 'button';
      no.className = 'ghost small';
      no.textContent = t('cancel');
      const yes = document.createElement('button');
      yes.type = 'button';
      yes.className = 'primary small';
      yes.textContent = t('packExport');
      row.append(no, yes);
      const note = document.createElement('p');
      note.className = 'pack-note';
      note.textContent = t('packNote');
      dlg.append(title, list, note, row);
      document.body.appendChild(dlg);
      const chosen = () => boxes.filter(([, input]) => input.checked).map(([look]) => look);
      const sync = () => {
        yes.disabled = !chosen().length;
      };
      for (const [, input] of boxes) input.addEventListener('change', sync);
      sync();
      const done = (answer) => {
        dlg.close();
        dlg.remove();
        resolve(answer);
      };
      no.addEventListener('click', () => done(null));
      yes.addEventListener('click', () => {
        const looks = chosen();
        store('kara-pack-looks', JSON.stringify(looks.map((l) => l.id)));
        done(looks);
      });
      dlg.addEventListener('cancel', (e) => {
        e.preventDefault();
        done(null);
      });
      dlg.addEventListener('click', (e) => {
        if (e.target === dlg) done(null);
      });
      dlg.addEventListener('keydown', (e) => e.stopPropagation());
      dlg.showModal();
      yes.focus();
    });
  }
  async function downloadFacePack(looks) {
    const btn = $('facePack');
    if (btn) btn.disabled = true;
    try {
      const bytes = async (blob) => new Uint8Array(await blob.arrayBuffer());
      const enc = new TextEncoder();
      // The three face-only prompts, as Kara would send them with the blurred drawings as reference images.
      const gcd = (x, y) => (y ? gcd(y, x % y) : x);
      const kinds = [
        ['front', 'packFront', 'face-front.png'],
        ['profile', 'packProfile', 'face-profile.png'],
        ['both', 'packBoth', 'face-front.png + face-profile.png'],
      ];
      const prompts = [];
      for (const [kind, key, use] of kinds) {
        const data = await postJson('/api/preview', { selection: payloadSelection(), extra: state.extra, model: state.model, render: renderPayload(), pack: kind });
        const g = gcd(data.width, data.height);
        const head = [
          t(key),
          `${t('packUse')} ${use}`,
          t('packFormat').replace('{size}', `${data.width} x ${data.height}`).replace('{ratio}', `${data.width / g}:${data.height / g}`),
        ].join('\n');
        prompts.push([`prompt-${kind}.txt`, `${head}\n\n${data.prompt}\n`]);
      }
      // One folder per kind of drawing: the blurred drawings and the prompts together, the sharp ones in a sub folder.
      const files = [];
      for (const look of looks) {
        for (const view of ['front', 'profile']) {
          files.push({ name: `${look.id}/face-${view}.png`, data: await bytes(await faceDrawingBlob(view, 8, look.style, look.lines)) });
          files.push({ name: `${look.id}/sharp/face-${view}.png`, data: await bytes(await faceDrawingBlob(view, 0, look.style, look.lines)) });
        }
        for (const [name, text] of prompts) files.push({ name: `${look.id}/${name}`, data: enc.encode(text) });
      }
      files.push({ name: 'README.txt', data: enc.encode(`${t('packReadme')}\n`) });
      const pad = (n) => String(n).padStart(2, '0');
      const now = new Date();
      const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
      const url = URL.createObjectURL(makeZip(files));
      const link = document.createElement('a');
      link.href = url;
      link.download = `${slug(state.name) || 'character'}_face-pack_${stamp}.zip`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      console.error('Face pack export failed', err);
      showNote(t('copyFailed'));
    } finally {
      if (btn) btn.disabled = false;
    }
  }

// Right click on the face drawing: same small menu as on the generated image.
  function faceMenu(e) {
    e.preventDefault();
    closeImageMenu();
    const menu = document.createElement('div');
    menu.className = 'img-menu';
    menu.id = 'imgMenu';
    const save = document.createElement('button');
    save.type = 'button';
    save.textContent = t('download');
    save.addEventListener('click', () => {
      closeImageMenu();
      downloadFaceDrawing(true);
    });
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.textContent = t('copyImage');
    copy.addEventListener('click', async () => {
      closeImageMenu();
      try {
        const blob = await faceDrawingBlob();
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        showNote(t('copied'));
      } catch (err) {
        showNote(t('copyFailed'));
      }
    });
    menu.append(save, copy);
    document.body.appendChild(menu);
    menu.style.left = `${Math.min(e.clientX, window.innerWidth - menu.offsetWidth - 8)}px`;
    menu.style.top = `${Math.min(e.clientY, window.innerHeight - menu.offsetHeight - 8)}px`;
  }
  async function downloadFaceDrawing(ask) {
    let blob = null;
    try {
      blob = await faceDrawingBlob();
    } catch (err) {
      console.error('Face drawing export failed', err);
    }
    if (!blob) return;
    const pad = (n) => String(n).padStart(2, '0');
    const now = new Date();
    const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
    const view = faceView === 'profile' ? 'profile' : 'front';
    const look = faceStyle === 'plate' ? 'lines' : 'colours';
    
    const charName = slug(state.name) || 'character';
    const fileName = `${charName}_face-${view}-${look}_${stamp}.png`;
    if (ask) {
      await saveWithDialog(blob, fileName);
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  
function addFaceDownload(root) {
    let btn = $('faceDownload');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'faceDownload';
      btn.className = 'fe-download-btn';
      btn.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px; vertical-align: -2px;">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
          <polyline points="7 10 12 15 17 10"></polyline>
          <line x1="12" y1="15" x2="12" y2="3"></line>
        </svg>
        <span class="fe-download-text">Download PNG</span>
      `;
      btn.addEventListener('click', downloadFaceDrawing);
      
      // Find the "Done" button or header action area to position dynamically
      const doneBtn = root.querySelector('button.primary') || root.querySelector('#feDone') || root.lastElementChild;
      if (doneBtn && doneBtn.parentNode) {
        // Insert right before the Done button so they flow naturally together
        doneBtn.parentNode.style.display = 'flex';
        doneBtn.parentNode.style.alignItems = 'center';
        doneBtn.parentNode.style.gap = '10px';
        doneBtn.parentNode.insertBefore(btn, doneBtn);
      } else {
        root.appendChild(btn);
      }
    }
    
    let pack = $('facePack');
    if (!pack) {
      pack = document.createElement('button');
      pack.type = 'button';
      pack.id = 'facePack';
      pack.className = 'fe-download-btn';
      pack.addEventListener('click', async () => {
        const looks = await askPackLooks();
        if (looks) downloadFacePack(looks);
      });
      btn.after(pack);
    }
    pack.textContent = t('packButton');
    pack.title = t('packTip');
    const fr = (document.documentElement.lang || '').toLowerCase().startsWith('fr');
    const textSpan = btn.querySelector('.fe-download-text');
    if (textSpan) {
      textSpan.textContent = fr ? 'Télécharger en PNG' : 'Download PNG';
    }
    btn.title = fr ? 'Télécharger ce dessin en image PNG' : 'Download this drawing as a PNG image';
  }

  function faceSvg(focus, edit, out) {
    if (!out && faceView === 'profile') return profileSvg(focus, edit);
    const plate = out ? out === 'control' : faceStyle === 'plate';
    const ink = '#4a3a2c';
    const paper = out === 'control' ? '#fff' : '#f1ebdd';
    // One colour in each style.
    const c = (avatar, inPlate) => (plate ? inPlate : avatar);
    // Ids unique to each drawing: a gradient or clip defined in a hidden (closed) menu would not paint.
    const uid = `fp${(faceSeq += 1)}`;
    const g = (id) => sliderValues(groupById(id));
    const f = g('faceShape');
    const e = g('eyeShape');
    const n = g('nose');
    const m = g('mouth');
    const [c1, c2] = eyeColours();
    const skin = swatch('skin', '#d9a97c');
    const hair = swatch('hairColor', '#3b2417');
    const browC = browColour(hair);
    const cx = 100;
    const cy = 106;
    const w = 46 + (f.width - 50) * 0.26;
    const h = 64 + (f.length - 50) * 0.26;
    const j = f.jaw / 100;
    const ch = g('chin');
    const ea = g('ears');
    const fo = g('forehead');
    const br = g('brows');
    // Forehead: a higher one raises the top of the head.
    const foreH = (fo.height - 50) * 0.12;
    // Chin: broader or pointed, a little lower when it juts out.
    const chinW = (ch.width - 50) * 0.003;
    const chinDrop = (ch.jut - 50) * 0.04;
    const earK = 0.75 + ea.size / 200;
    const earOut = (ea.out - 50) * 0.05;
    // Head outline, right half: crown, temple, cheekbone, jaw corner, chin.
    const head = smoothPath(mirrored(cx, [
      [cx, cy - h - foreH],
      [cx + w * 0.72, cy - h * 0.82 - foreH * 0.8],
      [cx + w, cy - h * 0.3],
      [cx + w * 0.98, cy + h * 0.15],
      [cx + w * (0.6 + 0.32 * j), cy + h * (0.6 + 0.1 * j)],
      [cx + w * (0.16 + 0.22 * j + chinW), cy + h * 0.96 + chinDrop],
    ]).filter((p, k, all) => k === 0 || k !== all.length - 1 || p[0] !== cx));
    // For ControlNet: the face from the temples down only, no skull to copy.
    const jawR = [cx + w * (0.6 + 0.32 * j), cy + h * (0.6 + 0.1 * j)];
    const chinR = [cx + w * (0.16 + 0.22 * j + chinW), cy + h * 0.96 + chinDrop];
    const faceLow = smoothPath([[cx + w, cy - h * 0.3], [cx + w * 0.98, cy + h * 0.15], jawR, chinR, [2 * cx - chinR[0], chinR[1]], [2 * cx - jawR[0], jawR[1]], [cx - w * 0.98, cy + h * 0.15], [cx - w, cy - h * 0.3]], false);
    const eyeY = cy + h * 0.04;
    const ew = 11 * (0.75 + e.size / 200);
    // Eye spacing, never so close that the eyes (or the brows) touch.
    const d = Math.max(ew + 3, 19 + (e.spacing - 50) * 0.16);
    const eh = ew * 0.48;
    const tilt = (e.tilt - 50) * 0.28;
    const eye = (x, side, colour, k) => {
      const outer = x + ew * side;
      const inner = x - ew * side;
      const shape = `M${inner} ${eyeY}Q${x - ew * 0.2 * side} ${eyeY - eh * 1.5} ${outer} ${eyeY - eh * 0.1}Q${x} ${eyeY + eh * 1.25} ${inner} ${eyeY}Z`;
      return `<g transform="rotate(${-tilt * side} ${x} ${eyeY})">
        <clipPath id="${uid}e${k}"><path d="${shape}"/></clipPath>
        <path d="${shape}" fill="${c('#f4f1ea', '#fbf8f1')}"${plate ? ` stroke="${ink}" stroke-width=".7"` : ''}/>
        <g clip-path="url(#${uid}e${k})"><circle cx="${x}" cy="${eyeY}" r="${eh * 1.05}" fill="${colour}"${plate ? ` opacity=".75" stroke="${ink}" stroke-width=".6"` : ''}/><circle cx="${x}" cy="${eyeY}" r="${eh * 0.45}" fill="${c('#0b0b0b', ink)}"/><circle cx="${x + eh * 0.35}" cy="${eyeY - eh * 0.35}" r="${eh * 0.2}" fill="#fff" opacity=".85"/></g>
        <path d="M${inner} ${eyeY}Q${x - ew * 0.2 * side} ${eyeY - eh * 1.5} ${outer} ${eyeY - eh * 0.1}" fill="none" stroke="${c(shade(skin, -0.75), ink)}" stroke-width="${c(1.6, 1.2)}" stroke-linecap="round"/>
        <path d="M${inner + ew * 0.2 * side} ${eyeY - eh * 1.25}Q${x} ${eyeY - eh * 2.1} ${outer} ${eyeY - eh * 0.75}" fill="none" stroke="${c(shade(skin, -0.35), ink)}" stroke-width=".9" opacity=".6"/>
      </g>`;
    };
    const browY = eyeY - eh * 2.6;
    // Brows: thickness, arch (the peak goes up) and angle (the inner end goes down when frowning).
    const bTh = 0.5 + br.thick * 0.026;
    const bArch = 0.4 + br.arch * 0.045;
    const bAng = (br.angle - 50) * 0.07;
    const unibrow = state.selection.browJoin === 'yes';
    // Length (the outer end), height above the eye, spacing (the whole brow moves sideways) and tail (the outer end goes up or down).
    const kLen = 1 + (br.length - 50) * 0.008;
    const by = browY - (br.height - 50) * 0.08;
    const dB = Math.max(ew * 1.05 + 0.4, d + (br.gap - 50) * 0.12);
    const tailY = -(br.tail - 50) * 0.05;
    const brow = (x, side) => smoothPath([
      [x - ew * 1.05 * side, by + 2.4 + bAng - bTh * 0.6],
      [x - ew * 0.2 * side, by - bArch - bTh * 0.5],
      [x + ew * 1.15 * kLen * side, by + 1.1 - bAng * 0.3 + tailY],
      [x + ew * 1.1 * kLen * side, by + 1.1 - bAng * 0.3 + tailY + bTh * 0.4],
      [x - ew * 0.2 * side, by - bArch + bTh * 0.6],
      [x - ew * 1.05 * side, by + 2.4 + bAng + bTh * 0.7],
    ]);
    const noseTop = eyeY + 2;
    const noseBot = eyeY + 26 + (n.length - 50) * 0.18;
    const nw = 7.5 + (n.width - 50) * 0.09;
    const bulge = (n.bridge - 50) * 0.16;
    const tipY = noseBot + (50 - n.tip) * 0.07;
    // For ControlNet (out 'control') the bridge line is left out: it came back as a line drawn down the nose.
    const nose = `${out === 'control' ? '' : `<path d="M${cx - 4} ${noseTop}Q${cx - 5 - bulge} ${(noseTop + noseBot) / 2} ${cx - nw * 0.55} ${noseBot - 3}" fill="none" stroke="${c(shade(skin, -0.3), ink)}" stroke-width="${c(1.3, 0.9)}" stroke-linecap="round" opacity=".8"/>`}
      <ellipse cx="${cx}" cy="${tipY - 1}" rx="${nw * 0.55}" ry="${nw * 0.4}" fill="${shade(skin, 0.18)}" opacity="${c('.7', '0')}"/>
      <path d="M${cx - nw} ${noseBot - 3}Q${cx - nw * 1.15} ${noseBot + 2} ${cx - nw * 0.45} ${tipY + 2.5}Q${cx} ${tipY + 4} ${cx + nw * 0.45} ${tipY + 2.5}Q${cx + nw * 1.15} ${noseBot + 2} ${cx + nw} ${noseBot - 3}" fill="none" stroke="${c(shade(skin, -0.45), ink)}" stroke-width="${c(1.4, 1)}" stroke-linecap="round"/>
      <ellipse cx="${cx - nw * 0.42}" cy="${tipY + 1.6}" rx="${nw * 0.2}" ry="${nw * 0.1}" fill="${c(shade(skin, -0.6), ink)}"/><ellipse cx="${cx + nw * 0.42}" cy="${tipY + 1.6}" rx="${nw * 0.2}" ry="${nw * 0.1}" fill="${c(shade(skin, -0.6), ink)}"/>`;
    const mouthY = noseBot + (cy + h - noseBot) * 0.38;
    const mw = 13 + (m.width - 50) * 0.14;
    const lip = 2.2 + m.fullness * 0.055;
    // Natural lips: a darker shade of the skin.
    const lipColour = state.selection.lipColor === 'natural' && !(state.custom.lipColor || '').trim() ? shade(skin, -0.28) : swatch('lipColor', shade(skin, -0.28));
    const upper = `M${cx - mw} ${mouthY}Q${cx - mw * 0.55} ${mouthY - lip * 1.1} ${cx - mw * 0.18} ${mouthY - lip * 1.05}Q${cx} ${mouthY - lip * 0.6} ${cx + mw * 0.18} ${mouthY - lip * 1.05}Q${cx + mw * 0.55} ${mouthY - lip * 1.1} ${cx + mw} ${mouthY}Q${cx} ${mouthY + 0.8} ${cx - mw} ${mouthY}Z`;
    const lower = `M${cx - mw * 0.92} ${mouthY + 0.4}Q${cx} ${mouthY + lip * 1.9} ${cx + mw * 0.92} ${mouthY + 0.4}Q${cx} ${mouthY + 1.2} ${cx - mw * 0.92} ${mouthY + 0.4}Z`;
    const glow = (id) => (focus === id && !edit && !plate && !out ? ` filter="url(#${uid}g)"` : '');
    const neckW = w * 0.42;
    const body = smoothPath(mirrored(cx, [
      [cx + neckW, cy + h * 0.7],
      [cx + neckW * 1.02, cy + h * 1.12],
      [cx + w * 1.25, cy + h * 1.32],
      [cx + w * 1.85, cy + h * 1.55],
      [cx + w * 2.05, 250],
    ]), false);
    const line = plate ? ` stroke="${ink}" stroke-width="1.1" stroke-linejoin="round"` : '';
    // Anatomy plate: construction of the head (cranium circle, middle line, brow, eye, nose and mouth lines, thirds).
    const guide = (x1, y1, x2, y2) => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
    const span = w + 16;
    const guides = !plate || out || !faceGuides ? '' : `<g fill="none" stroke="#a0522d" stroke-width=".5" stroke-dasharray="2 2" opacity=".7">
        <circle cx="${cx}" cy="${(cy - h * 0.28).toFixed(1)}" r="${(w * 0.92).toFixed(1)}"/>
        ${guide(cx, cy - h - 8, cx, cy + h + 8)}
        ${[browY, eyeY, noseBot, mouthY, cy + h * 0.96].map((y) => guide(cx - span, y, cx + span, y)).join('')}
        ${guide(cx - w, cy - h * 0.4, cx - w, cy + h * 0.5)}${guide(cx + w, cy - h * 0.4, cx + w, cy + h * 0.5)}
      </g>
      <g fill="#a0522d" font-family="monospace" font-size="5" opacity=".8" text-anchor="end">
        ${[[browY, 'A'], [noseBot, 'B'], [cy + h * 0.96, 'C']].map(([y, k]) => `<text x="${(cx - span - 3).toFixed(1)}" y="${(y + 1.7).toFixed(1)}">${k}</text>`).join('')}
      </g>`;
    // Editor: points to drag. Each one moves sliders: "menu.slider:axis:gain", gain in slider steps per drawing unit.
    const handles = !edit ? '' : [
      [cx - w, cy, 'faceShape', `faceShape.width:x:-3.8`],
      [cx + w, cy, 'faceShape', `faceShape.width:x:3.8`],
      [cx, cy + h * 0.96, 'faceShape', `faceShape.length:y:4`],
      [cx - w * (0.6 + 0.32 * j), cy + h * (0.6 + 0.1 * j), 'faceShape', `faceShape.jaw:x:-6.5`],
      [cx + w * (0.6 + 0.32 * j), cy + h * (0.6 + 0.1 * j), 'faceShape', `faceShape.jaw:x:6.5`],
      [cx - d, eyeY + eh * 2.4, 'eyeShape', `eyeShape.spacing:x:-6`],
      [cx + d, eyeY + eh * 2.4, 'eyeShape', `eyeShape.spacing:x:6`],
      [cx - d - ew, eyeY - eh * 0.1, 'eyeShape', `eyeShape.size:x:-9 eyeShape.tilt:y:-9`],
      [cx + d + ew, eyeY - eh * 0.1, 'eyeShape', `eyeShape.size:x:9 eyeShape.tilt:y:-9`],
      [cx - 5 - bulge * 0.5, (noseTop + noseBot) / 2, 'nose', `nose.bridge:x:-12`],
      [cx, tipY + 4, 'nose', `nose.length:y:5.5`],
      [cx - nw, noseBot - 1, 'nose', `nose.width:x:-11 nose.tip:y:-14`],
      [cx + nw, noseBot - 1, 'nose', `nose.width:x:11 nose.tip:y:-14`],
      [cx - mw, mouthY, 'mouth', `mouth.width:x:-7`],
      [cx + mw, mouthY, 'mouth', `mouth.width:x:7`],
      [cx, mouthY + lip * 0.95, 'mouth', `mouth.fullness:y:18`],
      [cx + w * 0.98 + earOut + w * 0.13, eyeY + 7 - h * 0.12, 'ears', `ears.out:x:12 ears.size:y:-9`],
      [cx + w * (0.16 + 0.22 * j + chinW), cy + h * 0.96 + chinDrop, 'chin', `chin.width:x:14 chin.jut:y:10`],
      [cx, cy - h - foreH, 'forehead', `forehead.height:y:-8`],
      // Both brows get the same four points, like the eyes (the sideways gains flip on the left one).
      ...[-1, 1].flatMap((sd) => [
        [cx + sd * (dB - ew * 0.2), by - bArch - bTh * 0.5, 'brows', `brows.arch:y:-12 brows.thick:x:${10 * sd}`],
        [cx + sd * (dB - ew * 1.05), by + 2.4 + bAng, 'brows', `brows.angle:y:12 brows.gap:x:${8 * sd}`],
        [cx + sd * (dB + ew * 1.15 * kLen), by + 1.1 - bAng * 0.3 + tailY, 'brows', `brows.length:x:${8 * sd} brows.tail:y:-14`],
        [cx + sd * (dB + ew * 0.5), by - bArch * 0.5 - bTh * 0.5 - 2.5, 'brows', `brows.height:y:-10`],
      ]),
    ].map(([x, y, g2, map]) => `<g class="fp-h${focus === g2 ? ' on' : ''}" data-h="${map}" data-g="${g2}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" class="fp-hit"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" class="fp-dot"/></g>`).join('');
    return `<svg viewBox="0 0 200 230" aria-hidden="true">
      <defs>
        <radialGradient id="${uid}s" cx="45%" cy="38%" r="70%"><stop offset="0" stop-color="${shade(skin, 0.14)}"/><stop offset=".7" stop-color="${skin}"/><stop offset="1" stop-color="${shade(skin, -0.22)}"/></radialGradient>
        <filter id="${uid}g" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="0" stdDeviation="1.3" flood-color="#3ecf60" flood-opacity=".8"/></filter>
      </defs>
      ${plate ? `<rect width="200" height="230" fill="${out === 'control' ? '#fff' : paper}"/>` : ''}
      ${out === 'control' ? '' : `<path d="${body}Z" fill="${c(shade(skin, -0.18), paper)}"${line}/>
      <path d="M${cx - neckW * 0.9} ${cy + h * 0.95}Q${cx} ${cy + h * 1.2} ${cx + neckW * 0.9} ${cy + h * 0.95}" fill="none" stroke="${c(shade(skin, -0.4), ink)}" stroke-width="1" opacity=".5"/>`}
      ${[-1, 1].map((side) => earFront(cx + side * (w * 0.98 + earOut), eyeY + 7, w * 0.13 * earK * (1 + Math.max(0, ea.out - 50) * 0.008), h * 0.19 * earK, side, ea.tip, `fill="${c(shade(skin, -0.1), paper)}"${line}`)).join('')}
      ${out === 'control' ? `<path d="${faceLow}" fill="#fff"${line}/>` : `<path d="${head}" fill="${c(`url(#${uid}s)`, paper)}"${line}${glow('faceShape')}/>`}
      ${guides}
      ${fo.ridge > 58 ? `<path d="M${cx - d - ew} ${browY - bArch - 3.5}Q${cx} ${browY - bArch - 1.5 - (fo.ridge - 58) * 0.04} ${cx + d + ew} ${browY - bArch - 3.5}" fill="none" stroke="${c(shade(skin, -0.3), ink)}" stroke-width=".8" opacity="${(0.25 + (fo.ridge - 58) * 0.012).toFixed(2)}"/>` : ''}
      <g fill="${c(browC, ink)}" opacity="${c('.9', '.75')}"${glow('brows')}>${'<path d="' + brow(cx - dB, -1) + '"/>'}${'<path d="' + brow(cx + dB, 1) + '"/>'}${unibrow ? `<path d="M${cx - dB + ew * 1.05} ${by + 2.2 + bAng}Q${cx} ${by + 2.2 + bAng} ${cx + dB - ew * 1.05} ${by + 2.2 + bAng}" fill="none" stroke="${c(browC, ink)}" stroke-width="${(bTh * 1.15 + 0.6).toFixed(2)}" stroke-linecap="round"/>` : ''}</g>
      <g${glow(focus === 'eyeColor' ? 'eyeColor' : 'eyeShape')}>${eye(cx - d, -1, c1, 1)}${eye(cx + d, 1, c2, 2)}</g>
      <g${glow('nose')}>${nose}</g>
      <g${glow('mouth')}><path d="${upper}" fill="${lipColour}"${plate ? ` fill-opacity=".45"${line}` : ''}/><path d="${lower}" fill="${shade(lipColour, 0.12)}"${plate ? ` fill-opacity=".35"${line}` : ''}/><path d="M${cx - mw} ${mouthY}Q${cx} ${mouthY + 1.4} ${cx + mw} ${mouthY}" fill="none" stroke="${c(shade(lipColour, -0.45), ink)}" stroke-width="1" stroke-linecap="round"/></g>
      ${state.selection.chinCleft === 'yes' ? `<path d="M${cx} ${cy + h * 0.86 + chinDrop}l0 4" stroke="${c(shade(skin, -0.4), ink)}" stroke-width="1" stroke-linecap="round" opacity=".7"/>` : ''}
      ${handles}
    </svg>`;
  }

  // The eyes of the avatar drawing, close up (in colour whatever the drawing style).
  function eyesCloseUp() {
    const style = faceStyle;
    const view = faceView;
    faceStyle = 'avatar';
    faceView = 'front';
    const svg = faceSvg('');
    faceStyle = style;
    faceView = view;
    return svg.replace('viewBox="0 0 200 230"', 'viewBox="52 88 96 38"');
  }

  function faceEditorButton(groupId) {
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'ghost small face-open';
    open.append(icon('face'), document.createTextNode(t('faceEditor')));
    open.addEventListener('click', () => openFaceEditor(groupId));
    return open;
  }

  // In a menu: the drawing, its sliders and a button to the face editor. In the editor (bare): the sliders only.
  function facePanel(group, bare) {
    const panel = document.createElement('div');
    panel.className = bare ? 'face-panel bare' : 'face-panel';
    const art = document.createElement('div');
    art.className = 'face-art';
    if (!bare) {
      panel.appendChild(art);
      const open = faceEditorButton(group.id);
      art.after(open);
      if (group.note) {
        const note = document.createElement('p');
        note.className = 'menu-note';
        note.textContent = label(group.note);
        open.after(note);
      }
      open.after(guideToggle());
    }
    const rows = [];
    for (const sl of group.sliders || []) {
      const row = document.createElement('label');
      row.className = 'face-slider';
      const name = document.createElement('span');
      name.className = 'fs-name';
      name.textContent = label(sl);
      const lo = document.createElement('span');
      lo.className = 'fs-end';
      lo.textContent = label(sl.lo);
      const hi = document.createElement('span');
      hi.className = 'fs-end';
      hi.textContent = label(sl.hi);
      const range = document.createElement('input');
      range.type = 'range';
      range.min = 0;
      range.max = 100;
      range.step = 1;
      // Notches: the positions of the choices above.
      range.setAttribute('list', `notches-${group.id}-${sl.id}`);
      const list = document.createElement('datalist');
      list.id = `notches-${group.id}-${sl.id}`;
      for (const v of new Set([50, ...group.options.map((o) => (o.at && o.at[sl.id]) || 50)])) list.appendChild(new Option('', v));
      range.addEventListener('input', () => setSlider(group, sl.id, Number(range.value)));
      row.append(name, lo, range, hi, list);
      panel.appendChild(row);
      rows.push([sl, range]);
    }
    // Eye colour: eyes of two different colours.
    if (group.id === 'eyeColor') {
      const odd = document.createElement('label');
      odd.className = 'odd-eyes';
      const box = document.createElement('input');
      box.type = 'checkbox';
      const text = document.createElement('span');
      text.textContent = t('oddEyes');
      const well = document.createElement('input');
      well.type = 'color';
      well.title = t('otherEye');
      const set = (second) => {
        const first = eyeColours()[0];
        const own = document.querySelector('input.own[data-custom="eyeColor"]');
        own.value = second ? `${first.toUpperCase()}|${second.toUpperCase()}` : first.toUpperCase();
        own.dispatchEvent(new Event('input'));
      };
      box.addEventListener('change', () => set(box.checked ? '#3A7BD5' : ''));
      well.addEventListener('input', () => set(well.value));
      odd.append(box, text, well);
      panel.appendChild(odd);
      panel.syncOdd = () => {
        const on = (state.custom.eyeColor || '').includes('|');
        box.checked = on;
        well.hidden = !on;
        if (on) well.value = eyeColours()[1].toLowerCase();
      };
    }
    panel.syncFace = () => {
      // Eye colour: a close-up on the eyes, the colour reads better than on the whole face.
      if (!bare) art.innerHTML = group.id === 'eyeColor' ? eyesCloseUp() : faceSvg(group.id);
      if (!bare) art.classList.toggle('eyes', group.id === 'eyeColor');
      const vals = group.sliders ? sliderValues(group) : {};
      for (const [sl, range] of rows) if (document.activeElement !== range) range.value = vals[sl.id];
      panel.classList.toggle('set', !!state.custom[group.id] && !!group.sliders);
      if (panel.syncOdd) panel.syncOdd();
    };
    panel.syncFace();
    return panel;
  }

  /* ---------- Face editor: one big drawing with points to drag, and every face setting next to it ---------- */

  const FACE_GROUPS = ['faceShape', 'forehead', 'brows', 'browColor', 'eyeShape', 'eyeColor', 'nose', 'ears', 'chin', 'mouth', 'lipColor', 'skin'];
  let feFocus = 'faceShape';

  // A colour of a colour menu, through its (hidden) free entry; eyes of two colours keep the second.
  function setColour(groupId, hex) {
    const own = document.querySelector(`input.own[data-custom="${groupId}"]`);
    if (!own) return;
    const second = groupId === 'eyeColor' ? (state.custom.eyeColor || '').split('|')[1] : '';
    own.value = hex && second ? `${hex.toUpperCase()}|${second}` : (hex || '').toUpperCase();
    own.dispatchEvent(new Event('input'));
  }

  // The sentences of the prompt that describe the face, for the editor.
  function syncFaceWords(prompt) {
    const box = $('feWords');
    if (!box) return;
    const keep = (prompt || '').match(/(Appearance:[^.]*\.|Distinctive nose[^.]*\.)/g) || [];
    box.textContent = keep.join(' ');
  }

  function buildFaceEditor() {
    const root = document.createElement('div');
    root.id = 'faceEditor';
    root.className = 'fe';
    root.hidden = true;
    const head = document.createElement('div');
    head.className = 'fe-head';
    const title = document.createElement('p');
    title.className = 'mono';
    title.textContent = `// ${t('faceEditor')}`;
    const hint = document.createElement('span');
    hint.className = 'fe-hint';
    hint.textContent = t('faceHint');
    const done = document.createElement('button');
    done.type = 'button';
    done.className = 'primary small';
    done.textContent = t('feDone');
    done.addEventListener('click', closeFaceEditor);
    // Drawing style, kept from one visit to the next (also used by the small drawings in the menus).
    const styles = document.createElement('div');
    styles.className = 'tile-size fe-style';
    for (const [id, key] of [['plate', 'stylePlate'], ['avatar', 'styleAvatar']]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.style = id;
      b.textContent = t(key);
      b.addEventListener('click', () => {
        faceStyle = id;
        store('kara-face-style', id);
        syncControls();
      });
      styles.appendChild(b);
    }
    const linesBox = document.createElement('label');
    linesBox.className = 'fe-lines';
    linesBox.title = t('feLinesTip');
    const linesInput = document.createElement('input');
    linesInput.type = 'checkbox';
    const linesText = document.createElement('span');
    linesText.textContent = t('feLines');
    linesBox.append(linesInput, linesText);
    linesInput.addEventListener('change', () => {
      faceGuides = linesInput.checked;
      store('kara-face-lines', faceGuides ? '1' : '0');
      syncControls();
    });
    const views = document.createElement('div');
    views.className = 'tile-size fe-style fe-view';
    for (const [id, key] of [['front', 'viewFront'], ['profile', 'viewProfile']]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.view = id;
      b.textContent = t(key);
      b.addEventListener('click', () => {
        faceView = id;
        store('kara-face-view', id);
        syncControls();
      });
      views.appendChild(b);
    }
    head.append(title, hint, done);
    const guideRow = guideToggle();
    guideRow.classList.add('fe-guide');

    const art = document.createElement('div');
    art.className = 'fe-art';
    const side = document.createElement('div');
    side.className = 'fe-side';
    const blocks = [];
    for (const id of FACE_GROUPS) {
      const group = groupById(id);
      if (!group) continue;
      const block = document.createElement('section');
      block.className = 'fe-block';
      block.dataset.group = id;
      const bh = document.createElement('header');
      const name = document.createElement('span');
      name.textContent = label(group);
      const value = document.createElement('span');
      value.className = 'g-value';
      bh.append(icon(group.icon), name, value);
      const chips = document.createElement('div');
      chips.className = 'fe-chips';
      for (const option of group.options) {
        if (group.followHair && option.id === 'hair') continue;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'fe-chip';
        b.dataset.id = option.id;
        if (option.sw) {
          const dot = document.createElement('i');
          dot.style.background = option.sw;
          b.appendChild(dot);
        }
        b.appendChild(document.createTextNode(label(option)));
        b.addEventListener('click', () => choose(group, option.id));
        chips.appendChild(b);
      }
      block.append(bh, chips);
      if (group.followHair) bh.after(followHairToggle(group, block));
      for (const inner of state.cfg.options.groups.filter((g) => g.toggleIn === id)) chips.after(toggleRow(inner));
      if (group.sliders || id === 'eyeColor') block.appendChild(facePanel(group, true));
      if (group.color) {
        const well = document.createElement('label');
        well.className = 'fe-well';
        const input = document.createElement('input');
        input.type = 'color';
        const text = document.createElement('span');
        text.textContent = t('pickColor');
        input.addEventListener('input', () => setColour(id, input.value));
        well.append(input, text);
        block.appendChild(well);
        block.syncWell = () => {
          const hex = (state.custom[id] || '').split('|')[0];
          input.value = (/^#[0-9a-f]{6}$/i.test(hex) ? hex : swatch(id, '#888888')).toLowerCase();
        };
      }
      block.addEventListener('pointerenter', () => {
        if (drag || feFocus === id) return;
        feFocus = id;
        art.syncFace();
      });
      side.appendChild(block);
      blocks.push([group, block, value, chips]);
    }

    art.syncFace = () => {
      if (root.hidden) return;
      art.innerHTML = faceSvg(feFocus, true);
      art.classList.toggle('plate', faceStyle === 'plate');
      for (const b of styles.children) b.setAttribute('aria-pressed', b.dataset.style === faceStyle ? 'true' : 'false');
      linesBox.hidden = faceStyle !== 'plate';
      linesInput.checked = faceGuides;
      for (const b of views.children) b.setAttribute('aria-pressed', b.dataset.view === faceView ? 'true' : 'false');
      for (const [group, block, value, chips] of blocks) {
        value.textContent = currentValue(group);
        const own = (state.custom[group.id] || '').trim();
        for (const c of chips.children) c.setAttribute('aria-pressed', !own && state.selection[group.id] === c.dataset.id ? 'true' : 'false');
        block.classList.toggle('on', block.dataset.group === feFocus);
        if (block.syncWell) block.syncWell();
      }
    };

    // Dragging a point: its sliders follow the pointer (as many steps per drawing unit as its gain).
    let drag = null;
    // The settings of the touched part come into view on the right, and blink once.
    const showBlock = (id, behavior = 'smooth') => {
      const block = side.querySelector(`.fe-block[data-group="${id}"]`);
      if (!block) return;
      side.scrollTo({ top: block.offsetTop - side.offsetTop - 4, behavior });
      block.classList.remove('flash');
      void block.offsetWidth;
      block.classList.add('flash');
    };
    root.showBlock = showBlock;
    art.addEventListener('pointerdown', (e) => {
      let h = e.target.closest('[data-h]');
      if (!h) {
        // A click on the drawing near a point (eyebrow, ear, chin...): show the settings of that part.
        const svg = art.querySelector('svg');
        const m = svg && svg.getScreenCTM();
        if (!m) return;
        const x = (e.clientX - m.e) / m.a;
        const y = (e.clientY - m.f) / m.d;
        let best = 22;
        for (const g of art.querySelectorAll('[data-h]')) {
          const c = g.querySelector('circle');
          const dist = Math.hypot(Number(c.getAttribute('cx')) - x, Number(c.getAttribute('cy')) - y);
          if (dist < best) [best, h] = [dist, g];
        }
        if (h) {
          feFocus = h.dataset.g;
          art.syncFace();
          showBlock(feFocus);
        }
        return;
      }
      e.preventDefault();
      const svg = art.querySelector('svg');
      const scale = svg.getScreenCTM().a || 1;
      const maps = h.dataset.h.split(' ').map((m) => {
        const [key, axis, gain] = m.split(':');
        const [g, sl] = key.split('.');
        const group = groupById(g);
        return { group, sl, axis, gain: Number(gain), start: sliderValues(group)[sl] };
      });
      feFocus = h.dataset.g;
      showBlock(feFocus);
      drag = { x: e.clientX, y: e.clientY, scale, maps };
      art.setPointerCapture(e.pointerId);
      art.classList.add('dragging');
      art.syncFace();
    });
    art.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const delta = { x: (e.clientX - drag.x) / drag.scale, y: (e.clientY - drag.y) / drag.scale };
      for (const m of drag.maps) {
        const v = Math.max(0, Math.min(100, Math.round(m.start + delta[m.axis] * m.gain)));
        if (sliderValues(m.group)[m.sl] !== v) setSlider(m.group, m.sl, v);
      }
    });
    const end = () => {
      if (!drag) return;
      drag = null;
      art.classList.remove('dragging');
    };
    art.addEventListener('pointerup', end);
    art.addEventListener('pointercancel', end);
    art.addEventListener('contextmenu', faceMenu);

    // The drawing with its two switches on top of it: view (left) and style (right).
    const stage = document.createElement('div');
    stage.className = 'fe-stage';
    // Style on the left, view on the right (the view changes more often, the hand is already there).
    styles.classList.add('fe-tl');
    views.classList.add('fe-tr');
    styles.title = t('feStyleKey');
    views.title = t('feViewKey');
    // Under the drawing: the face part of the prompt, live (what the models will read).
    const words = document.createElement('div');
    words.className = 'fe-words';
    const wl = document.createElement('span');
    wl.className = 'mono';
    wl.textContent = `// ${t('feWords')}`;
    const wt = document.createElement('p');
    wt.id = 'feWords';
    words.append(wl, wt);
    stage.append(art, views, styles, linesBox, words);
    const body = document.createElement('div');
    body.className = 'fe-body';
    body.append(stage, side);
    root.append(head, guideRow, body);
    root.addEventListener('click', (e) => {
      if (e.target === root) closeFaceEditor();
    });
    window.addEventListener('resize', () => {
      if (!root.hidden) balanceChips();
    });
    document.body.appendChild(root);
    return root;
  }

  // No choice left alone on its last line: the row of choices gets narrower until two share it.
  function balanceChips() {
    for (const box of document.querySelectorAll('#faceEditor .fe-chips')) {
      box.style.maxWidth = '';
      const rows = () => {
        const tops = [...box.children].map((c) => c.offsetTop);
        const last = Math.max(...tops);
        return { n: new Set(tops).size, alone: tops.filter((t) => t === last).length === 1 };
      };
      const start = rows();
      if (start.n < 2 || !start.alone) continue;
      for (let w = box.clientWidth - 16; w > 120; w -= 16) {
        box.style.maxWidth = `${w}px`;
        const now = rows();
        if (now.n > start.n) { box.style.maxWidth = ''; break; }
        if (!now.alone) break;
      }
    }
  }

  function openFaceEditor(groupId) {
    const root = $('faceEditor') || buildFaceEditor();
    addFaceDownload(root);

    const fr = (document.documentElement.lang || '').toLowerCase().startsWith('fr');
    const doneBtn = root.querySelector('#feDone') || root.querySelector('button.primary');
    if (doneBtn) {
      doneBtn.textContent = fr ? 'Terminé' : 'Done';
    }

    feFocus = FACE_GROUPS.includes(groupId) ? groupId : 'faceShape';
    root.hidden = false;
    document.body.classList.add('fe-open');
    syncControls();
    syncFaceWords($('promptText').textContent);
    balanceChips();
    // The settings of the part asked for, at the top of the right column.
    if (root.showBlock) root.showBlock(feFocus, groupId ? 'auto' : 'smooth');
  }
  function closeFaceEditor() {
    const root = $('faceEditor');
    if (!root) return;
    root.hidden = true;
    document.body.classList.remove('fe-open');
  }

  /* ---------- Age: a slider next to the number field ---------- */

  function numberRow(group, own) {
    const row = document.createElement('div');
    row.className = 'agerow';
    const range = document.createElement('input');
    range.type = 'range';
    range.min = own.min;
    range.max = group.sliderMax || 100;
    range.step = 1;
    range.addEventListener('pointerdown', () => wake(group));
    range.addEventListener('input', () => {
      own.value = range.value;
      own.dispatchEvent(new Event('input'));
    });
    row.syncRow = () => {
      const on = (state.custom[group.id] || '').trim();
      const v = on || (state.parked[group.id] || '').trim();
      range.value = /^\d+$/.test(v) ? v : 30;
      row.classList.toggle('set', !!on);
      row.classList.toggle('parked', !on && !!v);
    };
    row.append(range, own);
    row.syncRow();
    return row;
  }

  /* ---------- Plutchik's wheel of emotions ---------- */

  // 8 emotions, 3 intensities each (mild inside, intense outside), neutral in the middle. Data in options.json.
  function emotionWheel(group) {
    const NS = 'http://www.w3.org/2000/svg';
    const make = (tag, attrs) => {
      const el = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs || {})) el.setAttribute(k, v);
      return el;
    };
    const wrap = document.createElement('div');
    wrap.className = 'wheel';
    const svg = make('svg', { viewBox: '-106 -106 212 212', role: 'group' });
    const caption = document.createElement('p');
    caption.className = 'wheel-cap';
    // Under the wheel: the emotion chosen on it, else how to use it.
    const rest = () => {
      const option = !(state.custom[group.id] || '').trim() && optionById(group, state.selection[group.id]);
      const petal = option && option.petal && group.wheel.find((w) => w.id === option.petal);
      caption.textContent = petal ? (label(petal) === label(option) ? label(option) : `${label(petal)} · ${label(option)}`) : t('wheelHint');
      caption.classList.toggle('on', !!petal);
    };
    const pt = (r, a) => {
      const rad = ((a - 90) * Math.PI) / 180;
      return `${(r * Math.cos(rad)).toFixed(2)} ${(r * Math.sin(rad)).toFixed(2)}`;
    };
    // Mild next to neutral, more intense further out (Plutchik's own wheel goes the other way).
    const rings = { 1: [24, 50], 2: [50, 76], 3: [76, 102] };
    const step = 360 / group.wheel.length;
    const segment = (option, shape, petal) => {
      shape.classList.add('w-seg');
      shape.dataset.group = group.id;
      shape.dataset.wheel = option.id;
      shape.setAttribute('tabindex', '0');
      shape.setAttribute('role', 'button');
      shape.setAttribute('aria-label', label(option));
      const pick = () => choose(group, option.id);
      shape.addEventListener('click', pick);
      shape.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          pick();
        }
      });
      shape.addEventListener('mouseenter', () => {
        caption.textContent = petal && label(petal) !== label(option) ? `${label(petal)} · ${label(option)}` : label(option);
      });
      shape.addEventListener('mouseleave', rest);
      svg.appendChild(shape);
    };
    group.wheel.forEach((petal, i) => {
      const a0 = i * step - step / 2 + 1;
      const a1 = i * step + step / 2 - 1;
      for (const level of [1, 2, 3]) {
        const option = group.options.find((o) => o.petal === petal.id && o.level === level);
        if (!option) continue;
        const [r0, r1] = rings[level];
        const d = `M ${pt(r0 + 0.8, a0)} L ${pt(r1 - 0.8, a0)} A ${r1 - 0.8} ${r1 - 0.8} 0 0 1 ${pt(r1 - 0.8, a1)} L ${pt(r0 + 0.8, a1)} A ${r0 + 0.8} ${r0 + 0.8} 0 0 0 ${pt(r0 + 0.8, a0)} Z`;
        segment(option, make('path', { d, fill: petal.color, 'fill-opacity': { 1: 0.38, 2: 0.68, 3: 1 }[level] }), petal);
      }
      const [x, y] = pt(63, i * step).split(' ');
      const name = make('text', { x, y, class: 'w-name' });
      name.textContent = label(petal);
      svg.appendChild(name);
    });
    const neutral = group.options.find((o) => o.id === 'neutral');
    if (neutral) {
      segment(neutral, make('circle', { r: 22, class: 'w-center' }), null);
      const name = make('text', { x: 0, y: 0, class: 'w-name w-center-name' });
      name.textContent = label(neutral);
      svg.appendChild(name);
    }
    wrap.rest = rest;
    wrap.append(svg, caption);
    rest();
    return wrap;
  }

  /* ---------- Height slider (metres or feet) ---------- */

  let heightUnit = read('kara-height-unit');
  // Metres, in every language, until the user picks feet.
  const hUnit = () => heightUnit || 'm';

  // The prompt always gets both units: "1.78 m (5 ft 10 in)".
  function heightValue(cm) {
    const inches = Math.round(cm / 2.54);
    return `${(cm / 100).toFixed(2)} m (${Math.floor(inches / 12)} ft ${inches % 12} in)`;
  }

  function heightCm(text) {
    const m = /(\d+(?:[.,]\d+)?)\s*m\b/.exec(String(text || ''));
    return m ? Math.round(Number(m[1].replace(',', '.')) * 100) : 170;
  }

  function heightLabel(cm) {
    if (hUnit() === 'm') return `${(cm / 100).toFixed(2).replace('.', lang === 'fr' ? ',' : '.')} m`;
    const inches = Math.round(cm / 2.54);
    return `${Math.floor(inches / 12)}' ${inches % 12}"`;
  }

  // A schematic, neutral figure drawn at the chosen height. Its proportions follow the height: a small person has
  // a larger head for the body and shorter legs, a very tall one a small head and long legs. A 1.70 m figure stays
  // behind it, dashed, to compare.
  const PRESET_CM = { short: 155, average: 170, tall: 188 };
  const lerp = (pts, x) => {
    if (x <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) {
      const [x1, y1] = pts[i];
      const [x0, y0] = pts[i - 1];
      if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
    return pts[pts.length - 1][1];
  };
  // Neutral mannequin, centred on x = 0, standing on the ground line: a head, one smooth outline
  // for neck, torso and legs, and two arms. Proportions follow the height (big head and short legs
  // for a child, long legs when tall).
  function figureParts(cm, ground) {
    const headH = lerp([[50, 12], [100, 19], [140, 22], [170, 23], [230, 25]], cm);
    const headW = headH * 0.78;
    const legs = cm * lerp([[50, 0.3], [120, 0.4], [170, 0.47], [230, 0.5]], cm);
    const top = ground - cm;
    const neckY = top + headH * 0.92;
    const shoulderY = top + headH * 1.22;
    const sw = headH * lerp([[50, 0.75], [140, 0.92], [230, 1.02]], cm);
    const hipY = ground - legs;
    const torso = hipY - shoulderY;
    const hw = sw * 0.74;
    const waistY = shoulderY + torso * 0.62;
    const limb = headW * 0.4;
    const kneeY = ground - legs * 0.5;
    const body = smoothPath(mirrored(0, [
      [headW * 0.2, neckY],
      [headW * 0.22, shoulderY - headH * 0.12],
      [sw * 0.72, shoulderY],
      [sw * 0.98, shoulderY + headH * 0.3],
      [sw * 0.86, shoulderY + torso * 0.36],
      [sw * 0.66, waistY],
      [hw, hipY],
      [hw * 0.92, hipY + legs * 0.22],
      [hw * 0.62, kneeY],
      [hw * 0.6, ground - legs * 0.3],
      [hw * 0.4, ground - limb * 0.6],
      [hw * 0.62, ground],
      [hw * 0.14, ground],
      [hw * 0.16, ground - limb * 0.7],
      [hw * 0.15, kneeY],
      [hw * 0.06, hipY + legs * 0.1],
    ]));
    const elbowY = shoulderY + torso * 0.62;
    const wristY = Math.min(ground - limb * 2, hipY + torso * 0.12);
    const arm = (k) => smoothPath([
      [sw * 0.7, shoulderY + limb * 0.25],
      [sw + limb * 0.42, shoulderY + headH * 0.42],
      [sw + limb * 0.62, elbowY],
      [sw + limb * 0.72, wristY],
      [sw + limb * 0.5, wristY + limb * 1.3],
      [sw + limb * 0.05, wristY + limb * 0.4],
      [sw + limb * 0.02, elbowY],
      [sw * 0.84, shoulderY + headH * 0.75],
    ].map(([x, y]) => [x * k, y]));
    return [
      `<ellipse cx="0" cy="${top + headH / 2}" rx="${headW / 2}" ry="${headH / 2}"/>`,
      `<path d="${body}"/><path d="${arm(1)}"/><path d="${arm(-1)}"/>`,
    ].join('');
  }
  function heightFigure(cm) {
    const ground = 236;
    // The figure, and the 1.70 m reference drawn dotted over it.
    return `<svg viewBox="-70 0 140 240" aria-hidden="true">
      <line x1="-70" x2="70" y1="${ground}" y2="${ground}" class="hf-ground"/>
      <line x1="-70" x2="70" y1="${ground - cm}" y2="${ground - cm}" class="hf-top"/>
      <g class="hf-me">${figureParts(cm, ground)}</g>
      <g class="hf-ref">${figureParts(170, ground)}</g>
      <text x="${(-40).toFixed(0)}" y="${ground - 170 - 3}" class="hf-label">1,70 m</text>
    </svg>`;
  }

  function heightRow(group, own) {
    const row = document.createElement('div');
    row.className = 'heightrow';
    const range = document.createElement('input');
    range.type = 'range';
    range.min = 50;
    range.max = 230;
    range.step = 1;
    range.dataset.height = group.id;
    const out = document.createElement('output');
    const unit = document.createElement('button');
    unit.type = 'button';
    unit.className = 'ghost small';
    const clear = document.createElement('button');
    clear.type = 'button';
    clear.className = 'ghost small';
    clear.textContent = '×';
    clear.title = t('cleared');
    const fig = document.createElement('div');
    fig.className = 'height-figure';
    // Reference points under the slider: short, average, tall (the menu's choices), at their height.
    const marks = document.createElement('div');
    marks.className = 'h-marks';
    for (const option of group.options) {
      const cmAt = PRESET_CM[option.id];
      if (!cmAt) continue;
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.id = option.id;
      b.style.left = `${((cmAt - 50) / 180) * 100}%`;
      b.textContent = label(option);
      b.addEventListener('click', () => choose(group, option.id));
      marks.appendChild(b);
    }
    const sync = () => {
      const set = !!(state.custom[group.id] || '').trim();
      const kept = !set && !!(state.parked[group.id] || '').trim();
      const cm = heightCm(state.custom[group.id] || state.parked[group.id]);
      const shown = set ? cm : PRESET_CM[state.selection[group.id]] || 170;
      fig.innerHTML = heightFigure(shown);
      range.value = shown;
      for (const b of marks.children) b.setAttribute('aria-pressed', !set && state.selection[group.id] === b.dataset.id ? 'true' : 'false');
      out.textContent = set || kept ? heightLabel(cm) : t('heightPick');
      row.classList.toggle('set', set);
      row.classList.toggle('parked', kept);
      unit.textContent = hUnit();
    };
    range.addEventListener('pointerdown', () => wake(group));
    range.addEventListener('input', () => {
      own.value = heightValue(Number(range.value));
      own.dispatchEvent(new Event('input'));
      sync();
    });
    unit.addEventListener('click', () => {
      heightUnit = hUnit() === 'm' ? 'ft' : 'm';
      store('kara-height-unit', heightUnit);
      sync();
      syncControls();
    });
    clear.addEventListener('click', () => {
      delete state.parked[group.id];
      own.value = '';
      own.dispatchEvent(new Event('input'));
      sync();
    });
    row.syncHeight = sync;
    const track = document.createElement('div');
    track.className = 'h-track';
    track.append(range, marks);
    row.append(fig, track, out, unit, clear);
    sync();
    return row;
  }

  /* ---------- Reference images for one menu (outfit, accessories) ---------- */

  // The small × that empties a field or a list.
  function clearButton(onClick) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'clear-x';
    b.textContent = '×';
    b.title = t('clearField');
    b.setAttribute('aria-label', t('clearField'));
    b.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      onClick();
    });
    return b;
  }
  // "Remove all" under a list of reference images.
  function refsClearButton(onClick) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ghost small refs-clear';
    b.textContent = t('clearAll');
    b.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      onClick();
      renderRefs();
      schedulePreview();
    });
    return b;
  }

  function groupRefsZone(group) {
    const zone = document.createElement('div');
    zone.className = 'group-refs';
    zone.dataset.refs = group.id;
    const add = document.createElement('label');
    add.className = 'ghost small add-refs';
    const file = document.createElement('input');
    file.type = 'file';
    file.accept = 'image/png,image/jpeg,image/webp';
    file.multiple = true;
    file.hidden = true;
    const words = document.createElement('span');
    words.className = 'add-words';
    add.append(file, icon('image'), words);
    const list = document.createElement('div');
    list.className = 'ref-list';
    const note = document.createElement('p');
    note.className = 'menu-note';
    const clear = refsClearButton(() => {
      state.groupRefs[group.id] = [];
    });
    zone.append(add, list, clear, note);
    file.addEventListener('change', async () => {
      await addGroupRefs(group.id, [...file.files]);
      file.value = '';
    });
    zone.addEventListener('dragover', (e) => {
      e.preventDefault();
      zone.classList.add('over');
    });
    zone.addEventListener('dragleave', () => zone.classList.remove('over'));
    zone.addEventListener('drop', (e) => {
      e.preventDefault();
      zone.classList.remove('over');
      addGroupRefs(group.id, [...e.dataTransfer.files]);
    });
    return zone;
  }

  async function addGroupRefs(groupId, files) {
    const list = (state.groupRefs[groupId] = state.groupRefs[groupId] || []);
    for (const f of files) {
      if (!/^image\/(png|jpeg|webp)$/.test(f.type)) {
        showError(t('refBadFile'));
        continue;
      }
      if (list.length >= 6) break;
      try {
        list.push({ data: await shrink(f), name: f.name });
      } catch (err) {
        showError(err.message);
      }
    }
    renderRefs();
    schedulePreview();
  }

  function syncGroupRefs() {
    const budget = refBudget();
    for (const zone of document.querySelectorAll('.group-refs')) {
      const id = zone.dataset.refs;
      const items = state.groupRefs[id] || [];
      zone.querySelector('.add-words').textContent = t({ outfit: 'addOutfitRefs', accessories: 'addAccessoryRefs', look: 'addLookRefs' }[id] || 'addOutfitRefs');
      const list = zone.querySelector('.ref-list');
      list.textContent = '';
      items.forEach((ref, i) => {
        const box = document.createElement('div');
        box.className = 'ref';
        const img = document.createElement('img');
        img.src = ref.data;
        img.alt = ref.name;
        const x = document.createElement('button');
        x.type = 'button';
        x.textContent = '×';
        x.setAttribute('aria-label', 'remove');
        x.addEventListener('click', () => {
          items.splice(i, 1);
          renderRefs();
          schedulePreview();
        });
        if (i >= budget.kept[id]) box.classList.add('dropped');
        box.append(img, x);
        list.appendChild(box);
      });
      zone.querySelector('.refs-clear').hidden = items.length < 2;
      zone.querySelector('.menu-note').textContent = items.length && !maxRefs() ? t('refNoModel') : items.length > budget.kept[id] ? refOverNote(budget) : '';
    }
  }

  // What is sent: counts for the preview, the images themselves to generate (the server cuts to what the model takes).
  function refCounts() {
    if (!maxRefs()) return { main: 0, outfit: 0, accessories: 0, look: 0 };
    const n = (k) => (state.groupRefs[k] || []).length;
    return { main: state.refs.length, guide: guideMode() === 'ref' ? 1 : 0, outfit: n('outfit'), accessories: n('accessories'), look: n('look') };
  }

  function groupRefsPayload() {
    if (!maxRefs()) return undefined;
    const out = {};
    for (const k of ['outfit', 'accessories', 'look']) if ((state.groupRefs[k] || []).length) out[k] = state.groupRefs[k].map((r) => r.data);
    return Object.keys(out).length ? out : undefined;
  }

  /* ---------- Search: find a menu or a choice by its name ---------- */

  const fold = (v) => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  // Every menu and every choice, with its names in both languages and the words it adds to the prompt.
  function searchIndex() {
    const out = [];
    for (const group of state.cfg.options.groups) {
      // A box inside another menu: found under that menu.
      if (group.toggleIn || group.mergeIn) {
        out.push({ group: groupById(group.toggleIn || group.mergeIn), option: null, text: fold([group.en, group.fr].join(' ')) });
        continue;
      }
      const section = state.cfg.options.sections.find((x) => x.id === group.section) || {};
      const kw = group.keywords ? `${group.keywords.en} ${group.keywords.fr}` : '';
      out.push({ group, option: null, text: fold([group.en, group.fr, section.en, section.fr, kw].join(' ')) });
      for (const option of group.options) out.push({ group, option, text: fold([option.en, option.fr, option.p, group.en, group.fr].join(' ')) });
    }
    return out;
  }
  function searchFor(query) {
    const words = fold(query).split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const hits = searchIndex().filter((e) => words.every((w) => e.text.includes(w)));
    // Names that start with the query first, menus before their choices.
    const starts = (e) => fold(label(e.option || e.group)).startsWith(words[0]);
    hits.sort((a, b) => starts(b) - starts(a) || (a.option ? 1 : 0) - (b.option ? 1 : 0));
    return hits.slice(0, 10);
  }
  // Opens the menu and shows the choice.
  function jumpToMenu(entry) {
    const { group, option } = entry;
    const box = document.querySelector(`details.group[data-group="${group.id}"], details.pop[data-group="${group.id}"]`);
    if (!box) return;
    box.open = true;
    if (!option) return;
    setTimeout(() => {
      const tile = box.querySelector(`.tile[data-id="${option.id}"], .w-seg[data-wheel="${option.id}"], .h-marks button[data-id="${option.id}"]`);
      if (!tile) return;
      tile.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      tile.classList.remove('found');
      void tile.offsetWidth;
      tile.classList.add('found');
    }, 650);
  }
  function setupSearch() {
    if ($('menuSearch')) return;
    const wrap = document.createElement('div');
    wrap.className = 'menu-search';
    const input = document.createElement('input');
    input.type = 'search';
    input.id = 'menuSearch';
    input.autocomplete = 'off';
    input.spellcheck = false;
    const list = document.createElement('div');
    list.className = 'search-list';
    list.hidden = true;
    wrap.append(icon('search'), input, list);
    // Beside the search box: the one thumbnail-size switch, for every menu.
    const tools = document.createElement('div');
    tools.className = 'menu-tools';
    const sizes = tileSizeButton();
    sizes.title = t('tilesTitle');
    tools.append(wrap, sizes);
    // Above everything in the left column and pinned to its top (a menu opened far down is one tap from a new search).
    $('refs').before(tools);
    let hits = [];
    let at = 0;
    const show = () => {
      hits = searchFor(input.value);
      at = 0;
      list.textContent = '';
      list.hidden = !input.value.trim();
      if (!hits.length) {
        const none = document.createElement('p');
        none.className = 'search-none';
        none.textContent = t('searchNone');
        list.appendChild(none);
        return;
      }
      hits.forEach((e, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'search-hit';
        b.setAttribute('aria-selected', i === at ? 'true' : 'false');
        const where = document.createElement('span');
        where.textContent = label(e.group);
        b.append(icon(e.group.icon));
        if (e.option) {
          const what = document.createElement('strong');
          what.textContent = label(e.option);
          b.append(where, document.createTextNode(' › '), what);
        } else {
          b.append(where);
        }
        b.addEventListener('mousedown', (ev) => ev.preventDefault());
        b.addEventListener('click', () => pick(i));
        list.appendChild(b);
      });
    };
    const pick = (i) => {
      const e = hits[i];
      if (!e) return;
      input.value = '';
      list.hidden = true;
      input.blur();
      jumpToMenu(e);
    };
    input.addEventListener('input', show);
    input.addEventListener('focus', () => input.value.trim() && show());
    input.addEventListener('blur', () => setTimeout(() => (list.hidden = true), 120));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        at = (at + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % Math.max(1, hits.length);
        [...list.querySelectorAll('.search-hit')].forEach((b, i) => b.setAttribute('aria-selected', i === at ? 'true' : 'false'));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        pick(at);
      } else if (e.key === 'Escape') {
        input.value = '';
        list.hidden = true;
        input.blur();
      }
    });
    wrap.syncText = () => {
      input.placeholder = t('searchPlaceholder');
      input.setAttribute('aria-label', t('searchPlaceholder'));
    };
    wrap.syncText();
  }

  function renderControls() {
    setupSearch();
    const search = document.querySelector('.menu-search');
    if (search) search.syncText();
    const root = $('controls');
    const dock = $('dockGroups');
    root.textContent = '';
    dock.textContent = '';
    for (const section of state.cfg.options.sections) {
      // A yes/no group shown as a box inside another menu (cleft chin in Chin) gets no menu of its own.
      const groups = state.cfg.options.groups.filter((g) => g.section === section.id && !g.toggleIn && !g.mergeIn);
      if (section.dock) {
        for (const group of groups) dock.appendChild(renderGroup(group, true, 'dock-pop'));
        continue;
      }
      const wrap = document.createElement('div');
      wrap.className = 'section';
      const title = document.createElement('p');
      title.className = 'mono';
      title.textContent = `// ${label(section)}`;
      wrap.appendChild(title);
      // The face editor, reachable from the section title too.
      if (section.id === 'face') {
        const head = document.createElement('div');
        head.className = 'section-head';
        title.replaceWith(head);
        head.append(title, faceEditorButton('faceShape'));
      }
      for (const group of groups) wrap.appendChild(renderGroup(group, false, 'menu'));
      root.appendChild(wrap);
    }
    syncControls();
    syncGroupRefs();
  }

  function currentValue(group) {
    const own = (state.custom[group.id] || '').trim();
    if (own && group.customType === 'number') return `${own} ${t('years')}`;
    if (own && group.customType === 'height') return heightLabel(heightCm(own));
    if (own && group.id === 'eyeColor' && own.includes('|')) return t('oddEyes');
    if (own && group.sliders) return t('custom');
    if (own) return own;
    const v = state.selection[group.id];
    const ids = group.type === 'multi' ? v || [] : [v];
    return ids.map((id) => optionById(group, id)).filter(Boolean).map(label).join(', ');
  }

  function syncControls() {
    for (const b of document.querySelectorAll('.tile[data-group][data-id]')) {
      const group = groupById(b.dataset.group);
      const on = isSelected(group, b.dataset.id) && (group.type === 'multi' || !(state.custom[group.id] || '').trim());
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (group.type === 'multi') {
        const count = (state.selection[group.id] || []).length;
        b.disabled = !!group.max && !isSelected(group, b.dataset.id) && count >= group.max;
      }
    }
    for (const f of document.querySelectorAll('input.own')) {
      const id = f.dataset.custom;
      const on = !!(state.custom[id] || '').trim();
      f.classList.toggle('on', on);
      f.classList.toggle('parked', !on && !!(state.parked[id] || '').trim());
      if (document.activeElement !== f) f.value = state.custom[id] || state.parked[id] || '';
    }
    for (const row of document.querySelectorAll('.agerow')) row.syncRow();
    for (const row of document.querySelectorAll('.follow-hair, .toggle-row')) row.sync();
    for (const b of document.querySelectorAll('[data-clear]')) b.disabled = !(state.selection[b.dataset.clear] || []).length;
    for (const seg of document.querySelectorAll('.w-seg')) {
      const group = groupById(seg.dataset.group);
      seg.classList.toggle('on', isSelected(group, seg.dataset.wheel) && !(state.custom[group.id] || '').trim());
    }
    for (const w of document.querySelectorAll('.wheel')) w.rest();
    for (const row of document.querySelectorAll('.hexrow')) {
      const live = (state.custom[row.dataset.group] || '').trim().split('|')[0];
      const hex = live || (state.parked[row.dataset.group] || '').trim().split('|')[0];
      const on = /^#[0-9a-f]{6}$/i.test(hex);
      row.classList.toggle('parked', !live && on);
      row.querySelector('.hex-reset').hidden = !on;
      row.querySelector('.well').style.background = on ? hex : '';
      const field = row.querySelector('.hex');
      if (document.activeElement !== field) field.value = on ? hex.toUpperCase() : '';
      if (on) row.querySelector('input[type=color]').value = hex.toLowerCase();
    }
    for (const row of document.querySelectorAll('.heightrow')) if (row.syncHeight) row.syncHeight();
    for (const panel of document.querySelectorAll('.face-panel, .fe-art')) panel.syncFace();
    for (const box of document.querySelectorAll('.guide-toggle')) box.syncGuide();
    for (const d of document.querySelectorAll('details.group, details.pop[data-group]')) {
      const group = groupById(d.dataset.group);
      d.querySelector('.g-value').textContent = currentValue(group);
      // ControlNet makes a portrait whatever the layout: the layout menu says so.
      if (d.dataset.group === 'layout') {
        const guided = guideMode() === 'control';
        d.classList.toggle('guided', guided);
        if (guided) d.querySelector('.g-value').textContent = t('layoutGuided');
        d.querySelector('summary').title = guided ? t('layoutGuidedTip') : '';
        const panel = d.querySelector('.pop-panel');
        let note = panel.querySelector('.lock-note');
        if (guided && !note) {
          note = document.createElement('p');
          note.className = 'lock-note';
          panel.prepend(note);
        }
        if (note) {
          note.textContent = t('layoutLockNote');
          note.hidden = !guided;
        }
        // While the note is on screen, the button it talks about blinks.
        const blink = () => $('guidePop').classList.toggle('blink', guideMode() === 'control' && d.open);
        if (!d.dataset.lockWatch) {
          d.dataset.lockWatch = '1';
          d.addEventListener('toggle', blink);
        }
        blink();
      }
    }
    syncGuideDock();
    syncExtraChip();
  }

  // Brings a menu that was just opened to the top of its column, under the sticky section title.
  // shrink: height that disappears above the menu while it opens (the other menu closing).
  // check: only move if the menu is not already in place (a second look after the first scroll).
  // An opened menu stays where it was clicked; the column only moves as much as needed to show it whole
  // (never past the top). shrink: what the menu closing above it has still to lose, measured at the click,
  // so the column moves once, to the right place, in every browser.
  function revealMenu(box, shrink = 0) {
    let scroller = box.parentElement;
    while (scroller && scroller !== document.body) {
      const y = getComputedStyle(scroller).overflowY;
      if ((y === 'auto' || y === 'scroll') && scroller.scrollHeight > scroller.clientHeight) break;
      scroller = scroller.parentElement;
    }
    const section = box.closest('.section');
    const title = section && section.querySelector(':scope > .mono, :scope > .section-head');
    const pinned = scroller && scroller !== document.body ? document.querySelector('.menu-tools') : null;
    const gap = (title ? title.offsetHeight : 0) + (pinned && getComputedStyle(pinned).position === 'sticky' ? pinned.offsetHeight : 0) + 6;
    const page = !scroller || scroller === document.body;
    const header = document.querySelector('header.top');
    const viewTop = page ? (header ? header.offsetHeight : 0) : scroller.getBoundingClientRect().top;
    const viewHeight = page ? window.innerHeight - viewTop : scroller.clientHeight;
    const now = page ? window.scrollY : scroller.scrollTop;
    const rect = box.getBoundingClientRect();
    // Its height once open: the opening is animated, but what it holds is already laid out (only clipped).
    let bottom = rect.bottom;
    for (const c of box.children) bottom = Math.max(bottom, c.getBoundingClientRect().bottom);
    const height = bottom - rect.top + parseFloat(getComputedStyle(box).paddingBottom || 0) + 2;
    // Where the menu is on screen, and where it will be once the menu above has closed.
    const was = rect.top - viewTop;
    let want = was;
    if (want + height > viewHeight - 8) want = viewHeight - 8 - height;
    want = Math.max(gap, Math.min(want, was));
    const top = Math.max(0, now - shrink + (was - want));
    if (Math.abs(top - now) < 2) return;
    const go = () => (page ? window : scroller).scrollTo({ top, behavior: 'smooth' });
    go();
    // A menu at the very bottom: the column only grows as the menu opens, finish the move then.
    const max = page ? document.documentElement.scrollHeight - window.innerHeight : scroller.scrollHeight - scroller.clientHeight;
    if (top > max + 2) setTimeout(go, 220);
  }

  /* ---------- Presets ---------- */

  function swatchFor(selection, groupId) {
    const group = groupById(groupId);
    const option = group && optionById(group, selection[groupId]);
    return (option && option.sw) || '#444';
  }

  function applyPreset(preset) {
    $('inspirations').open = false;
    state.selection = { ...state.cfg.options.defaults, ...preset.selection };
    state.custom = {};
    state.parked = {};
    for (const f of document.querySelectorAll('input.own')) f.value = '';
    state.extra = preset.extra || '';
    state.activePreset = preset.id;
    $('extra').value = state.extra;
    syncControls();
    renderPresets();
    schedulePreview();
    commit(`${t('startFrom')}${colon()}${label(preset)}`);
  }

  // A character picked at random: every menu about the person, not the render settings at the bottom.
  function randomCharacter() {
    $('inspirations').open = false;
    const pick = (list) => list[Math.floor(Math.random() * list.length)];
    const sel = { ...state.selection };
    for (const group of state.cfg.options.groups) {
      if (group.section === 'render' || !group.options.length) continue;
      if (group.type === 'multi') {
        // Zero to two extras, never more than the menu allows.
        const pool = [...group.options];
        const n = Math.min(Math.floor(Math.random() * 3), group.max || 2, pool.length);
        sel[group.id] = Array.from({ length: n }, () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0].id);
      } else {
        // Details like the nose or the teeth stay ordinary more often than not.
        sel[group.id] = group.neutral && Math.random() < 0.5 ? group.neutral : pick(group.options).id;
      }
    }
    // No beard on women, now and then on everyone else.
    if (sel.presentation === 'woman' || Math.random() < 0.5) sel.facialHair = 'none';
    // Eyebrows mostly the colour of the hair.
    if (Math.random() < 0.85) sel.browColor = 'hair';
    sel.chinCleft = Math.random() < 0.15 ? 'yes' : 'no';
    sel.browJoin = Math.random() < 0.08 ? 'yes' : 'no';
    state.selection = sel;
    state.custom = {};
    state.parked = {};
    for (const f of document.querySelectorAll('input.own')) f.value = '';
    // Extra details drawn too: none, one or two, from options.json (randomExtras).
    const extras = [...(state.cfg.options.randomExtras || [])];
    const count = Math.floor(Math.random() * 3);
    state.extra = Array.from({ length: Math.min(count, extras.length) }, () => label(extras.splice(Math.floor(Math.random() * extras.length), 1)[0])).join(', ');
    $('extra').value = state.extra;
    state.activePreset = null;
    syncControls();
    renderPresets();
    schedulePreview();
    commit(t('random'));
  }

  // Thumbnails: none (names only, more of them on screen), four per row (the default) or two larger ones. Kept on this device.
  const TILE_SIZES = [['none', 'list'], ['small', 'grid'], ['big', 'grid2']];
  const tileSize = () => (TILE_SIZES.some(([id]) => id === read('kara-tiles')) ? read('kara-tiles') : 'small');
  function syncTileSize() {
    const size = tileSize();
    document.body.classList.toggle('tiles-big', size === 'big');
    document.body.classList.toggle('tiles-none', size === 'none');
    for (const b of document.querySelectorAll('.tile-size:not(.model-size):not(.model-sort) button')) b.setAttribute('aria-pressed', b.dataset.size === size ? 'true' : 'false');
  }
  function tileSizeButton() {
    const row = document.createElement('span');
    row.className = 'tile-size';
    row.setAttribute('role', 'group');
    for (const [id, ic] of TILE_SIZES) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.size = id;
      b.title = t(`tiles_${id}`);
      b.setAttribute('aria-pressed', id === tileSize() ? 'true' : 'false');
      b.appendChild(icon(ic));
      b.addEventListener('click', () => {
        store('kara-tiles', id);
        syncTileSize();
        // The open menu changes height: keep it at the top of the column.
        const box = row.closest('details.group') || document.querySelector('.side details.group[open]');
        if (box && box.closest('.side')) revealMenu(box);
      });
      row.appendChild(b);
    }
    return row;
  }

  function renderPresets() {
    const root = $('presetList');
    root.textContent = '';
    for (const preset of state.cfg.presets) {
      const merged = { ...state.cfg.options.defaults, ...preset.selection };
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'card';
      b.setAttribute('aria-pressed', state.activePreset === preset.id ? 'true' : 'false');
      // The preview picture fills the card, the name and description sit at the bottom.
      // Without a picture: the skin, hair and eye colours.
      b.classList.add('preset');
      const txt = document.createElement('span');
      txt.className = 'txt';
      if (preset.img) {
        const shot = document.createElement('span');
        shot.className = 'shot';
        shot.style.backgroundImage = `url("${preset.img}")`;
        b.classList.add('has-img');
        b.appendChild(shot);
      } else {
        const dots = document.createElement('span');
        dots.className = 'dots';
        for (const g of ['skin', 'hairColor', 'eyeColor']) {
          const i = document.createElement('i');
          i.style.background = swatchFor(merged, g);
          dots.appendChild(i);
        }
        txt.appendChild(dots);
      }
      const h = document.createElement('h3');
      h.textContent = label(preset);
      const p = document.createElement('p');
      p.textContent = label(preset.tag);
      txt.append(h, p);
      b.appendChild(txt);
      b.addEventListener('click', () => applyPreset(preset));
      root.appendChild(b);
    }
  }

  /* ---------- Prompt preview ---------- */

  let previewTimer = null;
  function schedulePreview() {
    clearTimeout(previewTimer);
    previewTimer = setTimeout(refreshPreview, 200);
  }

  async function refreshPreview() {
    store('kara-settings', snapshot());
    try {
      syncSuffix();
      const data = await postJson('/api/preview', { selection: payloadSelection(), extra: state.extra, model: state.model, render: renderPayload(), refCounts: refCounts(), refMode: state.refMode, guide: guideMode() === 'control' || undefined });
      $('promptText').textContent = data.prompt;
      syncFaceWords(data.prompt);
      state.size = [data.width, data.height];
      syncCost();
      applyLayout();
      if ($('result').hidden) {
        $('meta').textContent = `${data.width} x ${data.height}`;
        setRatio(data.width, data.height);
      }
    } catch (err) {
      $('promptText').textContent = err.message;
    }
  }

  /* ---------- Generation ---------- */

  function setBusy(busy) {
    state.busy = busy;
    $('generate').disabled = busy;
    $('generate').querySelector('.gen-label').textContent = busy ? t('generating') : t('generate');
    $('cancel').hidden = !busy;
  }

  // The orange bar above the settings bar. kind 'info': a notice, not a failure. It floats over the page (no shift) and has a cross.
  function showError(message, kind) {
    const el = $('error');
    $('errorText').textContent = message;
    el.classList.toggle('info', kind === 'info');
    el.hidden = !message;
    // Notices and errors fade away by themselves (a new message restarts the clock).
    clearTimeout(errorTimer);
    if (message) errorTimer = setTimeout(() => showError(''), kind === 'info' ? 10000 : 20000);
  }
  let errorTimer = null;

  function showProgress(text) {
    $('progress').hidden = !text;
    $('progressText').textContent = text || '';
  }

  function splitName(filename) {
    const dot = filename.lastIndexOf('.');
    return dot > 0 ? [filename.slice(0, dot), filename.slice(dot)] : [filename, ''];
  }

  // Past generations form a stack of cards: arrows (or the keyboard) move through it.
  // The drawing laid over the image (ControlNet: same frame, lines over the picture) or in a corner (reference drawing).
  function syncCompare(item, on) {
    const g = item && item.guide;
    $('compareGuide').hidden = !g;
    const show = !!g && !!on;
    $('compareGuide').setAttribute('aria-pressed', show ? 'true' : 'false');
    $('guideOverlay').hidden = !show;
    if (show) {
      $('guideOverlay').src = g.src;
      $('guideOverlay').classList.toggle('corner', g.mode !== 'control');
    }
  }

  function showCard(index, animate) {
    if (!state.history.length) return;
    state.view = Math.max(0, Math.min(index, state.history.length - 1));
    const item = state.history[state.view];
    syncCompare(item, false);
    const img = $('result');
    img.classList.remove('in');
    img.src = item.url;
    img.alt = item.name;
    img.hidden = false;
    setRatio(item.width, item.height);
    if (animate) {
      void img.offsetWidth;
      img.classList.add('in');
    }
    $('placeholder').hidden = true;
    syncStale();
    const via = item.provider && STR[lang].providers[item.provider] ? ` · ${shortName(item.provider)}` : '';
    const m = item.model ? modelById(item.model) : null;
    $('meta').textContent = `${m ? `${m.name} · ` : ''}seed ${item.seed} · ${item.width} x ${item.height}${via}`;
    if (!$('cardInfo').hidden) renderCardInfo(item);
    const dl = $('download');
    dl.href = item.url;
    dl.download = item.name;
    syncDeck();
    applyLayout();
  }

  // Right click on the image (page or zoomed view): save it, or copy it to the clipboard.
  // Saves a file asking where, and under which name, when the browser has a "Save as" window (Chrome, Edge);
  // elsewhere it is a plain download. source: a link or a Blob. Returns false when the person cancels.
  async function saveWithDialog(source, name) {
    const ext = ((name.match(/\.([a-z0-9]+)$/i) || [])[1] || 'png').toLowerCase();
    const mime = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp' }[ext] || 'application/octet-stream';
    if (window.showSaveFilePicker) {
      try {
        const handle = await window.showSaveFilePicker({ suggestedName: name, types: [{ description: ext.toUpperCase(), accept: { [mime]: [`.${ext}`] } }] });
        const blob = typeof source === 'string' ? await (await fetch(source)).blob() : source;
        const out = await handle.createWritable();
        await out.write(blob);
        await out.close();
        return true;
      } catch (err) {
        // Cancelled in the window: nothing to do. Any other error: fall through to the plain download.
        if (err && err.name === 'AbortError') return false;
      }
    }
    const url = typeof source === 'string' ? source : URL.createObjectURL(source);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (typeof source !== 'string') setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  }
  function imageMenu(e) {
    const item = state.history[state.view];
    if (!item) return;
    e.preventDefault();
    closeImageMenu();
    const menu = document.createElement('div');
    menu.className = 'img-menu';
    menu.id = 'imgMenu';
    const save = document.createElement('button');
    save.type = 'button';
    save.textContent = t('download');
    save.addEventListener('click', () => {
      closeImageMenu();
      saveWithDialog(item.url, item.name);
    });
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.textContent = t('copyImage');
    copy.addEventListener('click', async () => {
      closeImageMenu();
      try {
        const blob = await (await fetch(item.url)).blob();
        // The clipboard takes PNG reliably: other formats are redrawn first.
        let png = blob;
        if (blob.type !== 'image/png') {
          const bmp = await createImageBitmap(blob);
          const cv = document.createElement('canvas');
          cv.width = bmp.width;
          cv.height = bmp.height;
          cv.getContext('2d').drawImage(bmp, 0, 0);
          png = await new Promise((ok) => cv.toBlob(ok, 'image/png'));
        }
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);
        showNote(t('copied'));
      } catch (err) {
        showNote(t('copyFailed'));
      }
    });
    menu.append(save, copy);
    document.body.appendChild(menu);
    const w = menu.offsetWidth;
    const h = menu.offsetHeight;
    menu.style.left = `${Math.min(e.clientX, window.innerWidth - w - 8)}px`;
    menu.style.top = `${Math.min(e.clientY, window.innerHeight - h - 8)}px`;
  }
  function closeImageMenu() {
    const m = $('imgMenu');
    if (m) m.remove();
  }
  function showNote(text) {
    const n = document.createElement('div');
    n.className = 'tip note-toast';
    n.textContent = text;
    n.style.left = '50%';
    n.style.bottom = '90px';
    n.style.transform = 'translateX(-50%)';
    document.body.appendChild(n);
    setTimeout(() => n.remove(), 1600);
  }

  // Images made by one click (a batch): a small film strip over the picture, to jump between them.
  function syncStrip(item) {
    const strip = $('batchStrip');
    const list = item && item.batch ? state.history.filter((c) => c.batch === item.batch).sort((a, b) => (a.batchIndex || 0) - (b.batchIndex || 0)) : [];
    strip.hidden = list.length < 2;
    strip.textContent = '';
    for (const c of list) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = c === item ? 'on' : '';
      b.setAttribute('aria-label', c.name);
      const im = document.createElement('img');
      im.src = c.url;
      im.alt = '';
      b.appendChild(im);
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        showCard(state.history.indexOf(c), true);
      });
      strip.appendChild(b);
    }
  }

  function syncFav() {
    const item = state.history[state.view];
    const on = !!(item && item.fav);
    $('favCard').setAttribute('aria-pressed', on ? 'true' : 'false');
    $('favCard').title = t('fav');
  }

  function syncDeck() {
    syncFav();
    syncStrip(state.history[state.view]);
    const total = state.history.length;
    $('deck').classList.toggle('empty', total === 0);
    if (!total) {
      $('result').hidden = true;
      $('result').removeAttribute('src');
      $('placeholder').hidden = false;
      // Nothing made yet: the Generate button glows, so a newcomer knows where the image comes from.
      $('generate').classList.add('hint');
      if (state.size) {
        $('meta').textContent = `${state.size[0]} x ${state.size[1]}`;
        setRatio(state.size[0], state.size[1]);
      }
    }
    $('prev').hidden = $('next').hidden = total < 2;
    $('window').classList.toggle('stacked', total > 1);
    if (!total) return;
    // The list is newest first (the gallery's order); on screen the newest image is on the right,
    // so the counter counts from the oldest and the right arrow goes towards the newest.
    $('counter').textContent = `${total - state.view} / ${total}`;
    $('prev').disabled = state.view >= total - 1;
    $('next').disabled = state.view <= 0;
  }

  // Left: older image.
  function previous() {
    if (state.view < state.history.length - 1) showCard(state.view + 1, true);
  }

  // Right: newer image.
  function next() {
    if (state.view > 0) showCard(state.view - 1, true);
  }

  function reuseCard() {
    const item = state.history[state.view];
    if (!item || !item.settings) return;
    restore(item.settings);
    if (Number.isInteger(item.seed)) {
      $('seed').value = item.seed;
      setSeedMode('fixed');
    }
    commit(`${t('reuse')} (${state.history.length - state.view} / ${state.history.length})`);
  }

  // Whose queue the image waits in: ComfyUI on this PC, or the provider's name.
  const queueName = (p) => (p === 'local' ? 'ComfyUI' : STR[lang].providers[p] ? STR[lang].providers[p][0] : 'ComfyUI');

  // One click makes 1 to 4 images (batch). They share a batch id, so the gallery can show them together.
  async function generate() {
    if (state.busy) return;
    showError('');
    setBusy(true);
    const token = ++state.jobToken;
    const settings = snapshot();
    const engineUsed = engineFor(modelById(state.model));
    // The provider is fixed for these images, even if the menus change while they are being made.
    const prov = userProvider;
    const provHeaders = providerHeaders(prov);
    const count = Math.max(1, Math.min(4, state.batch || 1));
    const batchId = count > 1 ? `batch-${Date.now()}` : null;
    const creditsBefore = prov === 'kie' ? await api('/api/status', { headers: provHeaders }).then((st) => st.credits).catch(() => NaN) : NaN;
    const base = {
      selection: payloadSelection(),
      extra: state.extra,
      model: state.model,
      render: renderPayload(),
      refs: refsActive() ? state.refs.map((r) => r.data) : undefined,
      groupRefs: groupRefsPayload(),
      refMode: state.refMode,
      workflow: state.cfg.defaultWorkflow,
      guide: guideMode() ? await guidePng(guideMode()) : undefined,
      guideStrength: guideMode() === 'control' ? guideStrength : undefined,
    };
    const refThumbs = await refThumbnails();
    // The drawing that guided these images, kept with them to compare (512 px wide is enough).
    const guideKept = guideMode() ? { mode: guideMode(), src: await guideCopy(guideMode()) } : null;
    const typed = $('seed').value === '' ? null : Math.max(0, Math.floor(Number($('seed').value)));
    const errors = [];
    let made = 0;
    try {
      const jobs = [];
      for (let i = 0; i < count; i++) {
        // The seed is an advanced setting: without Advanced, every image gets a new random one.
        // With a kept seed, the images of a batch use seed, seed + 1, seed + 2...
        const seed = !state.render.on || state.seedMode === 'random' || typed === null ? null : typed + i;
        try {
          const job = await postJson('/api/generate', { ...base, seed }, provHeaders);
          if (job.trimmed) {
            const m = modelById(state.model);
            showError(t('trimmedNote').replace('{model}', m ? m.name : '').replace('{max}', job.trimmed.max).replace('{from}', job.trimmed.from), 'info');
          }
          jobs.push({ job, index: i, done: false });
        } catch (err) {
          errors.push(err.message);
        }
        if (token !== state.jobToken) return;
      }
      if (!jobs.length) throw new Error(errors[0] || t('failed'));
      afterSeed(jobs[jobs.length - 1].job.seed);
      const started = Date.now();
      showProgress(t('queued').replace('{p}', queueName(prov)));

      while (jobs.some((j) => !j.done)) {
        await sleep(1200);
        if (token !== state.jobToken) return;
        let running = false;
        for (const j of jobs.filter((x) => !x.done)) {
          const r = await api(`/api/job?id=${encodeURIComponent(j.job.promptId)}`, { headers: provHeaders });
          if (token !== state.jobToken) return;
          if (r.status === 'running') running = true;
          if (r.status === 'error') {
            j.done = true;
            errors.push(r.error || t('failed'));
          }
          if (r.status === 'done') {
            j.done = true;
            if (!r.images.length) {
              errors.push(t('noImage'));
              continue;
            }
            const first = r.images[0];
            const item = await keepCard({
              id: `${Date.now()}-${j.job.seed}-${j.index}`,
              created: Date.now(),
              name: `${fileStem()}_${stamp(new Date())}${count > 1 ? `_${j.index + 1}` : ''}${splitName(first.filename.split('?')[0].split('/').pop())[1] || '.png'}`,
              seed: j.job.seed,
              width: j.job.width,
              height: j.job.height,
              prompt: j.job.prompt || '',
              provider: prov,
              model: state.model,
              batch: batchId,
              batchIndex: j.index,
              refThumbs,
              // Time from queueing to the image, only for a single image (a batch shares its waiting).
              seconds: count === 1 ? Math.round((Date.now() - started) / 100) / 10 : undefined,
              guide: guideKept,
              refMode: refThumbs.some((r) => r.kind === 'main') ? state.refMode : null,
              settings,
            }, first.url);
            if (token !== state.jobToken) return;
            // Newest on top; inside one batch, in the order of the batch, so the arrows walk through it 1, 2, 3.
            let at = 0;
            while (item.batch && at < state.history.length && state.history[at].batch === item.batch && state.history[at].batchIndex > item.batchIndex) at++;
            state.history.splice(at, 0, item);
            saveOrder();
            made += 1;
            if (item.seconds) recordTime(prov, state.model, item.seconds);
            trackUsage('image', { provider: prov });
            showCard(at, true);
          }
        }
        const secs = Math.round((Date.now() - started) / 1000);
        const left = jobs.filter((x) => !x.done).length;
        if (left) showProgress(`${running ? t('running') : t('queued').replace('{p}', queueName(prov))}${count > 1 ? ` · ${made}/${count}` : ''} · ${secs}s`);
        if (secs > 900) throw new Error(t('timeout'));
      }
      showProgress('');
      if (made) {
        measureCost(creditsBefore, engineUsed, prov, made);
        takeOffManual(prov, engineUsed, made);
        loadBalances();
      }
      if (errors.length) showError(made ? `${made}/${count} · ${errors[0]}` : errors[0]);
    } catch (err) {
      if (token === state.jobToken) {
        showProgress('');
        showError(err.message || t('failed'));
      }
    } finally {
      if (token === state.jobToken) setBusy(false);
    }
  }

  /* ---------- An agent at the controls (mcp.js): menus and Generate, driven through the local server ---------- */

  // Puts an agent's choices into the menus, as if they had been clicked.
  function applyRemote(cmd) {
    const sel = cmd.selection && typeof cmd.selection === 'object' ? cmd.selection : {};
    const chosen = {};
    for (const [gid, val] of Object.entries(sel)) {
      const group = gid === 'custom' ? null : groupById(gid);
      if (!group) continue;
      const known = (id) => group.options.some((o) => o.id === id);
      if (group.type === 'multi') chosen[gid] = (Array.isArray(val) ? val : [val]).filter(known).slice(0, group.max || 99);
      else if (known(val)) chosen[gid] = val;
    }
    const custom = {};
    for (const [gid, text] of Object.entries(sel.custom && typeof sel.custom === 'object' ? sel.custom : {})) {
      if (groupById(gid) && typeof text === 'string' && text.trim()) custom[gid] = text.trim().slice(0, 200);
    }
    $('inspirations').open = false;
    state.selection = { ...state.cfg.options.defaults, ...chosen };
    state.custom = custom;
    state.parked = {};
    for (const f of document.querySelectorAll('input.own')) f.value = '';
    state.extra = typeof cmd.extra === 'string' ? cmd.extra.slice(0, 400) : '';
    $('extra').value = state.extra;
    state.activePreset = null;
    if (cmd.model && modelById(cmd.model) && providersOf(modelById(cmd.model)).length) useModel(cmd.model);
    const wanted = cmd.provider && providersOf(modelById(state.model)).includes(cmd.provider) ? cmd.provider : userProvider;
    useProvider(wanted);
    syncControls();
    renderPresets();
    schedulePreview();
    commit('Claude');
  }

  // Makes one image with the page's own Generate, so it lands in the history and the gallery, and gives it back to the agent.
  async function remoteGenerate(cmd) {
    if (state.busy) throw new Error('Kara is already making an image.');
    applyRemote(cmd);
    // Paid providers only start when the agent says the user has agreed to a quote (mcp.js checks that).
    if (userProvider !== 'local' && cmd.paidOk !== true) throw new Error('A paid provider needs the user\'s agreement first.');
    const before = state.history[0] ? state.history[0].id : null;
    const batch = state.batch;
    state.batch = 1;
    try {
      await generate();
    } finally {
      state.batch = batch;
    }
    const item = state.history[0];
    if (!item || item.id === before) throw new Error($('errorText').textContent || t('failed'));
    const blob = item.blob || (await (await fetch(item.url)).blob());
    const data = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
      reader.onerror = () => reject(new Error('The image could not be read.'));
      reader.readAsDataURL(blob);
    });
    return { seed: item.seed, width: item.width, height: item.height, prompt: item.prompt, provider: item.provider, model: item.model, mime: blob.type || 'image/png', data };
  }

  function setupRemote() {
    const info = state.cfg.settings || {};
    // Only the copy that runs on this computer (the online version has no such channel).
    if (info.byok || !info.editable || !window.EventSource) return;
    const events = new EventSource('/api/remote/events');
    events.addEventListener('command', async (e) => {
      let cmd;
      try {
        cmd = JSON.parse(e.data);
      } catch (err) {
        return;
      }
      let result;
      try {
        if (cmd.type === 'apply') {
          applyRemote(cmd);
          result = { ok: true };
        } else if (cmd.type === 'generate') {
          result = { ok: true, ...(await remoteGenerate(cmd)) };
        } else {
          throw new Error('Unknown command.');
        }
      } catch (err) {
        result = { ok: false, error: err.message || 'Failed.' };
      }
      try {
        await postJson('/api/remote/result', { id: cmd.id, ...result });
      } catch (err) {
        /* the agent gave up waiting */
      }
    });
  }

  async function cancel() {
    state.jobToken += 1;
    showProgress('');
    setBusy(false);
    try {
      await postJson('/api/cancel', {});
    } catch (err) {
      showError(err.message);
    }
  }

  /* ---------- Session: kept in the browser, exported as one .html file ---------- */

  // Downloads the image once and keeps it locally: provider links can expire.
  async function keepCard(card, remoteUrl) {
    try {
      const res = await fetch(remoteUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      card.blob = await res.blob();
    } catch (err) {
      return { ...card, url: remoteUrl };
    }
    try {
      await window.CDSession.save(card);
    } catch (err) {
      /* private window or storage full: the card still shows for this visit */
    }
    return withUrl(card);
  }

  function withUrl(card) {
    return { ...card, url: card.blob ? URL.createObjectURL(card.blob) : card.url };
  }

  async function loadSession() {
    try {
      const cards = await window.CDSession.load();
      state.history = sortByOrder(cards.map(withUrl));
    } catch (err) {
      state.history = [];
    }
    if (state.history.length) showCard(0, false);
    else syncDeck();
  }

  // A question in the app's own style (instead of the browser's grey box): resolves true on the action, false otherwise.
  function askConfirm(text, action = t('deleteWord')) {
    return new Promise((resolve) => {
      const dlg = document.createElement('dialog');
      dlg.className = 'ask';
      const p = document.createElement('p');
      p.textContent = text;
      const row = document.createElement('div');
      row.className = 'ask-actions';
      const no = document.createElement('button');
      no.type = 'button';
      no.className = 'ghost small';
      no.textContent = t('cancel');
      const yes = document.createElement('button');
      yes.type = 'button';
      yes.className = 'primary small danger';
      yes.textContent = action;
      row.append(no, yes);
      dlg.append(p, row);
      document.body.appendChild(dlg);
      const done = (answer) => {
        dlg.close();
        dlg.remove();
        resolve(answer);
      };
      no.addEventListener('click', () => done(false));
      yes.addEventListener('click', () => done(true));
      dlg.addEventListener('cancel', (e) => {
        e.preventDefault();
        done(false);
      });
      // A click on the dimmed page around it says no.
      dlg.addEventListener('click', (e) => {
        if (e.target === dlg) done(false);
      });
      dlg.addEventListener('keydown', (e) => e.stopPropagation());
      dlg.showModal();
      no.focus();
    });
  }

  async function deleteCard() {
    const item = state.history[state.view];
    if (!item || !(await askConfirm(t('confirmDelete')))) return;
    await removeItem(item);
  }

  async function removeItem(item) {
    try {
      await window.CDSession.remove(item.id);
    } catch (err) {
      /* nothing stored for this card */
    }
    if (item.blob) URL.revokeObjectURL(item.url);
    const at = state.history.indexOf(item);
    if (at < 0) return;
    state.history.splice(at, 1);
    saveOrder();
    if (state.history.length) showCard(Math.min(state.view, state.history.length - 1), false);
    else syncDeck();
    applyLayout();
    if (!$('gallery').hidden) renderGallery();
  }

  async function clearSession() {
    $('sessionMenu').open = false;
    if (!state.history.length || !(await askConfirm(t('confirmClear')))) return;
    try {
      await window.CDSession.clear();
    } catch (err) {
      /* nothing stored */
    }
    for (const item of state.history) if (item.blob) URL.revokeObjectURL(item.url);
    state.history = [];
    state.view = -1;
    // A new session starts with a random seed again.
    setSeedMode('random');
    $('seed').value = '';
    syncSeedChip();
    syncDeck();
    applyLayout();
  }

  // Human-readable settings for the export: "Age: Adult", ...
  function summary(settings) {
    if (!settings) return [];
    let s;
    try {
      s = JSON.parse(settings);
    } catch (err) {
      return [];
    }
    const rows = [];
    for (const group of state.cfg.options.groups) {
      const own = s.custom && s.custom[group.id] ? String(s.custom[group.id]).trim() : '';
      const v = s.selection ? s.selection[group.id] : undefined;
      const ids = group.type === 'multi' ? v || [] : [v];
      const names = ids.map((id) => optionById(group, id)).filter(Boolean).map(label);
      if (own && group.type === 'multi') names.push(own);
      const value = own && group.type !== 'multi' ? own : names.join(', ');
      if (value) rows.push([label(group), value]);
    }
    if (s.extra) rows.push([t('extraLabel').replace(/^\/\/\s*/, ''), s.extra]);
    return rows;
  }

  async function exportSession() {
    $('sessionMenu').open = false;
    const cards = state.history.filter((c) => c.blob);
    if (!cards.length) return showError(t('emptySession'));
    const html = await window.CDSession.exportHtml(
      cards.map((c) => ({ ...c, summary: summary(c.settings) })),
      { lang, title: state.name.trim() || t('exportTitle'), subtitle: t('exportSub'), prompt: t('prompt'), gallery: t('gallery'), medium: t('exportMedium'), list: t('exportList'), download: t('download'), downloadAll: t('downloadAll') }
    );
    const blob = new Blob([html], { type: 'text/html' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    a.download = `${fileStem()}-session-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  async function importSession(file) {
    showError('');
    let cards;
    try {
      cards = await window.CDSession.importHtml(await file.text());
    } catch (err) {
      return showError(t('badFile'));
    }
    const known = new Set(state.history.map((c) => c.id));
    const fresh = cards.filter((c) => !known.has(c.id));
    for (const card of fresh) {
      try {
        await window.CDSession.save(card);
      } catch (err) {
        /* still shown for this visit */
      }
    }
    state.history = [...state.history, ...fresh.map(withUrl)].sort((a, b) => b.created - a.created);
    if (state.history.length) showCard(0, true);
    showProgress(`${fresh.length} ${t('imported')}`);
    setTimeout(() => showProgress(''), 2500);
  }

  /* ---------- Copy the prompt ---------- */

  async function copyPrompt() {
    const text = $('promptText').textContent;
    try {
      await navigator.clipboard.writeText(text);
    } catch (err) {
      // Older browsers or no clipboard permission: select the text and copy it the old way.
      const range = document.createRange();
      range.selectNodeContents($('promptText'));
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      document.execCommand('copy');
      sel.removeAllRanges();
    }
    labelWith($('copyPrompt'), 'check', t('copied'));
    setTimeout(() => {
      labelWith($('copyPrompt'), 'copy', t('copy'));
    }, 1400);
  }

  /* ---------- Character name ---------- */

  // Safe file name from the character name: "Ines, night courier" -> "ines-night-courier".
  function slug(text) {
    return String(text || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48);
  }

  // Name of the sheet layout, added after the character name: "ines_portrait-full-body".
  function layoutSlug() {
    const group = groupById('layout');
    const option = group && optionById(group, state.selection.layout);
    return option ? slug(label(option)) : '';
  }

  function fileStem() {
    const stem = slug(state.name) || 'character';
    const suffix = layoutSlug();
    return suffix ? `${stem}_${suffix}` : stem;
  }

  // The name field is as wide as its text, so the layout name sits right after it.
  function sizeName() {
    const field = $('charName');
    field.style.width = `calc(${Math.max(4, (field.value || field.placeholder).length) + 1}ch + 12px)`;
  }

  // Date and time for file names: 2026-10-27_223512. Never two the same, so files never need renaming.
  function stamp(d) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  }

  function syncSuffix() {
    const suffix = layoutSlug();
    $('layoutSuffix').textContent = suffix ? `_${suffix}` : '';
  }

  /* ---------- Seed: random, keep, +1, -1 ---------- */

  // The chip in the bar shows the number, or the mode while the field is empty (random).
  function syncSeedChip() {
    const mode = $('seedMode').selectedOptions[0];
    $('seedValue').textContent = $('seed').value || (mode ? mode.textContent : '');
  }

  function setSeed(value) {
    $('seed').value = Math.max(0, Math.min(4294967295, Math.floor(value)));
    if (state.seedMode === 'random') setSeedMode('fixed');
    syncSeedChip();
  }

  // Kept between visits; back to random when the session is cleared.
  function setSeedMode(mode) {
    state.seedMode = mode;
    $('seedMode').value = mode;
    store('kara-seed-mode', mode);
    syncSeedChip();
  }

  // What the field shows next: the seed just used (random, keep) or the next one (+1, -1).
  function afterSeed(used) {
    if (state.seedMode === 'inc') $('seed').value = Math.min(4294967295, used + 1);
    else if (state.seedMode === 'dec') $('seed').value = Math.max(0, used - 1);
    else $('seed').value = used;
    syncSeedChip();
  }

  /* ---------- Price shown on the Generate button ---------- */

  function resolutionId(engine) {
    if (state.render.on && state.render.resolution && state.render.resolution !== 'auto') return state.render.resolution;
    return engine && engine.resolutions && engine.resolutions[0] ? engine.resolutions[0].id : '';
  }

  // What one credit is worth, to show credits as dollars. KIE: its pricing page (200 credits = 1 $). Magnific: an estimate from the
  // Premium plan (about 16 $ for 20,000 credits a month, read on third-party sites), so the figures are approximate. ImagineArt: its doc.
  const CREDIT_USD = { kie: 0.005, magnific: 0.0008, imagineart: 0.003 };
  // Shown as dollars (default) or as the provider's credits; kept on this device.
  const moneyMode = () => (read('kara-money') === 'credits' ? 'credits' : 'usd');
  const money = (usd) => new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 3 }).format(usd);

  // Render time: the last five single images of a model with a provider, kept in this browser.
  const timeKey = (provider, model) => `kara-time-${provider}-${model}`;
  function recordTime(provider, model, seconds) {
    let list = [];
    try { list = JSON.parse(read(timeKey(provider, model)) || '[]'); } catch (err) { list = []; }
    list.push(Math.round(seconds * 10) / 10);
    store(timeKey(provider, model), JSON.stringify(list.slice(-5)));
  }
  // { seconds, measured }: the middle of the measured times, else the figure in models.json, else null.
  function timeOf(m, provider) {
    let list = [];
    try { list = JSON.parse(read(timeKey(provider, m.id)) || '[]'); } catch (err) { list = []; }
    list = list.filter((n) => Number.isFinite(n) && n > 0).sort((a, b) => a - b);
    if (list.length) return { seconds: list[Math.floor(list.length / 2)], measured: true };
    const engine = m.engines && m.engines[provider];
    return engine && engine.secs ? { seconds: engine.secs, measured: false } : null;
  }
  const fmtTime = (s) => (s < 60 ? `${Math.max(1, Math.round(s))} s` : `${Math.floor(s / 60)}m ${String(Math.round(s % 60)).padStart(2, '0')}s`);

  const costKey = (engine, provider = userProvider, model = state.model) => `kara-cost-${provider}-${model}-${resolutionId(engine)}`;

  // Price of one image of a model with a provider: known prices come from models.json,
  // KIE prices are measured on the balance after an image. '' when unknown.
  function priceText(m, provider) {
    // ImagineArt through the account: the plan's credits, no dollar price.
    if (provider === 'imagineart' && state.cfg && state.cfg.settings && state.cfg.settings.accounts && state.cfg.settings.accounts.imagineart) return t('onCredits');
    const engine = m && m.engines ? m.engines[provider] : null;
    const price = engine && engine.price;
    if (price === 'free') return t('free');
    if (price && price.usd != null) return `≈ ${money(price.usd)}`;
    if (price && price.usdByRes && price.usdByRes[resolutionId(engine)] != null) return `≈ ${money(price.usdByRes[resolutionId(engine)])}`;
    if (price && price.usdPerMp != null && state.size) return `≈ ${money((price.usdPerMp * state.size[0] * state.size[1]) / 1e6)}`;
    if (price && price.usdPerMp != null) return `${money(price.usdPerMp)}/MP`;
    // Credits (KIE, Magnific): as dollars unless the switch says credits; the tooltip gives the other figure.
    const rate = CREDIT_USD[provider];
    const show = (credits) => (rate && moneyMode() === 'usd' ? `≈ ${money(credits * rate)}` : `≈ ${credits} ${t('credits')}`);
    if (price && price[resolutionId(engine)] != null) return show(price[resolutionId(engine)]);
    if (provider === 'kie' && engine) {
      const seen = Number(read(costKey(engine, 'kie', m.id)));
      return seen > 0 ? show(seen) : '';
    }
    return '';
  }

  function syncCost() {
    const cost = $('generate').querySelector('.gen-cost');
    // On your own machine the name says it all ("· free" no longer fits under the label; the tooltip says it is free).
    let text = userProvider === 'local' ? '' : priceText(modelById(state.model), userProvider);
    if (text && text !== t('free') && state.batch > 1) text = `${state.batch} × ${text.replace(/^≈ /, '')}`;
    // Under the label: who is paid for the next image, and its price.
    cost.textContent = '';
    if (userProvider) cost.append(logo(userProvider, shortName(userProvider).slice(0, 1), 'tiny'), shortName(userProvider));
    if (userProvider && text) cost.append(' · ');
    if (text) cost.append(text);
    cost.hidden = !userProvider && !text;
    cost.title = userProvider === 'local' ? t('payeeFree') : userProvider ? t('payeeTip').replace('{p}', STR[lang].providers[userProvider] ? STR[lang].providers[userProvider][0] : userProvider) : '';
    const note = state.cfg.models.priceNote || {};
    $('generate').title = `${t('generate')} (Ctrl+Enter)${note[userProvider] ? ` · ${note[userProvider]}` : ''}`;
  }

  // KIE: read the balance after the image and remember what it cost.
  async function measureCost(before, engine, provider, images = 1) {
    if (provider !== 'kie' || !Number.isFinite(before)) return;
    const after = await api('/api/status', { headers: providerHeaders(provider) }).then((st) => st.credits).catch(() => NaN);
    const spent = Math.round(((before - after) / images) * 100) / 100;
    if (spent > 0) store(costKey(engine, provider), String(spent));
    syncCost();
  }

  /* ---------- Model and advanced render ---------- */

  const models = () => state.cfg.models;
  // For public/custom-models.js (models you add yourself): reload the list after an add or a removal.
  // After adding or removing a model: only the model list is read again (the rest keeps its pictures),
  // and the pictures of the models are put back. "show" opens the Imported list.
  window.KaraApp = {
    ask: askConfirm,
    async reloadModels(show) {
      state.cfg.models = (await api('/api/config')).models;
      await loadPreviews();
      if (show) {
        modelMine = true;
        modelProv = 'all';
        modelMaker = 'all';
        modelQuery = '';
      }
      renderModels();
    },
  };
  const modelById = (id) => models().models.find((m) => m.id === id);
  const engineFor = (m) => (m && m.engines ? m.engines[m.id === state.model ? userProvider : pickProvider(m)] : null);

  /* ---------- Which provider runs which model ---------- */

  // KIE first: it is the cheapest almost every time. Then fal (prices known in advance), Comfy Router, Magnific, Comfy Cloud, this PC.
  const ORDER = ['kie', 'fal', 'router', 'magnific', 'wavespeed', 'bfl', 'replicate', 'imagineart', 'toapis', 'acedata', 'openrouter', 'higgsfield', 'cloud', 'local'];
  // How providers are listed on screen: the three Comfy ways first, then the other APIs.
  // Shown first: this computer, then the providers with a referral link, then the others.
  const SHOWN = ['local', 'router', 'kie', 'magnific', 'toapis', 'acedata', 'wavespeed', 'higgsfield', 'imagineart', 'fal', 'replicate', 'bfl', 'openrouter'];

  // Comfy Cloud is not offered (30/10, Greg: same key as Comfy Router, only Z-Image Turbo, a subscription, never tested):
  // its code stays in the server, it just does not appear.
  const HIDDEN = ['cloud'];
  function providersHere() {
    const info = state.cfg.settings || {};
    if (info.byok) return (info.providers || ['magnific']).filter((p) => !HIDDEN.includes(p));
    if (info.editable) return (info.providers || ORDER).filter((p) => !HIDDEN.includes(p));
    return [state.cfg.mode];
  }

  function hasKeyFor(p) {
    const info = state.cfg.settings || {};
    if (p === 'local') return !!info.editable;
    if (info.byok) return !!keys[p] || !!(info.hasServerKey && info.hasServerKey[p]);
    if (info.editable) return !!(info.hasKey && info.hasKey[p]);
    return p === state.cfg.mode;
  }

  const providersOf = (m) => (m && !m.soon && m.engines ? SHOWN.filter((p) => providersHere().includes(p) && m.engines[p]) : []);
  const readyProvidersOf = (m) => providersOf(m).filter(hasKeyFor);

  // The provider used for a model: the one last picked for it if it still has a key, else the first in ORDER with a key.
  function pickProvider(m) {
    const ready = ORDER.filter((p) => readyProvidersOf(m).includes(p));
    const saved = read(`kara-prov-${m && m.id}`);
    if (ready.includes(saved)) return saved;
    return ready[0] || ORDER.find((p) => providersOf(m).includes(p)) || state.cfg.mode;
  }

  function useModel(id) {
    state.model = id;
    store('kara-model', id);
    userProvider = pickProvider(modelById(id));
  }

  function useProvider(p) {
    store(`kara-prov-${state.model}`, p);
    userProvider = p;
    renderModels();
    renderAdvanced();
    renderRefs();
    syncCost();
    syncBalances();
    schedulePreview();
    refreshStatus();
  }
  const ratiosFor = (engine) => (!engine ? [] : engine.ratios === 'all' ? models().ratios : models().ratios.filter((r) => engine.ratios.includes(r.id)));

  function renderPayload() {
    return state.render.on ? { ratio: state.render.ratio, resolution: state.render.resolution } : null;
  }

  // Models as square tiles, like the menus: the list will grow. Hover or focus shows the details below the grid.
  // A model can carry an "img" (preview) in models.json; without it the tile shows its initials.
  // onPc: tile of the "on this PC" group, a click runs the model on this PC.
  // The models window: filters on the left (kind of model, provider), pictures on the right. With one provider chosen,
  // only its models show, at its price; with all of them, each model shows with the provider that would run it.
  let modelProv = 'all';
  // The maker of the model (its "family" in models.json), a second filter next to the provider: a model of Google, Kling, Black Forest Labs...
  let modelMaker = 'all';
  const MAKERS = {
    FX: 'Black Forest Labs', SD: 'ByteDance (Seedream)', NB: 'Google', GPT: 'OpenAI', QW: 'Qwen (Alibaba)', ZI: 'Z-Image (Alibaba)', ID: 'Ideogram', IA: 'ImagineArt', HF: 'Higgsfield',
    KR: 'Krea', RC: 'Recraft', MG: 'Magnific', MO: 'MOSS (OpenMOSS)', HD: 'HiDream', MJ: 'Midjourney', KL: 'Kling', MM: 'MiniMax', GK: 'xAI', MS: 'Microsoft', MT: 'Meta',
  };
  const makerName = (f) => MAKERS[f] || f;
  // The maker of an added model is a name typed by hand: matched to a known maker when it is one, else listed as it is.
  function makerKey(m) {
    if (m.family) return m.family;
    const name = (m.creator || '').trim();
    if (!name || /^fal(-ai)?$/i.test(name)) return ''; // "fal-ai" is the host, not the maker
    const flat = (x) => x.toLowerCase().replace(/[^a-z0-9]/g, '');
    const known = Object.keys(MAKERS).find((f) => flat(MAKERS[f].split(' (')[0]) === flat(name));
    return known || name.charAt(0).toUpperCase() + name.slice(1);
  }
  // Which of the two menus of the left column is open: 'maker', 'prov' or none.
  let sideMenu = '';
  // The makers and providers the search field can offer as filters.
  let modelFacets = [];
  // "Imported": only the models added by hand.
  let modelMine = false;

  // Two boxes to tick, together or not: open weights, models that take reference images.
  const MODEL_FILTERS = ['refs'];
  const filterOn = (id) => read(`kara-model-${id}`) === '1';
  const takesRefs = (m) => !!m.refs && (modelProv === 'all' || !m.engines[modelProv] || m.engines[modelProv].maxRefs !== 0);
  const passes = (m, id) => (id === 'open' ? !!m.open : takesRefs(m));
  // Online only: on your own machine the box is not shown, so it must not filter either.
  const passesAll = (m) => modelProv === 'local' || MODEL_FILTERS.every((id) => !filterOn(id) || passes(m, id));
  // The provider a model shows with when none is chosen: the one running it now, else the one that would.
  // In the online list, a model that also runs on your machine shows with an online provider.
  const hasOnline = (m) => Object.keys(m.engines || {}).some((p) => p !== 'local');
  const tileProvider = (m) => {
    if (modelProv !== 'all') return modelProv;
    const p = m.id === state.model && userProvider ? userProvider : pickProvider(m);
    if (p !== 'local' || !hasOnline(m)) return p;
    const online = ORDER.filter((x) => x !== 'local' && providersOf(m).includes(x));
    return online.find(hasKeyFor) || online[0] || p;
  };

  // The mark of "All" in the providers column: four small squares, the size of a logo.
  function allMark() {
    const box = document.createElement('span');
    box.className = 'logo small logo-all';
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML = '<svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor"><rect x="1" y="1" width="6" height="6" rx="1.5"/><rect x="9" y="1" width="6" height="6" rx="1.5"/><rect x="1" y="9" width="6" height="6" rx="1.5"/><rect x="9" y="9" width="6" height="6" rx="1.5"/></svg>';
    return box;
  }

  // The mark of "Imported": an arrow coming into a tray.
  function mineMark() {
    const box = document.createElement('span');
    box.className = 'logo small logo-all';
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML = '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v7M5 6.5 8 9.5l3-3M3 11v2.5h10V11"/></svg>';
    return box;
  }

  function sideButton(text, on, count, act, mark) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'side-pick';
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    const words = document.createElement('span');
    words.className = 'side-pick-name';
    if (mark) words.append(mark);
    words.append(text);
    const n = document.createElement('small');
    n.textContent = count;
    b.append(words, n);
    b.addEventListener('click', act);
    return b;
  }

  function sideCheck(text, id, count) {
    const row = document.createElement('label');
    row.className = 'side-pick side-check';
    const words = document.createElement('span');
    words.className = 'side-pick-name';
    const tick = document.createElement('input');
    tick.type = 'checkbox';
    tick.id = `modelOnly-${id}`;
    tick.checked = filterOn(id);
    tick.addEventListener('change', () => {
      store(`kara-model-${id}`, tick.checked ? '1' : '');
      renderModels();
      $(`modelOnly-${id}`).focus({ preventScroll: true });
    });
    words.append(tick, text);
    const n = document.createElement('small');
    n.textContent = count;
    row.append(words, n);
    return row;
  }

  function openModels(provider) {
    if (provider) modelProv = provider;
    modelQuery = '';
    if ($('provDlg').open) $('provDlg').close();
    if (!$('modelDlg').open) {
      $('modelDlg').showModal();
      noKeyboard();
    }
    renderModels();
    // A finger does not want the keyboard to pop up; a mouse user can type a name at once.
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) $('modelList').querySelector('.sheet-find').focus();
    const now = $('modelList').querySelector('.model-tile[aria-pressed="true"]');
    if (now) now.scrollIntoView({ block: 'nearest' });
  }

  function openProviders(provider, message = '') {
    if ($('modelDlg').open) $('modelDlg').close();
    pendingProvider = provider || userProvider || null;
    $('apiKey').value = '';
    $('provFind').value = '';
    $('provDlg').classList.toggle('detail', !!provider);
    if (!$('provDlg').open) {
      $('provDlg').showModal();
      noKeyboard();
    }
    $('provTools').replaceChildren(moneyButtons(), keyFileButton());
    renderSettings();
    $('settingsResult').textContent = message;
    $('provDetail').scrollTop = 0;
    checkLocal();
    loadBalances();
  }

  // A window puts the cursor in its search field: on a tablet or a phone that would open the keyboard over it.
  function noKeyboard() {
    if (window.matchMedia('(pointer: coarse)').matches && document.activeElement) document.activeElement.blur();
  }

  // Search in the models window: hides the cards that do not match, and the groups left empty.
  let modelQuery = '';
  function filterModels() {
    const q = modelQuery.trim().toLowerCase();
    const box = $('modelList');
    let shown = 0;
    for (const tile of box.querySelectorAll('.model-tile')) {
      const ok = !q || (tile.dataset.search || '').includes(q);
      tile.hidden = !ok;
      if (ok) shown += 1;
    }
    const none = box.querySelector('.model-none');
    if (none) none.hidden = shown > 0;
    offerFilters(q);
  }

  // Typing the name of a maker or of a provider offers it as a filter, under the search field.
  function offerFilters(q) {
    const box = $('modelList').querySelector('.find-offers');
    if (!box) return;
    box.textContent = '';
    const found = q.length < 2 ? [] : modelFacets.filter((f) => f.name.toLowerCase().includes(q))
      .sort((a, b) => Number(b.name.toLowerCase().startsWith(q)) - Number(a.name.toLowerCase().startsWith(q))).slice(0, 6);
    for (const f of found) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'find-offer';
      const kind = document.createElement('small');
      kind.textContent = f.label;
      b.append(f.mark(), kind, f.name);
      b.addEventListener('click', () => {
        if (f.kind === 'maker') {
          modelMaker = f.id;
          modelProv = 'all';
        } else {
          modelProv = f.id;
          modelMaker = 'all';
        }
        modelMine = false;
        modelQuery = '';
        renderModels();
        $('modelList').querySelector('.model-scroll').scrollTop = 0;
      });
      box.appendChild(b);
    }
    box.hidden = !found.length;
  }

  // Your own machine: what ComfyUI already has of each model's files, to offer the install (asked once in a while).
  const localInfo = {};
  let localInfoAt = 0;
  async function loadLocalInfo(force = false) {
    if (!force && Date.now() - localInfoAt < 20000) return;
    localInfoAt = Date.now();
    const ids = models().models.filter((m) => !m.soon && m.engines && m.engines.local).map((m) => m.id);
    let changed = false;
    await Promise.all(ids.map(async (id) => {
      try {
        const st = await api(`/api/local/models?model=${id}`);
        if (JSON.stringify(st) !== JSON.stringify(localInfo[id])) changed = true;
        localInfo[id] = st;
      } catch (err) {
        /* ComfyUI or the route is not there: no button */
      }
    }));
    if (changed && $('modelDlg').open) renderModels();
  }

  // Deletes the files of an installed model, after a clear question (the disk space it frees, shared files kept).
  async function removeLocalModel(e, m, st) {
    e.stopPropagation();
    e.preventDefault();
    const total = st.files.filter((f) => f.present).reduce((n, f) => n + (f.gb || 0), 0);
    const size = total.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US', { maximumFractionDigits: total < 10 ? 1 : 0 });
    if (!(await askConfirm(t('removeConfirm').replace('{name}', m.name).replace('{gb}', size)))) return;
    try {
      const out = await postJson('/api/local/delete', { model: m.id });
      const freed = out.deleted.reduce((n, f) => n + (f.gb || 0), 0).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US', { maximumFractionDigits: 1 });
      $('modelInfo').textContent = t('removedMsg').replace('{name}', m.name).replace('{gb}', freed).replace('{kept}', String(out.kept.length));
    } catch (err) {
      $('modelInfo').textContent = err.message;
    }
    loadLocalInfo(true);
  }

  // The install bubble of a card: the size to download, then the progress. A model behind a licence sends to its page.
  function installPill(m, st) {
    const pill = document.createElement('span');
    pill.className = 'm-install';
    pill.tabIndex = 0;
    pill.setAttribute('role', 'button');
    const p = st.progress || {};
    const running = p.state === 'running' && p.model === m.id;
    const missing = st.files.filter((f) => !f.present);
    const total = missing.reduce((n, f) => n + (f.gb || 0), 0);
    const size = total.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US', { maximumFractionDigits: total < 10 ? 1 : 0 });
    if (st.needsToken) {
      // Behind a licence and no Hugging Face token yet: the size, and a click opens Keys where the token goes.
      pill.textContent = t('installBtn').replace('{gb}', size);
      pill.title = t('installGatedTip');
    } else if (running) {
      pill.classList.add('busy');
      pill.textContent = `✕ ${p.total ? Math.round((p.done / p.total) * 100) : 0} %`;
      pill.title = `${t('installing')} ${p.file || ''}: ${t('installStop')}`;
      setTimeout(() => loadLocalInfo(true), 1500);
    } else {
      pill.textContent = t('installBtn').replace('{gb}', size);
      pill.title = t('installTipSize').replace('{gb}', size);
    }
    const go = async (e) => {
      e.stopPropagation();
      e.preventDefault();
      if (st.needsToken) {
        openProviders('local', t('hfNeeded'));
        setTimeout(() => $('hfToken').focus(), 150);
        return;
      }
      if (running) {
        // The same button stops it: what is downloaded stays, the next click continues.
        try {
          await postJson('/api/local/install/cancel', { model: m.id });
        } catch (err) {
          $('modelInfo').textContent = err.message;
        }
        loadLocalInfo(true);
        return;
      }
      if (m.heavy && !(await askConfirm(t('heavyConfirm').replace('{name}', m.name).replace('{gb}', size)))) return;
      try {
        await postJson('/api/local/install', { model: m.id });
      } catch (err) {
        $('modelInfo').textContent = err.message;
      }
      loadLocalInfo(true);
    };
    pill.addEventListener('click', go);
    pill.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') go(e);
    });
    return pill;
  }

  // What each licence of the open models means, in a sentence, with where to read it.
  const LICENSES = {
    'Apache 2.0': { url: 'https://www.apache.org/licenses/LICENSE-2.0', en: 'Free for any use, commercial included. Just keep the licence notice.', fr: "Libre pour tout usage, commercial compris. Il suffit de garder la mention de la licence." },
    MIT: { url: 'https://opensource.org/license/mit', en: 'Free for any use, commercial included, as long as the licence notice is kept.', fr: 'Libre pour tout usage, commercial compris, tant que la mention de la licence est conservée.' },
    'FLUX Non-Commercial': { url: 'https://huggingface.co/black-forest-labs/FLUX.2-dev', en: 'Free for personal and research use. Using the model commercially needs a paid licence from Black Forest Labs.', fr: "Libre pour un usage personnel ou de recherche. Un usage commercial du modèle demande une licence payante de Black Forest Labs." },
    'FLUX Community License': { url: 'https://huggingface.co/black-forest-labs/flux-3-image-klein-comfy', en: 'Free for non-commercial use; commercial use only for qualifying users (see the licence).', fr: "Libre hors usage commercial ; l'usage commercial est réservé à certains utilisateurs (voir la licence)." },
    'Krea 2 Community License': { url: 'https://huggingface.co/krea/Krea-2-Turbo/blob/main/LICENSE.pdf', en: "Krea's community licence: free to use within its terms. Read it before any commercial use.", fr: "Licence communautaire de Krea : libre dans le cadre de ses conditions. À lire avant tout usage commercial." },
    'Qwen Research License': { url: 'https://huggingface.co/Qwen/Qwen-Image-2.1/blob/main/LICENSE', en: 'For research and evaluation only. Any commercial use needs a separate licence from Qwen (Alibaba).', fr: "Réservée à la recherche et à l'évaluation. Tout usage commercial demande une licence séparée de Qwen (Alibaba)." },
    'MiniMax Community License': { url: '', en: 'The weights are public, but the licence excludes the EU, the UK, the US and South Korea.', fr: "Les poids sont publics, mais la licence exclut l'UE, le Royaume-Uni, les États-Unis et la Corée du Sud." },
  };

  // Sorting the models window: as listed, cheapest first, or fastest first (within each group, the models of the chosen provider only).
  // 'default' is the A-Z order (its id is kept for the choice already saved in browsers); the order proposed first is the newest additions.
  const SORTS = ['new', 'default', 'price', 'time'];
  const modelSort = () => (SORTS.includes(read('kara-model-sort')) ? read('kara-model-sort') : 'new');
  // A number to compare, in the unit of the provider (dollars, or credits at Magnific). Unknown goes last.
  function priceValue(m, provider) {
    const engine = m.engines && m.engines[provider];
    const price = engine && engine.price;
    if (price === 'free') return 0;
    if (price && price.usd != null) return price.usd;
    if (price && price.usdByRes && price.usdByRes[resolutionId(engine)] != null) return price.usdByRes[resolutionId(engine)];
    if (price && price.usdPerMp != null) return price.usdPerMp * (state.size ? (state.size[0] * state.size[1]) / 1e6 : 1);
    if (price && price[resolutionId(engine)] != null) return price[resolutionId(engine)] * (CREDIT_USD[provider] || 1);
    if (provider === 'kie' && engine) {
      const seen = Number(read(costKey(engine, 'kie', m.id)));
      return seen > 0 ? seen * CREDIT_USD.kie : Infinity;
    }
    return Infinity;
  }
  function timeValue(m, provider) {
    const when = timeOf(m, provider);
    return when ? when.seconds : Infinity;
  }
  // $ or credits, in the models window (for the providers that count in credits) and in the providers window.
  // Opens the window that exports and imports the keys (a file locked with a password).
  function keyFileButton() {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ghost small keyfile-open';
    b.textContent = t('keyFileBtn');
    b.addEventListener('click', openKeyFile);
    return b;
  }
  function moneyButtons() {
    const row = document.createElement('span');
    row.className = 'tile-size model-sort model-money';
    row.setAttribute('role', 'group');
    row.title = t('moneyTip');
    for (const [id, text] of [['usd', '$'], ['credits', t('credits')]]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = text;
      b.setAttribute('aria-pressed', id === moneyMode() ? 'true' : 'false');
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        store('kara-money', id);
        for (const x of row.children) x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        renderModels();
        syncCost();
        syncBalances();
      });
      row.appendChild(b);
    }
    return row;
  }
  function modelSortButtons() {
    const row = document.createElement('span');
    row.className = 'tile-size model-sort';
    row.setAttribute('role', 'group');
    row.title = t('sortBy');
    for (const id of SORTS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = t(`sort${id[0].toUpperCase()}${id.slice(1)}`);
      b.setAttribute('aria-pressed', id === modelSort() ? 'true' : 'false');
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        store('kara-model-sort', id);
        renderModels();
      });
      row.appendChild(b);
    }
    return row;
  }

  // Use model m with provider p, close the window: the provider pill at the top follows (name and balance).
  function pickModelWith(m, provider) {
    state.model = m.id;
    store('kara-model', m.id);
    store(`kara-prov-${m.id}`, provider);
    userProvider = provider;
    refreshStatus();
    syncBalances();
    $('modelDlg').close();
    // A short pulse of the Model button confirms the choice.
    const mb = $('modelBtn');
    mb.classList.remove('pulse');
    void mb.offsetWidth;
    mb.classList.add('pulse');
    setTimeout(() => mb.classList.remove('pulse'), 900);
    renderModels();
    renderAdvanced();
    renderRefs();
    syncCost();
    schedulePreview();
  }

  // Use provider p for model m (no key yet: the message that leads to the providers window).
  function chooseProvider(m, p) {
    if (!hasKeyFor(p)) {
      showKeyNotice(p, m);
      return;
    }
    store(`kara-prov-${m.id}`, p);
    if (m.id === state.model) useProvider(p);
    else pickModelWith(m, p);
  }

  // The providers of a model, those with a key first, then the cheapest first.
  function providersByPrice(m) {
    const ids = providersOf(m).map((p, i) => [p, i, hasKeyFor(p) ? 0 : 1, priceValue(m, p)]);
    return ids.sort((a, b) => a[2] - b[2] || (a[3] === b[3] ? a[1] - b[1] : a[3] - b[3])).map(([p]) => p);
  }

  // The small list that opens from the provider's logo on a picture: every provider of this model, with its price.
  function closeProvPick() {
    const was = document.querySelector('.prov-pick');
    if (was) was.remove();
    document.removeEventListener('pointerdown', provPickOutside, true);
  }
  function provPickOutside(e) {
    if (!e.target.closest('.prov-pick') && !e.target.closest('.m-via')) closeProvPick();
  }
  function openProvPick(anchor, m, provider) {
    const open = document.querySelector('.prov-pick');
    const same = open && open.dataset.model === m.id;
    closeProvPick();
    if (same) return;
    const menu = document.createElement('div');
    menu.className = 'prov-pick';
    menu.dataset.model = m.id;
    menu.setAttribute('role', 'menu');
    const head = document.createElement('p');
    head.className = 'prov-pick-title';
    head.textContent = t('provPick');
    menu.appendChild(head);
    for (const p of providersByPrice(m)) {
      const ok = hasKeyFor(p);
      const row = document.createElement('button');
      row.type = 'button';
      row.setAttribute('role', 'menuitemradio');
      row.setAttribute('aria-checked', p === provider ? 'true' : 'false');
      row.className = `prov-pick-row${ok ? '' : ' off'}`;
      const tick = document.createElement('span');
      tick.className = 'tick';
      tick.textContent = p === provider ? '✓' : '';
      const name = document.createElement('span');
      name.className = 'name';
      name.textContent = shortName(p);
      const cost = document.createElement('em');
      cost.textContent = ok ? (priceText(m, p) || '').replace(/^≈ /, '') : t('noKeyShort');
      row.append(tick, logo(p, shortName(p).slice(0, 2)), name, cost);
      row.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        closeProvPick();
        chooseProvider(m, p);
      });
      menu.appendChild(row);
    }
    menu.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeProvPick();
        anchor.focus({ preventScroll: true });
      }
    });
    $('modelList').appendChild(menu);
    // Under the logo, kept inside the window.
    const at = anchor.getBoundingClientRect();
    const box = $('modelList').getBoundingClientRect();
    const w = menu.offsetWidth;
    const h = menu.offsetHeight;
    let left = at.left;
    if (left + w > box.right - 8) left = box.right - 8 - w;
    let top = at.bottom + 6;
    if (top + h > box.bottom - 8) top = at.top - 6 - h;
    menu.style.left = `${Math.max(box.left + 8, left)}px`;
    menu.style.top = `${Math.max(box.top + 8, top)}px`;
    document.addEventListener('pointerdown', provPickOutside, true);
    const first = menu.querySelector('[aria-checked="true"]') || menu.querySelector('.prov-pick-row');
    if (first) first.focus({ preventScroll: true });
  }

  // On the picture, bottom left (all providers together): the logo of the provider used, its name under the pointer,
  // and "+N" when others have the model too. A click opens the list of providers.
  function providerChip(m, provider) {
    const chip = document.createElement('span');
    chip.className = 'm-via';
    chip.tabIndex = 0;
    chip.setAttribute('role', 'button');
    chip.setAttribute('aria-haspopup', 'menu');
    chip.setAttribute('aria-label', `${t('provPick')} (${shortName(provider)})`);
    const name = document.createElement('span');
    name.className = 'm-via-name';
    name.textContent = shortName(provider);
    chip.append(logo(provider, shortName(provider).slice(0, 2)), name);
    const others = providersOf(m).length - 1;
    if (others > 0) {
      const more = document.createElement('span');
      more.className = 'm-via-more';
      more.textContent = `+${others}`;
      more.setAttribute('aria-label', t('provMore').replace('{n}', others));
      chip.appendChild(more);
    }
    const go = (e) => {
      e.preventDefault();
      e.stopPropagation();
      openProvPick(chip, m, provider);
    };
    chip.addEventListener('click', go);
    chip.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') go(e);
    });
    return chip;
  }

  // All providers together: the logos of those that have the model (shown on the second line of the list view).
  // A click picks one for this model.
  function providerLogos(m, provider) {
    const row = document.createElement('em');
    row.className = 'm-provs';
    const ids = providersOf(m);
    for (const p of [...ids.filter(hasKeyFor), ...ids.filter((x) => !hasKeyFor(x))]) {
      const ok = hasKeyFor(p);
      const el = document.createElement('span');
      el.className = `m-prov${ok ? '' : ' off'}`;
      el.tabIndex = 0;
      el.setAttribute('role', 'button');
      el.setAttribute('aria-pressed', p === provider ? 'true' : 'false');
      el.title = ok ? [t('provChoose').replace('{p}', inSentence(p)), priceText(m, p).replace(/^≈ /, '')].filter(Boolean).join(' · ') : t('noKeyTip').replace('{p}', shortName(p));
      el.appendChild(logo(p, shortName(p).slice(0, 2)));
      const pick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        chooseProvider(m, p);
        if (!ok) return;
        const again = $('modelList').querySelector(`.model-tile[data-model="${m.id}"] .m-prov[aria-pressed="true"]`);
        if (again) again.focus({ preventScroll: true });
      };
      el.addEventListener('click', pick);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') pick(e);
      });
      row.appendChild(el);
    }
    return row;
  }

  // The house models of a platform, which no other provider has: outlined in its colour, with a tag on the top edge.
  const HOUSES = { HF: 'higgsfield', IA: 'imagineart', MG: 'magnific' };
  function onlyAt(m) {
    const ids = Object.keys(m.engines || {});
    return ids.length === 1 && HOUSES[m.family] === ids[0] ? ids[0] : '';
  }

  function modelTile(m, provider) {
    const house = onlyAt(m);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tile model-tile';
    b.dataset.model = m.id;
    const here = !m.soon && !!(m.engines && m.engines[provider]);
    b.disabled = !here;
    // No key yet for any provider that has it: the picture is dimmed and a click asks for the key.
    const ready = here && hasKeyFor(provider);
    if (here && !ready) b.classList.add('nokey');
    b.setAttribute('aria-pressed', m.id === state.model && provider === userProvider ? 'true' : 'false');
    const thumb = document.createElement('span');
    thumb.className = 'thumb';
    if (m.img) {
      thumb.style.backgroundImage = `url("${m.img}")`;
    } else {
      const initial = document.createElement('span');
      thumb.classList.add('no-pic');
      initial.className = 'initial';
      initial.textContent = m.name.replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 3);
      thumb.appendChild(initial);
    }
    // Small badge of the model family, just before its name (not the makers' logos, which are trademarks).
    let fam = null;
    if (m.family) {
      fam = document.createElement('span');
      fam.className = 'family';
      fam.dataset.family = m.family;
      fam.appendChild(logo(m.family, m.family));
    }
    if (modelProv === 'all') b.classList.add('with-provs');
    const corner = document.createElement('span');
    corner.className = 'corner';
    corner.textContent = t(m.open ? 'openBadge' : 'apiBadge');
    thumb.appendChild(corner);
    if (m.refs) {
      const refs = document.createElement('span');
      refs.className = 'refs-badge';
      refs.title = t('refsBadge');
      const takes = here && m.engines[provider].maxRefs !== undefined ? m.engines[provider].maxRefs : m.maxRefs;
      refs.append(icon('image'), `${takes || ''}`);
      if (takes !== 0) thumb.appendChild(refs);
    }
    const name = document.createElement('span');
    name.className = 'm-name';
    if (fam) name.append(fam);
    name.append(m.name);
    b.append(thumb, name);
    // All providers together: the provider used, bottom left of the picture.
    if (modelProv === 'all' && here && !house) thumb.appendChild(providerChip(m, provider));
    if (house) {
      b.dataset.only = house;
      const tag = document.createElement('em');
      tag.className = 'only-tag';
      tag.title = t('onlyTip').replace('{p}', shortName(house));
      const where = document.createElement('i');
      where.textContent = shortName(house);
      tag.append(logo(house, shortName(house).slice(0, 1), 'tiny'), t('onlyBadge'), where);
      b.append(tag);
    } else if (modelProv === 'all') b.append(providerLogos(m, provider));
    const price = document.createElement('small');
    price.className = 'm-price';
    if (here) {
      price.textContent = (priceText(m, provider) || (provider === 'kie' ? t('priceLater') : '')).replace(/^≈ /, '');
      price.title = t('pricePerImage');
      const credits = CREDIT_USD[provider] && m.engines[provider].price && m.engines[provider].price[resolutionId(m.engines[provider])];
      if (credits != null && credits !== false) price.title = moneyMode() === 'usd' ? `${t('pricePerImage')} (${credits} ${t('credits')})` : `${t('pricePerImage')} (≈ ${money(credits * CREDIT_USD[provider])})`;
      if (priceText(m, provider) === t('free')) price.classList.add('free');
      // All providers together: whose price it is.
      if (modelProv === 'all') {
        if (price.textContent === t('priceLater')) price.textContent = '';
        if (!price.textContent) price.textContent = shortName(provider);
      }
    } else {
      price.textContent = provider === 'local' ? t('notLocal') : t('notWith').replace('{p}', inSentence(provider));
    }
    const kind = here && m.engines[provider] && m.engines[provider].price && m.engines[provider].price.est;
    if (kind) price.title = t(`priceBy_${kind}`);
    // Price and time together under the name, in the same box as the picture.
    const pills = document.createElement('span');
    pills.className = 'm-pills';
    pills.appendChild(price);
    const when = here ? timeOf(m, provider) : null;
    if (here) {
      const time = document.createElement('small');
      time.className = 'm-time';
      if (when) {
        time.textContent = `~${fmtTime(when.seconds)}`;
        time.title = t(when.measured ? 'timeMeasured' : 'timeEstimate');
      } else {
        // Nothing to measure yet (your own machine: it depends on your computer).
        time.textContent = t('timeLater');
        time.title = t('timeLaterTip');
        time.classList.add('later');
      }
      pills.appendChild(time);
    }
    // Your own machine: a model whose files are not in ComfyUI yet gets an install button, with the size to download.
    const files = provider === 'local' && here ? localInfo[m.id] : null;
    if (files && files.supported && files.comfy) {
      if (files.files.some((f) => !f.present)) {
        b.classList.add('not-installed');
        pills.appendChild(installPill(m, files));
      }
      else {
        // Everything is already in ComfyUI: say so, quietly.
        const ok = document.createElement('small');
        ok.className = 'm-installed';
        ok.textContent = `✓ ${t('installedWord')}`;
        ok.title = t('installedTip');
        pills.appendChild(ok);
        // A small bin to delete the files and free the disk (asks first): on the picture, or at the end of the line
        // in the list view; both appear only under the pointer.
        const bin = (cls) => {
          const el = document.createElement('span');
          el.className = `m-trash ${cls}`;
          el.tabIndex = 0;
          el.setAttribute('role', 'button');
          el.title = t('removeTip');
          el.appendChild(icon('trash'));
          const go = (e) => removeLocalModel(e, m, files);
          el.addEventListener('click', go);
          el.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') go(e);
          });
          return el;
        };
        thumb.appendChild(bin('on-thumb'));
        pills.appendChild(bin('in-line'));
      }
    }
    b.appendChild(pills);
    b.dataset.search = [m.name, m.id, m.family, m.license, m.en, m.fr].filter(Boolean).join(' ').toLowerCase();
    const info = () => {
      // The name and description, then a line of facts: how it is offered (API / open), the licence (a link, with what it allows),
      // the reference images, and the providers that run it (with their logos).
      const head = document.createElement('p');
      head.className = 'mi-text';
      const nm = document.createElement('strong');
      nm.textContent = m.name;
      head.append(nm, ` ${label(m)}`);
      const facts = document.createElement('p');
      facts.className = 'mi-tags';
      const kind = document.createElement('span');
      kind.className = `mi-kind ${m.open ? 'open' : 'api'}`;
      kind.textContent = t(m.open ? 'openBadge' : 'apiBadge');
      facts.appendChild(kind);
      const lic = m.license ? LICENSES[m.license] : null;
      if (m.license) {
        const el = document.createElement(lic && lic.url ? 'a' : 'span');
        el.className = 'mi-pill mi-license';
        el.textContent = m.license;
        if (lic) {
          el.title = lic[lang] || lic.en;
          if (lic.url) {
            el.href = lic.url;
            el.target = '_blank';
            el.rel = 'noopener noreferrer';
            el.textContent += ' ↗';
          }
        }
        facts.appendChild(el);
      }
      const takes = m.refs ? ((m.engines && m.engines[provider] && m.engines[provider].maxRefs) || m.maxRefs || '') : null;
      if (m.refs) facts.appendChild(Object.assign(document.createElement('span'), { className: 'mi-pill', textContent: `${t('refsBadge')} (${takes})` }));
      if (m.needsRefs) facts.appendChild(Object.assign(document.createElement('span'), { className: 'mi-pill', textContent: t('needsRefsBadge') }));
      const others = providersOf(m).filter((p) => p !== provider);
      if (others.length) {
        const via = document.createElement('span');
        via.className = 'mi-via';
        via.append(`${t('via')} `);
        for (const o of others) {
          const chip = document.createElement('span');
          chip.className = 'mi-prov';
          chip.append(logo(o, shortName(o).slice(0, 1), 'tiny'), o === 'local' ? t('whereLocal') : shortName(o));
          via.appendChild(chip);
        }
        facts.appendChild(via);
      }
      const rows = [head, facts];
      if (lic) {
        const note = document.createElement('p');
        note.className = 'mi-lic-note';
        note.textContent = `${m.license}: ${lic[lang] || lic.en}`;
        rows.push(note);
      }
      $('modelInfo').replaceChildren(...rows);
    };
    b.addEventListener('mouseenter', info);
    b.addEventListener('focus', info);
    b.addEventListener('click', () => {
      if (!here) return;
      if (!ready) {
        showKeyNotice(provider, m);
        return;
      }
      pickModelWith(m, provider);
    });
    return b;
  }

  // Size of the model tiles, kept on this device: medium by default (small was too small to see the pictures).
  const MODEL_SIZES = [['list', 'list'], ['small', 'grid'], ['medium', 'grid2'], ['big', 'square']];
  const modelTileSize = () => (MODEL_SIZES.some(([id]) => id === read('kara-model-tiles')) ? read('kara-model-tiles') : 'medium');
  function modelSizeButtons() {
    const row = document.createElement('span');
    row.className = 'tile-size model-size';
    row.setAttribute('role', 'group');
    for (const [id, ic] of MODEL_SIZES) {
      const b = document.createElement('button');
      b.type = 'button';
      b.title = t(`modelTiles_${id}`);
      b.setAttribute('aria-pressed', id === modelTileSize() ? 'true' : 'false');
      b.appendChild(icon(ic));
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        store('kara-model-tiles', id);
        renderModels();
      });
      row.appendChild(b);
    }
    return row;
  }

  // Above the models: the key of this provider is missing, with a button to its page in the providers window.
  // m: the dimmed model that was clicked, if any.
  function showKeyNotice(provider, m) {
    const box = $('modelList').querySelector('.key-notice');
    if (!box) return;
    const words = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = t('noKeyTitle').replace('{p}', () => shortName(provider));
    const text = document.createElement('p');
    text.textContent = t(m ? 'noKeyModel' : 'noKeyText').replace('{p}', () => shortName(provider)).replace('{m}', () => (m ? m.name : ''));
    words.append(title, text);
    const go = document.createElement('button');
    go.type = 'button';
    go.className = 'key-go';
    go.textContent = t('noKeyGo');
    go.addEventListener('click', () => {
      if (m) askKey(provider, m.id);
      else openProviders(provider);
    });
    box.replaceChildren(logo(provider, shortName(provider).slice(0, 2)), words, go);
    box.hidden = false;
    // A click on a model: the message blinks once, so that it is seen.
    box.classList.remove('seen');
    if (m) {
      void box.offsetWidth;
      box.classList.add('seen');
    }
  }

  function renderModels() {
    closeProvPick();
    const list = $('modelList');
    // Drawn again in place (a filter, a price): the list stays where it was scrolled.
    const was = list.querySelector('.model-scroll');
    const at = was ? was.scrollTop : 0;
    list.textContent = '';
    list.dataset.size = modelTileSize();
    const all = models().models.filter((m) => providersOf(m).length);
    // Every provider of this version that offers at least one model.
    const provs = SHOWN.filter((p) => providersHere().includes(p) && all.some((m) => m.engines[p]));
    if (!provs.includes(modelProv)) modelProv = 'all';
    // Top: title, search, sort, size, close.
    const top = document.createElement('div');
    top.className = 'sheet-head';
    const title = document.createElement('p');
    title.className = 'mono';
    title.id = 'modelDlgTitle';
    title.textContent = `// ${t('modelsTitle')}`;
    const find = document.createElement('input');
    find.type = 'search';
    find.className = 'sheet-find';
    find.autocomplete = 'off';
    find.placeholder = t('searchModel');
    find.setAttribute('aria-label', t('searchModel'));
    find.value = modelQuery;
    find.addEventListener('input', () => {
      modelQuery = find.value;
      filterModels();
    });
    find.addEventListener('keydown', (e) => {
      const first = e.key === 'Enter' && $('modelList').querySelector('.find-offers:not([hidden]) button');
      if (first) {
        e.preventDefault();
        first.click();
      }
    });
    const tools = document.createElement('div');
    tools.className = 'sheet-tools';
    tools.append(...(modelProv === 'all' || CREDIT_USD[modelProv] ? [moneyButtons()] : []), modelSortButtons(), modelSizeButtons());
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'ghost icon sheet-close';
    close.textContent = '✕';
    close.setAttribute('aria-label', t('close'));
    close.addEventListener('click', () => $('modelDlg').close());
    top.append(title, find, tools, close);
    // Left: the two boxes to tick, then the provider.
    const cols = document.createElement('div');
    cols.className = 'sheet-cols';
    const side = document.createElement('div');
    side.className = 'sheet-side';
    const block = (name, buttons) => {
      const box = document.createElement('div');
      box.className = 'side-block';
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', name);
      const h = document.createElement('p');
      h.className = 'side-title';
      h.textContent = name;
      box.append(h, ...buttons);
      side.append(box);
    };
    const inMaker = (m) => modelMaker === 'all' || makerKey(m) === modelMaker;
    const inProv = (m) => (modelProv === 'all' ? hasOnline(m) : !!m.engines[modelProv]) && inMaker(m);
    // A maker with nothing left (a family that vanished): back to all.
    if (modelMaker !== 'all' && !all.some((m) => makerKey(m) === modelMaker)) modelMaker = 'all';
    const imported = all.filter((m) => m.custom);
    if (!imported.length) modelMine = false;
    if (imported.length) {
      const b = sideButton(t('mine'), modelMine, imported.length, () => {
        modelMine = true;
        modelProv = 'all';
        modelMaker = 'all';
        renderModels();
        $('modelList').querySelector('.model-scroll').scrollTop = 0;
      }, mineMark());
      b.classList.add('side-mine');
      side.append(b);
    }
    if (modelProv !== 'local') block(t('filterType'), MODEL_FILTERS.map((id) => sideCheck(t('weightsRefs'), id, all.filter((m) => inProv(m) && passes(m, id)).length)));
    {
      // The two menus of the left column, built the same way (the menu of the browser cannot show logos).
      const dropdown = (key, id, title, mark, text, on, rows) => {
        const shut = () => {
          sideMenu = '';
          renderModels();
          $(id).focus({ preventScroll: true });
        };
        const pick = document.createElement('button');
        pick.type = 'button';
        pick.className = `maker-select${on ? ' on' : ''}`;
        pick.id = id;
        pick.setAttribute('aria-label', title);
        pick.setAttribute('aria-expanded', sideMenu === key ? 'true' : 'false');
        const words = document.createElement('span');
        words.textContent = text;
        pick.append(mark, words);
        pick.addEventListener('click', () => {
          sideMenu = sideMenu === key ? '' : key;
          renderModels();
          $(id).focus({ preventScroll: true });
        });
        const items = [pick];
        if (sideMenu === key) {
          const menu = document.createElement('div');
          menu.className = 'maker-menu';
          for (const r of rows) {
            const row = sideButton(r.name, r.on, r.count, () => {
              r.act();
              modelMine = false;
              shut();
              $('modelList').querySelector('.model-scroll').scrollTop = 0;
            }, r.mark);
            row.disabled = !!r.disabled;
            // Your own machine costs nothing: set apart from the paid providers by a line and a lighter row.
            if (r.free) {
              row.classList.add('side-free');
            }
            if (r.nokey) {
              row.classList.add('nokey');
              row.title = r.nokey;
            }
            menu.appendChild(row);
          }
          menu.addEventListener('keydown', (e) => {
            if (e.key !== 'Escape') return;
            e.preventDefault();
            e.stopPropagation();
            shut();
          });
          items.push(menu);
        }
        block(title, items);
      };
      const inProvOnly = (m) => (modelProv === 'all' ? hasOnline(m) : !!m.engines[modelProv]);
      const count = (f) => all.filter((m) => (f === 'all' || makerKey(m) === f) && inProvOnly(m) && passesAll(m)).length;
      const makers = [...new Set(all.map(makerKey).filter(Boolean))].sort((a, b) => makerName(a).localeCompare(makerName(b), undefined, { sensitivity: 'base' }));
      const makerMark = (f) => (f === 'all' ? allMark() : logo(f, makerName(f).slice(0, 1), 'small'));
      dropdown('maker', 'modelMaker', t('filterMaker'), makerMark(modelMaker),
        modelMaker === 'all' ? `${t('makerAll')} (${count('all')})` : `${makerName(modelMaker)} (${count(modelMaker)})`, modelMaker !== 'all',
        // On your own machine the makers with nothing to install are left out rather than greyed.
        ['all', ...makers.filter((f) => modelProv !== 'local' || f === modelMaker || count(f))].map((f) => ({
          name: f === 'all' ? t('makerAll') : makerName(f), mark: makerMark(f), count: count(f), on: f === modelMaker,
          disabled: f !== 'all' && f !== modelMaker && !count(f), act: () => { modelMaker = f; },
        })));
      const n = (p) => all.filter((m) => (p === 'all' ? hasOnline(m) : m.engines[p]) && inMaker(m) && passesAll(m)).length;
      const provMark = (p) => (p === 'all' ? allMark() : logo(p, shortName(p).slice(0, 2), 'small'));
      // The providers with a key first.
      // Your own machine (free) always comes first, right after "All".
      const rest = provs.filter((p) => p !== 'local');
      const ordered = [...rest.filter((p) => hasKeyFor(p)), ...rest.filter((p) => !hasKeyFor(p))];
      // Online or on your own machine: a switch above the providers, which only list the online ones.
      if (provs.includes('local')) {
        const where = document.createElement('div');
        where.className = 'where-switch';
        where.setAttribute('role', 'group');
        for (const [id, label] of [['online', t('whereOnline')], ['local', t('whereLocal')]]) {
          const on = (modelProv === 'local') === (id === 'local');
          const wb = document.createElement('button');
          wb.type = 'button';
          wb.textContent = label;
          wb.setAttribute('aria-pressed', on ? 'true' : 'false');
          wb.addEventListener('click', () => {
            if (on) return;
            modelProv = id === 'local' ? 'local' : 'all';
            modelMine = false;
            sideMenu = '';
            renderModels();
            $('modelList').querySelector('.model-scroll').scrollTop = 0;
          });
          where.appendChild(wb);
        }
        side.prepend(where);
      }
      if (modelProv !== 'local') dropdown('prov', 'modelProvider', t('provider'), provMark(modelProv),
        modelProv === 'all' ? `${t('provAll')} (${n('all')})` : `${shortName(modelProv)} (${n(modelProv)})`, modelProv !== 'all',
        ['all', ...ordered].map((p) => ({
          name: p === 'all' ? t('provAll') : shortName(p), mark: provMark(p), count: n(p), on: !modelMine && p === modelProv,
          // Without a key yet: its models show dimmed, under a message that leads to the providers window.
          nokey: p === 'all' || hasKeyFor(p) ? '' : t('noKeyTip').replace('{p}', shortName(p)), act: () => { modelProv = p; },
        })));
      modelFacets = [
        ...makers.map((f) => ({ kind: 'maker', id: f, name: makerName(f), label: t('filterMaker'), mark: () => makerMark(f) })),
        ...ordered.map((p) => ({ kind: 'prov', id: p, name: shortName(p), label: t('provider'), mark: () => provMark(p) })),
      ];
    }
    const scroller = document.createElement('div');
    scroller.className = 'model-scroll';
    scroller.addEventListener('scroll', closeProvPick, { passive: true });
    const notice = document.createElement('div');
    notice.className = 'key-notice';
    notice.setAttribute('role', 'status');
    notice.hidden = true;
    const main = document.createElement('div');
    main.className = 'model-main';
    main.append(notice);
    if (modelMaker !== 'all') {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'maker-chip';
      chip.setAttribute('aria-label', t('makerClear'));
      chip.title = t('makerClear');
      chip.append(`${t('filterMaker')} : ${makerName(modelMaker)}`);
      const x = document.createElement('span');
      x.setAttribute('aria-hidden', 'true');
      x.textContent = '✕';
      chip.appendChild(x);
      chip.addEventListener('click', () => {
        modelMaker = 'all';
        renderModels();
        $('modelMaker').focus({ preventScroll: true });
      });
      main.appendChild(chip);
    }
    if (modelProv !== 'all' && modelProv !== 'local') {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'maker-chip';
      chip.title = t('provAll');
      chip.append(`${t('provider')} : ${shortName(modelProv)}`);
      const x = document.createElement('span');
      x.setAttribute('aria-hidden', 'true');
      x.textContent = '✕';
      chip.appendChild(x);
      chip.addEventListener('click', () => {
        modelProv = 'all';
        renderModels();
        $('modelProvider').focus({ preventScroll: true });
      });
      main.appendChild(chip);
    }
    const offers = document.createElement('div');
    offers.className = 'find-offers';
    offers.hidden = true;
    main.append(offers, scroller);
    cols.append(side, main);
    list.append(top, cols);
    if (modelProv !== 'all' && !hasKeyFor(modelProv)) showKeyNotice(modelProv);
    // One list. The ones you can run now come first.
    const sortKey = modelSort() === 'price' ? (m) => priceValue(m, tileProvider(m)) : modelSort() === 'time' ? (m) => timeValue(m, tileProvider(m)) : () => 0;
    const late = (m) => (readyProvidersOf(m).length ? 0 : 1);
    // A stable sort: models with the same figure keep the usual order (two unknown figures: infinity minus infinity is not a number).
    // Default order: alphabetical by name, so a family stays together (Ideogram 4, 4.5, 4.6...), numbers in numeric order.
    // The models without a key are not pushed to the end any more: they are already dimmed. With a price or a time sort, the ones you can run still come first.
    const byName = modelSort() === 'default' || modelSort() === 'new';
    // Newest additions first (date and time of the commit that added the model); the ones added together stay in A-Z order.
    const addedKey = (m) => (modelSort() === 'new' ? String(m.added || '') : '');
    const nameKey = (m) => m.name.replace(/([a-z])\.(\d)/gi, '$1 $2');
    const order = (items) => items.map((m, i) => [m, i, byName ? 0 : late(m), sortKey(m)]).sort((a, b) => a[2] - b[2] || (byName ? addedKey(b[0]).localeCompare(addedKey(a[0])) || nameKey(a[0]).localeCompare(nameKey(b[0]), undefined, { numeric: true, sensitivity: 'base' }) : a[3] === b[3] ? a[1] - b[1] : a[3] - b[3])).map(([m]) => m);
    const grid = document.createElement('div');
    grid.className = 'tiles models';
    const shown = modelMine ? imported : all.filter((x) => inProv(x) && passesAll(x));
    for (const m of order(shown)) grid.appendChild(modelTile(m, tileProvider(m)));
    scroller.appendChild(grid);
    const none = document.createElement('p');
    none.className = 'menu-note model-none';
    none.hidden = true;
    none.textContent = t('noModelFound');
    scroller.appendChild(none);
    filterModels();
    if ($('modelDlg').open && hasKeyFor('local')) loadLocalInfo();
    const infoLine = document.createElement('p');
    infoLine.className = 'menu-note model-info';
    infoLine.id = 'modelInfo';
    list.appendChild(infoLine);
    const current = modelById(state.model);
    $('modelValue').textContent = current ? current.name : '';
    $('modelLabel').textContent = userProvider ? `${t('model')} · ${shortName(userProvider)}` : t('model');
    syncGuideDock();
    if (current) {
      // The chosen model's line shows the same way as on hover (name, description, pills).
      const chosen = scroller.querySelector('.model-tile[aria-pressed="true"]');
      if (chosen) chosen.dispatchEvent(new Event('mouseenter'));
      else infoLine.textContent = `${current.name}: ${label(current)}`;
    }
    scroller.scrollTop = at;
  }

  function textTile(text, on, onClick) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tile text';
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    const thumb = document.createElement('span');
    thumb.className = 'thumb';
    const word = document.createElement('span');
    word.className = 'initial';
    word.textContent = text;
    thumb.appendChild(word);
    b.appendChild(thumb);
    b.addEventListener('click', onClick);
    return b;
  }

  function renderAdvanced() {
    const engine = engineFor(modelById(state.model));
    const ratios = ratiosFor(engine);
    const resolutions = engine ? engine.resolutions : [];
    if (state.render.ratio !== 'auto' && !ratios.some((r) => r.id === state.render.ratio)) state.render.ratio = 'auto';
    // "auto" keeps the size of the sheet layout; a resolution is only applied when picked.
    if (state.render.resolution !== 'auto' && !resolutions.some((r) => r.id === state.render.resolution)) state.render.resolution = 'auto';
    store('kara-render', JSON.stringify(state.render));

    $('advancedBtn').setAttribute('aria-pressed', state.render.on ? 'true' : 'false');
    $('advancedGroups').hidden = !state.render.on;

    const pick = (changes) => {
      Object.assign(state.render, changes);
      renderAdvanced();
      syncCost();
      schedulePreview();
    };
    const rl = $('ratioList');
    rl.textContent = '';
    rl.appendChild(textTile('Auto', state.render.ratio === 'auto', () => {
      $('ratioPop').open = false;
      pick({ ratio: 'auto' });
    }));
    for (const r of ratios) {
      const tile = textTile(r.id, state.render.ratio === r.id, () => {
        $('ratioPop').open = false;
        pick({ ratio: r.id });
      });
      // The tile shows the shape of the ratio.
      const shape = document.createElement('span');
      shape.className = 'shape';
      const k = 54 / Math.max(r.w, r.h);
      shape.style.width = `${Math.round(r.w * k)}%`;
      shape.style.height = `${Math.round(r.h * k)}%`;
      tile.querySelector('.thumb').prepend(shape);
      rl.appendChild(tile);
    }
    const sl = $('resList');
    sl.textContent = '';
    for (const r of [{ id: 'auto', en: 'Auto', fr: 'Auto' }, ...resolutions]) {
      sl.appendChild(textTile(label(r), state.render.resolution === r.id, () => {
        $('resPop').open = false;
        pick({ resolution: r.id });
      }));
    }
    $('ratioValue').textContent = state.render.ratio === 'auto' ? t('auto') : state.render.ratio;
    const res = resolutions.find((r) => r.id === state.render.resolution);
    $('resValue').textContent = res ? label(res) : t('auto');
    $('resPop').hidden = resolutions.length < 2;
  }

  /* ---------- Gallery: every image at once, favourites, order ---------- */

  // The order chosen in the gallery is kept as a list of ids; new images go first.
  function sortByOrder(cards) {
    let order = [];
    try {
      order = JSON.parse(read('kara-order') || '[]');
    } catch (err) {
      order = [];
    }
    const rank = new Map(order.map((id, i) => [id, i]));
    return cards.sort((a, b) => {
      const ra = rank.has(a.id) ? rank.get(a.id) : -1;
      const rb = rank.has(b.id) ? rank.get(b.id) : -1;
      if (ra === -1 && rb === -1) return b.created - a.created;
      if (ra === -1) return -1;
      if (rb === -1) return 1;
      return ra - rb;
    });
  }

  function saveOrder() {
    store('kara-order', JSON.stringify(state.history.map((c) => c.id)));
  }

  async function toggleFav(item) {
    item.fav = !item.fav;
    if (item.blob) {
      try {
        const { url, ...card } = item;
        await window.CDSession.save(card);
      } catch (err) {
        /* still marked for this visit */
      }
    }
    syncFav();
    if (!$('gallery').hidden) renderGallery();
  }

  let galleryFilter = 'all';
  let dragged = null;

  let galleryGrouped = read('kara-group') === '1';

  function renderGallery() {
    const grid = $('galleryGrid');
    grid.textContent = '';
    const items = state.history.filter((c) => galleryFilter === 'all' || c.fav);
    $('galleryEmpty').hidden = items.length > 0;
    for (const b of $('galleryFilter').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.filter === galleryFilter ? 'true' : 'false');
    $('galleryGroup').setAttribute('aria-pressed', galleryGrouped ? 'true' : 'false');
    $('galleryHint').textContent = galleryGrouped ? t('groupHint') : t('galleryHint');
    grid.classList.toggle('grouped', galleryGrouped);
    if (!galleryGrouped) {
      for (const item of items) grid.appendChild(galleryCell(item, true));
      return;
    }
    // Grouped: the images of one batch sit together, at the place of the first one.
    const groups = [];
    const byBatch = new Map();
    for (const item of items) {
      if (item.batch && byBatch.has(item.batch)) byBatch.get(item.batch).push(item);
      else {
        const list = [item];
        if (item.batch) byBatch.set(item.batch, list);
        groups.push(list);
      }
    }
    for (const list of groups) {
      if (list.length < 2) {
        grid.appendChild(galleryCell(list[0], false));
        continue;
      }
      list.sort((a, b) => (a.batchIndex || 0) - (b.batchIndex || 0));
      const box = document.createElement('div');
      box.className = 'g-batch';
      const label = document.createElement('p');
      label.className = 'g-batch-label mono';
      label.textContent = `// ${t('batchOf')} ${list.length} · ${new Date(list[0].created).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US', { dateStyle: 'short', timeStyle: 'short' })}`;
      const inner = document.createElement('div');
      inner.className = 'g-batch-grid';
      for (const item of list) inner.appendChild(galleryCell(item, false));
      box.append(label, inner);
      grid.appendChild(box);
    }
  }

  function galleryCell(item, draggable) {
    const grid = $('galleryGrid');
    const cell = document.createElement('div');
    cell.className = 'g-item';
    cell.draggable = draggable;
    if (state.history[state.view] === item) cell.classList.add('current');
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'g-open';
    const img = document.createElement('img');
    img.src = item.url;
    img.alt = item.name;
    img.loading = 'lazy';
    open.appendChild(img);
    open.addEventListener('click', () => {
      showCard(state.history.indexOf(item), true);
      closeGallery();
    });
    const fav = document.createElement('button');
    fav.type = 'button';
    fav.className = 'g-fav';
    fav.title = t('fav');
    fav.setAttribute('aria-pressed', item.fav ? 'true' : 'false');
    fav.appendChild(icon('heart'));
    fav.addEventListener('click', () => toggleFav(item));
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'g-del';
    del.textContent = '×';
    del.title = t('deleteCard');
    del.addEventListener('click', async () => {
      if (await askConfirm(t('confirmDelete'))) await removeItem(item);
    });
    const cap = document.createElement('p');
    cap.className = 'g-cap';
    cap.textContent = `${item.name.replace(/\.[a-z]+$/i, '')} · ${item.width} x ${item.height}`;
    cell.append(open, fav, del, cap);
    if (!draggable) return cell;
    // Drag and drop to reorder (mouse).
    cell.addEventListener('dragstart', (e) => {
      dragged = item;
      cell.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
    });
    cell.addEventListener('dragend', () => {
      dragged = null;
      cell.classList.remove('dragging');
      for (const c of grid.querySelectorAll('.over')) c.classList.remove('over');
    });
    cell.addEventListener('dragover', (e) => {
      if (!dragged || dragged === item) return;
      e.preventDefault();
      cell.classList.add('over');
    });
    cell.addEventListener('dragleave', () => cell.classList.remove('over'));
    cell.addEventListener('drop', (e) => {
      e.preventDefault();
      if (!dragged || dragged === item) return;
      const current = state.history[state.view];
      state.history.splice(state.history.indexOf(dragged), 1);
      state.history.splice(state.history.indexOf(item), 0, dragged);
      state.view = Math.max(0, state.history.indexOf(current));
      saveOrder();
      syncDeck();
      renderGallery();
    });
    return cell;
  }

  function openGallery() {
    $('gallery').hidden = false;
    document.body.classList.add('gallery-open');
    renderGallery();
    $('galleryClose').focus();
  }

  function closeGallery() {
    $('gallery').hidden = true;
    document.body.classList.remove('gallery-open');
  }

  /* ---------- Image details: model, provider, format, seed, references, full prompt ---------- */

  // Small copies of the reference images sent with a generation, kept with the image (96 px JPEG).
  function tinyCopy(dataUrl) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const k = 96 / Math.max(img.naturalWidth, img.naturalHeight);
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.naturalWidth * k));
        c.height = Math.max(1, Math.round(img.naturalHeight * k));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.7));
      };
      img.onerror = () => resolve(null);
      img.src = dataUrl;
    });
  }

  // Same order and same cut as the server (packRefs): starting images, outfit, accessories, style.
  async function refThumbnails() {
    const max = maxRefs();
    if (!max) return [];
    const list = [];
    if (refsActive()) for (const r of state.refs) list.push({ kind: 'main', data: r.data });
    if (guideMode() === 'ref') list.push({ kind: 'guide', data: await guidePng('ref') });
    for (const kind of ['outfit', 'accessories', 'look']) for (const r of state.groupRefs[kind] || []) list.push({ kind, data: r.data });
    const out = [];
    for (const r of list.slice(0, max)) {
      const src = await tinyCopy(r.data);
      if (src) out.push({ kind: r.kind, src });
    }
    return out;
  }

  // Closest named ratio, for the format line.
  function ratioName(w, h) {
    let best = null;
    let bestD = Infinity;
    for (const r of state.cfg.models.ratios) {
      const d = Math.abs(Math.log(r.w / r.h) - Math.log(w / h));
      if (d < bestD) {
        bestD = d;
        best = r.id;
      }
    }
    return best;
  }

  function renderCardInfo(item) {
    const box = $('cardInfo');
    box.textContent = '';
    if (!item) return;
    const m = item.model ? modelById(item.model) : null;
    const nf = new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US', { maximumFractionDigits: 1 });
    const rows = [
      [t('infoModel'), m ? m.name : item.model || '?'],
      [t('infoProvider'), item.provider && STR[lang].providers[item.provider] ? STR[lang].providers[item.provider][0] : '?'],
      [t('infoFormat'), `${ratioName(item.width, item.height)} · ${item.width} x ${item.height} · ${nf.format((item.width * item.height) / 1048576)} MP`],
      [t('infoSeed'), String(item.seed)],
      ...(item.seconds ? [[t('infoTime'), fmtTime(item.seconds)]] : []),
      [t('infoMade'), new Date(item.created).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' })],
    ];
    const dl = document.createElement('dl');
    for (const [k, v] of rows) {
      const dt = document.createElement('dt');
      dt.textContent = k;
      const dd = document.createElement('dd');
      dd.textContent = v;
      dl.append(dt, dd);
    }
    const refsT = document.createElement('dt');
    refsT.textContent = t('infoRefs');
    const refsD = document.createElement('dd');
    const refs = Array.isArray(item.refThumbs) ? item.refThumbs : [];
    if (!Array.isArray(item.refThumbs)) refsD.textContent = t('infoRefsOld');
    else if (!refs.length) refsD.textContent = t('infoNoRefs');
    else {
      const strip = document.createElement('div');
      strip.className = 'info-refs';
      refs.forEach((r, i) => {
        const fig = document.createElement('figure');
        const img = document.createElement('img');
        img.src = r.src;
        img.alt = '';
        const cap = document.createElement('figcaption');
        cap.textContent = `${i + 1} · ${(t('refKinds') || {})[r.kind] || r.kind}`;
        fig.append(img, cap);
        strip.appendChild(fig);
      });
      refsD.appendChild(strip);
      if (item.refMode) {
        const note = document.createElement('small');
        note.textContent = (t('refModes') || {})[item.refMode] || '';
        refsD.appendChild(note);
      }
    }
    dl.append(refsT, refsD);
    const head = document.createElement('div');
    head.className = 'info-prompt-head';
    const label = document.createElement('span');
    label.className = 'mono';
    label.textContent = t('infoPrompt');
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'ghost small';
    labelWith(copy, 'copy', t('copy'));
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(item.prompt || '');
        labelWith(copy, 'check', t('copied'));
      } catch (err) {
        copy.textContent = '!';
      }
      setTimeout(() => labelWith(copy, 'copy', t('copy')), 1500);
    });
    head.append(label, copy);
    const pre = document.createElement('pre');
    pre.textContent = item.prompt || '';
    box.append(dl, head, pre);
  }

  // Shown while the pointer is on the button or the panel (mouse), or toggled by a click (touch, keyboard).
  function setupCardInfo() {
    const btn = $('infoCard');
    const box = $('cardInfo');
    let pinned = false;
    let timer = null;
    const show = () => {
      clearTimeout(timer);
      const item = state.history[state.view];
      if (!item) return;
      renderCardInfo(item);
      box.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
    };
    const hide = () => {
      box.hidden = true;
      pinned = false;
      btn.setAttribute('aria-expanded', 'false');
    };
    const later = () => {
      clearTimeout(timer);
      if (!pinned) timer = setTimeout(hide, 250);
    };
    const hover = window.matchMedia('(hover: hover)').matches;
    if (hover) {
      for (const el of [btn, box]) {
        el.addEventListener('mouseenter', show);
        el.addEventListener('mouseleave', later);
      }
    }
    btn.addEventListener('click', () => {
      if (pinned) return hide();
      pinned = true;
      show();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !box.hidden) hide();
    });
    document.addEventListener('click', (e) => {
      if (pinned && !box.contains(e.target) && !btn.contains(e.target)) hide();
    });
  }

  /* ---------- About ---------- */

  const REPO = 'https://github.com/DashDashDesign/Kara';
  const SITE = 'https://dashdash.design';
  // People whose pull request was merged, shown in About (add a line at each merge).
  const CONTRIBUTORS = [
    { name: 'Anurag Dubey', github: 'anuragdubey2004' },
  ];

  // Sites that feature Kara, shown in the About window ("Featured on"). To add, change or remove one, edit this list:
  // name (also read aloud), url (the page about Kara there), logo (a file in public/assets, shown on a dark badge).
  // A site that supplies a ready-made badge: use badge instead of logo (the badge is shown as it is).
  const FEATURED_ON = [
    { name: 'Origin Tech', url: 'https://origintech.live/products/kara?o=e29c526', logo: 'assets/featured-origintech.svg' },
    { name: 'Shaike', url: 'https://shaike.ai/ai-tool/kara/', logo: 'assets/featured-shaike.png' },
  ];

  function openAbout() {
    const body = $('aboutBody');
    body.textContent = '';
    const el = (tag, cls, text) => {
      const n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text) n.textContent = text;
      return n;
    };
    const link = (href, text, cls = 'ghost small') => {
      const a = el('a', cls, text);
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener';
      return a;
    };
    const by = el('p', 'about-by');
    const studio = link(SITE, '', 'about-studio');
    studio.setAttribute('aria-label', 'Dash Dash');
    const mark = document.createElement('img');
    mark.src = 'assets/logo-light.svg';
    mark.alt = 'Dash Dash';
    studio.appendChild(mark);
    by.append(`${t('aboutBy')} `, studio);
    // Contributors: a small round avatar each (their GitHub picture, initials when offline), the name on hover,
    // their GitHub page on click, so the row stays small however many there are.
    const people = el('p', 'about-contrib', t('aboutContrib'));
    for (const c of CONTRIBUTORS) {
      const a = link(`https://github.com/${c.github}`, '', 'about-avatar');
      a.title = c.name;
      a.setAttribute('aria-label', c.name);
      a.append(el('span', '', c.name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()));
      const img = document.createElement('img');
      img.alt = '';
      img.src = `https://github.com/${c.github}.png?size=64`;
      img.addEventListener('error', () => img.remove());
      a.append(img);
      people.append(a);
    }
    people.append(link(`${REPO}/graphs/contributors`, t('aboutContribAll'), 'about-contrib-all'));
    const featured = el('div', 'about-featured');
    featured.append(el('p', 'about-label', t('aboutFeatured')));
    const featuredRow = el('div', 'about-featured-row');
    for (const f of FEATURED_ON) {
      const a = link(f.url, '', `about-featured-logo${f.badge ? ' is-badge' : ''}`);
      a.title = f.name;
      a.setAttribute('aria-label', f.name);
      const img = document.createElement('img');
      img.src = f.badge || f.logo;
      img.alt = '';
      a.append(img);
      featuredRow.append(a);
    }
    featured.append(featuredRow);
    const row = el('div', 'about-links');
    row.append(link(REPO, t('aboutRepo')), Object.assign(link(`${REPO}/issues/new`, t('aboutFeedback'), 'primary small'), { title: t('aboutFeedbackNote') }), link(SITE, `${t('aboutSite')} · dashdash.design`));
    const close = el('button', 'ghost small about-close', t('close'));
    close.type = 'button';
    close.addEventListener('click', () => $('about').close());
    // The demo video: a button first, the YouTube player (no-cookie address) only after a click, so nothing is
    // requested from YouTube just by opening this window and the app still works offline.
    const demo = el('div', 'about-demo');
    const play = el('button', 'about-demo-play', `▶  ${t('aboutDemo')}`);
    play.type = 'button';
    play.addEventListener('click', () => {
      const frame = document.createElement('iframe');
      frame.src = 'https://www.youtube-nocookie.com/embed/sbWnhC0Yd08?autoplay=1&rel=0';
      frame.title = 'Kara';
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      demo.textContent = '';
      demo.append(frame);
      // Closing the window (button, Escape or a click outside) removes the player, so the sound stops.
      // (watching the open attribute instead of the close event, which some browsers send late)
      const watch = new MutationObserver(() => {
        if ($('about').open) return;
        frame.remove();
        watch.disconnect();
      });
      watch.observe($('about'), { attributes: true, attributeFilter: ['open'] });
    });
    demo.append(play, el('span', 'menu-note', t('aboutDemoNote')));
    const zone = (...nodes) => { const z = el('div', 'about-zone'); z.append(...nodes); return z; };
    body.append(
      zone(el('p', 'mono', `// Kara${state.cfg.version ? ` · ${t('versionWord')} ${state.cfg.version}` : ''}`), el('p', 'about-text', t('aboutText')), demo),
      zone(by, row, el('p', 'menu-note', t('aboutLicense'))),
      zone(featured, people),
    );
    // The app installed on a computer can update itself from GitHub; the online version is always up to date.
    if (state.cfg.settings && state.cfg.settings.editable) body.append(updateBox(el));
    body.append(close);
    $('about').showModal();
  }

  // How to use Kara from Claude: the download, the steps, and the lines to copy (only on a copy that runs on this computer).
  function openMcp() {
    const body = $('mcpBody');
    body.textContent = '';
    const el = (tag, cls, text) => {
      const n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text) n.textContent = text;
      return n;
    };
    const copyBox = (text) => {
      const box = el('div', 'mcp-copy');
      const code = el('pre', '', text);
      const btn = el('button', 'ghost small', t('mcpCopy'));
      btn.type = 'button';
      btn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(text);
          btn.textContent = t('copied');
          setTimeout(() => (btn.textContent = t('mcpCopy')), 1500);
        } catch (err) {
          const range = document.createRange();
          range.selectNodeContents(code);
          getSelection().removeAllRanges();
          getSelection().addRange(range);
        }
      });
      box.append(code, btn);
      return box;
    };
    // The real paths of this copy of Kara and of the Node it runs with (the installed app brings its own Node), with forward slashes: valid in JSON and in every shell.
    const slash = (p) => String(p).split('\\').join('/');
    const file = slash(state.cfg.mcpFile || 'mcp.js');
    const node = slash(state.cfg.mcpNode || 'node');
    const download = el('a', 'primary small', t('mcpDownload'));
    download.href = '/api/mcpb';
    download.download = 'Kara.mcpb';
    const close = el('button', 'ghost small about-close', t('close'));
    close.type = 'button';
    close.addEventListener('click', () => $('mcp').close());
    body.append(
      el('p', 'mono', `// ${t('mcpTitle')}`),
      el('p', 'about-text', t('mcpIntro')),
      el('p', 'mcp-h', t('mcpDesktop')),
      el('p', 'menu-note', t('mcpStep1')),
      download,
      el('p', 'menu-note', t('mcpStep2')),
      el('p', 'menu-note', t('mcpStep3')),
      el('p', 'mcp-h', t('mcpCode')),
      copyBox(`claude mcp add kara -- "${node}" "${file}"`),
      el('p', 'mcp-h', t('mcpOther')),
      copyBox(JSON.stringify({ mcpServers: { kara: { command: node, args: [file] } } }, null, 2)),
      el('p', 'menu-note', t('mcpFree')),
      close
    );
    $('mcp').showModal();
  }

  function updateBox(el) {
    const box = el('div', 'about-update');
    const note = el('p', 'menu-note', t('updChecking'));
    const btn = el('button', 'primary small', t('updBtn'));
    btn.type = 'button';
    btn.hidden = true;
    box.append(el('p', 'mono', `// ${t('updTitle')}`), note, btn);
    checkUpdate().then((u) => {
      if (u.error) {
        note.textContent = t('updError').replace('{e}', u.error);
        return;
      }
      const day = u.date ? new Date(u.date).toLocaleDateString(lang) : '';
      note.textContent = !u.available ? t('updUpToDate') : u.current ? t('updAvailable').replace(' ({d})', day ? ` (${day})` : '').replace('{d}', day) : t('updUnknown');
      btn.hidden = !u.available;
    });
    btn.addEventListener('click', async () => {
      if (btn.onclick) return;
      btn.disabled = true;
      btn.textContent = t('updBusy');
      try {
        await api('/api/update', { method: 'POST' });
        note.textContent = t('updDone');
        $('aboutBtn').classList.remove('has-update');
        // One click restarts the app; the page waits for the new server, then reloads.
        btn.disabled = false;
        btn.textContent = t('updRestart');
        btn.onclick = async (e) => {
          e.stopImmediatePropagation();
          btn.disabled = true;
          btn.textContent = t('updRestarting');
          await api('/api/restart', { method: 'POST' }).catch(() => {});
          await sleep(1200);
          for (let i = 0; i < 40; i++) {
            try {
              const r = await fetch('/api/config', { cache: 'no-store' });
              if (r.ok) break;
            } catch (err) {
              /* not up yet */
            }
            await sleep(500);
          }
          location.reload();
        };
      } catch (err) {
        note.textContent = t('updFailed').replace('{e}', err.message);
        btn.disabled = false;
        btn.textContent = t('updBtn');
      }
    });
    return box;
  }

  // Asked once at start (a dot on About when a new version exists), then each time About opens.
  async function checkUpdate() {
    try {
      const u = await api('/api/update');
      $('aboutBtn').classList.toggle('has-update', !!u.available && !u.error);
      return u;
    } catch (err) {
      return { error: err.message };
    }
  }

  /* ---------- The wheel scrolls the menus on the left, wherever the pointer is ---------- */

  function setupSideScroll() {
    document.addEventListener('wheel', (e) => {
      // Face editor open: only its own list of settings scrolls, never the page behind it.
      const fe = $('faceEditor');
      if (fe && !fe.hidden) {
        if (!e.target.closest('.fe-side')) e.preventDefault();
        return;
      }
      if (!document.body.classList.contains('layout-side') || e.ctrlKey) return;
      if (!$('viewer').hidden || !$('gallery').hidden || document.querySelector('dialog[open]')) return;
      // Places that scroll on their own keep the wheel.
      if (e.target.closest('.side, .pop-panel, .drop-panel, .card-info, textarea, select, .dock')) return;
      const side = document.querySelector('.side');
      if (!side) return;
      e.preventDefault();
      side.scrollBy({ top: e.deltaY, behavior: 'auto' });
    }, { passive: false });
  }

  /* ---------- Zoom into the image: wheel or pinch to zoom, drag to move ---------- */

  const zoom = { scale: 1, x: 0, y: 0, fit: 1 };
  const touches = new Map();
  let pinchFrom = null;

  // Where the image sits on the page, so the viewer can grow out of it and shrink back into it.
  function placeOnPage() {
    const img = $('viewerImg');
    const r = (viewerOrigin || $('result')).getBoundingClientRect();
    if (!img.naturalWidth || !r.width) return false;
    const s = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight);
    zoom.scale = s;
    zoom.x = r.left + (r.width - img.naturalWidth * s) / 2;
    zoom.y = r.top + (r.height - img.naturalHeight * s) / 2;
    drawZoom();
    return true;
  }

  // A short move (.22s) between the page and the viewer; the CSS skips it when the system asks for less motion.
  function glide(then) {
    const viewer = $('viewer');
    viewer.classList.add('gliding');
    clearTimeout(glide.timer);
    glide.timer = setTimeout(() => {
      viewer.classList.remove('gliding');
      if (then) then();
    }, 230);
  }

  // The viewer grows out of the image on the page, or out of another element when one is given.
  let viewerOrigin = null;
  function openViewer(fromSrc, origin) {
    viewerOrigin = typeof fromSrc === 'string' ? origin : null;
    const src = viewerOrigin ? fromSrc : $('result').getAttribute('src');
    if (!src || (!viewerOrigin && $('result').hidden)) return;
    const img = $('viewerImg');
    const viewer = $('viewer');
    const start = () => {
      viewer.classList.remove('shown', 'gliding');
      viewer.hidden = false;
      document.body.classList.add('viewer-open');
      if (!placeOnPage()) {
        viewer.classList.add('shown');
        return fitViewer();
      }
      requestAnimationFrame(() => {
        glide();
        viewer.classList.add('shown');
        fitViewer();
      });
    };
    img.onload = start;
    img.src = src;
    $('viewerMapImg').src = src;
    if (img.complete && img.naturalWidth) {
      img.onload = null;
      start();
    }
    $('viewerClose').focus();
  }

  function closeViewer() {
    const viewer = $('viewer');
    touches.clear();
    pinchFrom = null;
    viewer.classList.remove('grabbing');
    $('viewerMap').hidden = true;
    const done = () => {
      viewer.hidden = true;
      viewer.classList.remove('shown');
      document.body.classList.remove('viewer-open');
    };
    viewer.classList.remove('shown');
    glide(done);
    if (!placeOnPage()) {
      clearTimeout(glide.timer);
      done();
    }
  }

  function drawZoom() {
    const img = $('viewerImg');
    img.style.transform = `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.scale})`;
    // Past twice the real size, show the pixels sharp instead of blurred.
    img.classList.toggle('pixels', zoom.scale >= 2);
    $('viewerZoom').textContent = `${Math.round(zoom.scale * 100)} %`;
    drawMap();
  }

  // The minimap: the whole image small, with a frame on the part shown. Only when zoomed past the edges.
  const MAP_W = 160;
  function viewArea() {
    const box = $('viewer').getBoundingClientRect();
    return [box.width, box.height - 64];
  }

  function drawMap() {
    const img = $('viewerImg');
    const map = $('viewerMap');
    if (!img.naturalWidth) return (map.hidden = true);
    const [vw, vh] = viewArea();
    const nw = img.naturalWidth;
    const nh = img.naturalHeight;
    const left = Math.max(0, -zoom.x / zoom.scale);
    const top = Math.max(0, -zoom.y / zoom.scale);
    const right = Math.min(nw, (vw - zoom.x) / zoom.scale);
    const bottom = Math.min(nh, (vh - zoom.y) / zoom.scale);
    map.hidden = left <= 1 && top <= 1 && right >= nw - 1 && bottom >= nh - 1;
    if (map.hidden) return;
    const k = MAP_W / nw;
    map.style.width = `${MAP_W}px`;
    map.style.height = `${Math.round(nh * k)}px`;
    const frame = $('viewerMapBox').style;
    frame.left = `${left * k}px`;
    frame.top = `${top * k}px`;
    frame.width = `${Math.max(4, (right - left) * k)}px`;
    frame.height = `${Math.max(4, (bottom - top) * k)}px`;
  }

  // A click or a drag on the minimap centres the view on that point.
  function centreFromMap(e) {
    const img = $('viewerImg');
    const r = $('viewerMap').getBoundingClientRect();
    const [vw, vh] = viewArea();
    const cx = ((e.clientX - r.left) / r.width) * img.naturalWidth;
    const cy = ((e.clientY - r.top) / r.height) * img.naturalHeight;
    zoom.x = vw / 2 - cx * zoom.scale;
    zoom.y = vh / 2 - cy * zoom.scale;
    drawZoom();
  }

  function fitViewer() {
    const img = $('viewerImg');
    const box = $('viewer').getBoundingClientRect();
    if (!img.naturalWidth) return;
    // A margin all around, so there is empty space to click to close.
    zoom.fit = Math.min((box.width - 96) / img.naturalWidth, (box.height - 160) / img.naturalHeight);
    zoom.scale = zoom.fit;
    zoom.x = (box.width - img.naturalWidth * zoom.scale) / 2;
    zoom.y = (box.height - 64 - img.naturalHeight * zoom.scale) / 2;
    drawZoom();
  }

  // Zooms around a point of the screen, so what is under the cursor stays under it.
  function zoomAt(factor, cx, cy) {
    const next = Math.max(Math.min(zoom.fit, 1) * 0.5, Math.min(Math.max(32, zoom.fit * 4), zoom.scale * factor));
    const f = next / zoom.scale;
    zoom.x = cx - (cx - zoom.x) * f;
    zoom.y = cy - (cy - zoom.y) * f;
    zoom.scale = next;
    drawZoom();
  }

  function viewerCentre() {
    const box = $('viewer').getBoundingClientRect();
    return [box.width / 2, (box.height - 64) / 2];
  }

  // Measured after opening: no part of the panel may be outside the window (phones: the Balance menu opened to the left, off screen).
  function keepOnScreen(panel) {
    panel.style.left = '';
    panel.style.right = '';
    const margin = 10;
    // clientWidth, not innerWidth: on a phone the window itself grows when a panel sticks out.
    const width = document.documentElement.clientWidth;
    const box = panel.getBoundingClientRect();
    if (box.left >= margin && box.right <= width - margin) return;
    // Where the left edge should be in the window, then the same place measured from the menu's button (the panel is positioned from it).
    const want = Math.max(margin, Math.min(box.left, width - margin - box.width));
    const base = (panel.offsetParent || document.body).getBoundingClientRect().left;
    panel.style.right = 'auto';
    panel.style.left = `${want - base}px`;
  }

  function setupViewer() {
    const viewer = $('viewer');
    const local = (e) => {
      const box = viewer.getBoundingClientRect();
      return [e.clientX - box.left, e.clientY - box.top];
    };
    $('result').addEventListener('click', openViewer);
    $('viewerClose').addEventListener('click', closeViewer);
    $('viewerFit').addEventListener('click', fitViewer);
    $('viewerOne').addEventListener('click', () => zoomAt(1 / zoom.scale, ...viewerCentre()));
    viewer.addEventListener('wheel', (e) => {
      e.preventDefault();
      zoomAt(Math.exp(-e.deltaY * 0.0015), ...local(e));
    }, { passive: false });
    viewer.addEventListener('dblclick', (e) => {
      if (e.target.closest('.viewer-bar')) return;
      // Zoomed in or out: back to the starting view. At the starting view: actual size on the point.
      if (Math.abs(zoom.scale - zoom.fit) > 0.01) {
        glide();
        return fitViewer();
      }
      const [x, y] = local(e);
      const px = (x - zoom.x) / zoom.scale;
      const py = (y - zoom.y) / zoom.scale;
      const [vw, vh] = viewArea();
      zoom.scale = 1;
      zoom.x = vw / 2 - px;
      zoom.y = vh / 2 - py;
      glide();
      drawZoom();
    });
    // A click in the empty area around the image (not a drag) closes the viewer.
    let press = null;
    const map = $('viewerMap');
    map.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      map.setPointerCapture(e.pointerId);
      map.dragging = true;
      centreFromMap(e);
    });
    map.addEventListener('pointermove', (e) => {
      if (map.dragging) centreFromMap(e);
    });
    const stopMap = () => (map.dragging = false);
    map.addEventListener('pointerup', stopMap);
    map.addEventListener('pointercancel', stopMap);
    map.addEventListener('dblclick', (e) => e.stopPropagation());
    viewer.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.viewer-bar')) return;
      press = touches.size ? null : { x: e.clientX, y: e.clientY, empty: e.target === viewer };
      viewer.setPointerCapture(e.pointerId);
      touches.set(e.pointerId, local(e));
      viewer.classList.add('grabbing');
    });
    viewer.addEventListener('pointermove', (e) => {
      if (!touches.has(e.pointerId)) return;
      const [x, y] = local(e);
      const [px, py] = touches.get(e.pointerId);
      touches.set(e.pointerId, [x, y]);
      if (touches.size === 1) {
        zoom.x += x - px;
        zoom.y += y - py;
        drawZoom();
        return;
      }
      // Two fingers: zoom by the change of distance, around the middle of the fingers.
      const [a, b] = [...touches.values()];
      const dist = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinchFrom) zoomAt(dist / pinchFrom, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      pinchFrom = dist;
    });
    const release = (e) => {
      const tap = press && e.type === 'pointerup' && touches.size === 1 && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 5;
      if (tap && press.empty) {
        press = null;
        closeViewer();
        return;
      }
      touches.delete(e.pointerId);
      pinchFrom = null;
      if (!touches.size) viewer.classList.remove('grabbing');
    };
    viewer.addEventListener('pointerup', release);
    viewer.addEventListener('pointercancel', release);
    window.addEventListener('resize', () => {
      if (!viewer.hidden) fitViewer();
    });
  }

  function viewerKeys(e) {
    if (e.key === 'Escape') closeViewer();
    else if (e.key === '+' || e.key === '=') zoomAt(1.25, ...viewerCentre());
    else if (e.key === '-') zoomAt(0.8, ...viewerCentre());
    else if (e.key === '0') fitViewer();
    else if (e.key === '1') zoomAt(1 / zoom.scale, ...viewerCentre());
    else return;
    e.preventDefault();
  }

  /* ---------- Starting images (references) ---------- */

  const currentModel = () => modelById(state.model);
  // The provider's engine may take fewer images than the model (a local workflow: text only).
  const maxRefs = () => {
    const m = currentModel();
    if (!m || !m.refs) return 0;
    const e = engineFor(m);
    return e && e.maxRefs !== undefined ? e.maxRefs : m.maxRefs || 4;
  };
  const refsActive = () => state.refs.length > 0 && maxRefs() > 0;
  // How many images of each kind the model will get, in the order the server keeps them
  // (starting images, face drawing, outfit, accessories, style): the last ones are left out past the maximum.
  function refBudget() {
    const max = maxRefs();
    const wanted = {
      main: state.refs.length,
      guide: guideMode() === 'ref' ? 1 : 0,
      outfit: (state.groupRefs.outfit || []).length,
      accessories: (state.groupRefs.accessories || []).length,
      look: (state.groupRefs.look || []).length,
    };
    const kept = {};
    let room = max;
    for (const k of Object.keys(wanted)) {
      kept[k] = Math.min(wanted[k], room);
      room -= kept[k];
    }
    const total = Object.values(wanted).reduce((a, b) => a + b, 0);
    return { max, total, kept, over: max > 0 && total > max };
  }
  function refOverNote(budget) {
    return t('refOver').replace('{max}', budget.max).replace('{total}', budget.total).replace('{n}', budget.total - budget.max);
  }

  /* ---------- The face drawing as a guide for the image ---------- */

  let guideOn = read('kara-guide') === '1';
  // How the drawing is used with the current model: 'control' (ControlNet workflow on this PC: the drawing steers the image),
  // 'ref' (sent as a reference image), or null (this model takes no image, or a starting image already gives the face).
  function guideMode() {
    if (!guideOn) return null;
    if (state.refMode === 'sheet' && refsActive()) return null;
    const engine = engineFor(currentModel());
    if (engine && engine.guideWorkflow) return 'control';
    return maxRefs() > 0 ? 'ref' : null;
  }
  // The drawing as a PNG: lines on white for ControlNet (portrait), flat colours on light grey as a reference (square).
  async function guideCopy(mode) {
    const full = await guidePng(mode === 'control' ? 'control' : 'ref');
    const img = new Image();
    img.src = full;
    await img.decode();
    const k = 512 / img.naturalWidth;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = Math.round(img.naturalHeight * k);
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  }
  async function guidePng(mode) {
    const [w, h] = mode === 'control' ? [1024, 1280] : [1024, 1024];
    const svg = faceSvg(null, false, mode).replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="230" `);
    const img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = mode === 'control' ? '#ffffff' : '#e9e9e6';
    ctx.fillRect(0, 0, w, h);
    const k = Math.min(w / 200, h / 230);
    // As a reference image, slightly blurred: the model takes the proportions, not the drawn lines.
    if (mode === 'ref') ctx.filter = 'blur(7px)';
    ctx.drawImage(img, (w - 200 * k) / 2, (h - 230 * k) / 2, 200 * k, 230 * k);
    ctx.filter = 'none';
    return canvas.toDataURL('image/png');
  }
  function guideHint() {
    const mode = guideMode();
    if (!guideOn) return t('guideOff');
    return mode === 'control' ? t('guideControl') : mode === 'ref' ? t('guideRef') : t('guideNone');
  }
  // 
  // The details chip: the start of what is written (green), or "Add…" when the field is empty.
  function syncExtraChip() {
    const pop = $('extraPop');
    if (!pop) return;
    const text = (state.extra || '').replace(/\s+/g, ' ').trim();
    pop.classList.toggle('on', !!text);
    $('extraName').textContent = t('extraShort');
    $('extraValue').textContent = text ? (text.length > 20 ? `${text.slice(0, 19).trimEnd()}…` : text) : t('extraEmpty');
  }

  // The face drawing chip in the bottom bar: only where ControlNet exists (Z-Image Turbo on your own machine).
  // Hover it to switch it on or off, set its strength, and read what it does.
  let guideStrength = (() => {
    const v = Number(read('kara-guide-strength'));
    return v >= 0.2 && v <= 0.9 ? v : 0.55;
  })();
  function buildGuidePop() {
    const body = $('guideBody');
    if (body.dataset.built) return;
    body.dataset.built = '1';
    const make = (tag, cls, id) => {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (id) e.id = id;
      return e;
    };
    const sw = make('label', 'guide-switch');
    const box = make('input', '', 'guideSwitch');
    box.type = 'checkbox';
    sw.append(box, make('span', '', 'guideSwitchText'));
    box.addEventListener('change', () => {
      guideOn = box.checked;
      store('kara-guide', guideOn ? '1' : '0');
      syncControls();
      renderRefs();
      schedulePreview();
    });
    const row = make('div', 'guide-strength');
    const head = make('div', 'gs-head');
    head.append(make('span', '', 'guideStrengthLabel'), make('b', '', 'guideStrengthValue'));
    const range = make('input', '', 'guideStrengthRange');
    range.type = 'range';
    range.min = '20';
    range.max = '90';
    range.step = '5';
    const ends = make('div', 'gs-ends');
    ends.append(make('span', '', 'guideLoose'), make('span', '', 'guideStrict'));
    row.append(head, range, ends);
    range.addEventListener('input', () => {
      guideStrength = Number(range.value) / 100;
      store('kara-guide-strength', String(guideStrength));
      $('guideStrengthValue').textContent = `${Math.round(guideStrength * 100)} %`;
    });
    const open = make('button', 'ghost small', 'guideEditorBtn');
    open.type = 'button';
    open.addEventListener('click', () => {
      $('guidePop').open = false;
      openFaceEditor('faceShape');
    });
    body.append(sw, row, make('p', 'guide-explain', 'guideExplain'), make('p', 'guide-explain lock', 'guideWhyLock'), open);
  }
  function syncGuideDock() {
    const pop = $('guidePop');
    if (!pop || !state.cfg) return;
    const engine = engineFor(currentModel());
    const can = !!(engine && engine.guideWorkflow);
    pop.hidden = !can;
    if (!can) {
      pop.open = false;
      return;
    }
    buildGuidePop();
    pop.classList.toggle('on', guideOn);
    $('guideLabel').textContent = t('guideShort');
    $('guideValue').textContent = guideOn ? t('guideStateOn') : t('guideStateOff');
    $('guideSwitch').checked = guideOn;
    $('guideSwitchText').textContent = t('guide');
    $('guideStrengthLabel').textContent = t('guideStrength');
    $('guideStrengthValue').textContent = `${Math.round(guideStrength * 100)} %`;
    if (document.activeElement !== $('guideStrengthRange')) $('guideStrengthRange').value = String(Math.round(guideStrength * 100));
    $('guideLoose').textContent = t('guideLoose');
    $('guideStrict').textContent = t('guideStrict');
    $('guideExplain').textContent = t('guideExplain');
    $('guideWhyLock').textContent = t('guideWhyLock');
    $('guideEditorBtn').textContent = t('faceEditor');
  }

  // A checkbox, wherever the face is drawn.
  function guideToggle() {
    const box = document.createElement('label');
    box.className = 'guide-toggle';
    const input = document.createElement('input');
    input.type = 'checkbox';
    const text = document.createElement('span');
    text.textContent = t('guide');
    const hint = document.createElement('small');
    box.append(input, text, hint);
    input.addEventListener('change', () => {
      guideOn = input.checked;
      store('kara-guide', guideOn ? '1' : '0');
      syncControls();
      renderRefs();
      schedulePreview();
    });
    box.syncGuide = () => {
      input.checked = guideOn;
      hint.textContent = guideHint();
      box.classList.toggle('on', !!guideMode());
    };
    box.syncGuide();
    return box;
  }

  // Images are shrunk in the browser (longest side 1536 px, JPEG) before they are sent.
  function shrink(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, 1536 / Math.max(img.naturalWidth, img.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.naturalWidth * k);
        canvas.height = Math.round(img.naturalHeight * k);
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/jpeg', 0.9));
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error(t('refBadFile')));
      };
      img.src = url;
    });
  }

  async function addRefs(files) {
    showError('');
    for (const file of files) {
      if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
        showError(t('refBadFile'));
        continue;
      }
      if (state.refs.length >= 5) break;
      try {
        state.refs.push({ data: await shrink(file), name: file.name });
      } catch (err) {
        showError(err.message);
      }
    }
    renderRefs();
    schedulePreview();
  }

  function renderRefs() {
    const list = $('refList');
    list.textContent = '';
    state.refs.forEach((ref, i) => {
      const box = document.createElement('div');
      box.className = 'ref';
      const img = document.createElement('img');
      img.src = ref.data;
      img.alt = ref.name;
      const x = document.createElement('button');
      x.type = 'button';
      x.textContent = '×';
      x.setAttribute('aria-label', 'remove');
      x.addEventListener('click', () => {
        state.refs.splice(i, 1);
        renderRefs();
        schedulePreview();
      });
      if (maxRefs() && i >= refBudget().kept.main) box.classList.add('dropped');
      box.append(img, x);
      list.appendChild(box);
    });
    const has = state.refs.length > 0;
    let clearMain = $('refsClearMain');
    if (!clearMain) {
      clearMain = refsClearButton(() => {
        state.refs = [];
      });
      clearMain.id = 'refsClearMain';
      list.after(clearMain);
    }
    clearMain.hidden = state.refs.length < 2;
    $('refModeRow').hidden = !has || !maxRefs();
    for (const b of $('refModeRow').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.mode === state.refMode ? 'true' : 'false');
    let note = '';
    if (has && !maxRefs()) note = t('refNoModel');
    else if (has && refBudget().over) note = refOverNote(refBudget());
    else if (refsActive() && state.refMode === 'sheet') note = t('refSheetNote');
    else if (refsActive() && state.refMode === 'inspire') note = t('refInspireNote');
    $('refNote').textContent = note;
    syncGroupRefs();
    // Sheet mode leaves the menus about the person out of the prompt: show it.
    const dim = refsActive() && state.refMode === 'sheet';
    for (const sec of $('controls').querySelectorAll('.section')) {
      sec.classList.toggle('dimmed', dim);
      // Greyed menus cannot be opened or clicked: they would change nothing.
      sec.inert = dim;
      if (dim) for (const d of sec.querySelectorAll('details[open]')) d.open = false;
    }
  }

  /* ---------- Settings: provider and API key ---------- */

  let pendingProvider = null;

  // A model whose providers have no key yet: open Keys on the first of them.
  function askKey(provider, modelId) {
    store('kara-model', modelId);
    openProviders(provider, t('needKeyFor').replace('{p}', STR[lang].providers[provider][0]));
    $('apiKey').focus();
  }

  // After a key is saved or forgotten: models available, provider of the current model, status.
  function afterKeysChanged() {
    const wanted = read('kara-model');
    const m = modelById(wanted);
    if (m && readyProvidersOf(m).length) useModel(wanted);
    else userProvider = pickProvider(modelById(state.model));
    renderModels();
    renderAdvanced();
    renderRefs();
    syncCost();
    schedulePreview();
    refreshStatus();
    loadBalances();
  }

  // ComfyUI on your own machine needs no key: it is ready when it answers.
  let localUp = null;
  async function checkLocal() {
    if (!providersHere().includes('local')) return;
    const up = await api('/api/status', { headers: providerHeaders('local') }).then((s) => !!s.ok).catch(() => false);
    if (up === localUp) return;
    localUp = up;
    syncBalances();
  }
  const currentSettings = () => pendingProvider || userProvider || (state.cfg.settings || {}).provider;
  const isReady = (p) => hasKeyFor(p) && !(p === 'local' && localUp === false);

  // The rows of the providers window: the ready ones, then those that still need a key.
  function renderProviderRows(provider) {
    const list = $('providerList');
    const at = list.scrollTop;
    // The key-keeping choice is parked (hidden, in the page) while the list is redrawn, so it keeps its state and its texts.
    if (rememberWrap && rememberWrap.parentNode === list) {
      rememberWrap.hidden = true;
      document.body.appendChild(rememberWrap);
    }
    list.textContent = '';
    const q = $('provFind').value.trim().toLowerCase();
    const ids = SHOWN.filter((p) => providersHere().includes(p) && (!q || `${p} ${shortName(p)} ${STR[lang].providers[p].join(' ')}`.toLowerCase().includes(q)));
    if (!q) {
      const total = totalCard();
      if (total) list.append(total);
    }
    for (const [title, group] of [[t('provGroupReady'), ids.filter(isReady)], [t('provGroupAdd'), ids.filter((p) => !isReady(p))]]) {
      if (!group.length) continue;
      const h = document.createElement('p');
      h.className = 'side-title';
      h.textContent = title;
      list.append(h);
      for (const p of group) {
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'prov-card';
        row.dataset.provider = p;
        row.setAttribute('aria-pressed', p === provider ? 'true' : 'false');
        const words = document.createElement('span');
        words.className = 'prov-words';
        const name = document.createElement('strong');
        name.textContent = shortName(p);
        const n = models().models.filter((m) => !m.soon && m.engines && m.engines[p]).length;
        const count = document.createElement('small');
        count.textContent = n === 1 ? t('provCount1') : t('provCount').replace('{n}', n);
        words.append(name, count);
        const value = document.createElement('span');
        value.className = 'prov-balance';
        const b = balances[p];
        if (!isReady(p)) {
          value.textContent = p === 'local' ? t('provSetUp') : t('keyMissing');
          value.classList.add('add');
        } else value.textContent = b && (b.free || Number.isFinite(b.amount)) ? formatBalance(b) : t('keySavedShort');
        row.append(logo(p, shortName(p).slice(0, 2), 'big'), words, value);
        row.addEventListener('click', () => {
          // A key typed for one provider must never be saved for another.
          if (currentSettings() !== p) $('apiKey').value = '';
          pendingProvider = p;
          $('settingsResult').textContent = '';
          $('provDlg').classList.add('detail');
          renderSettings();
          $('provDetail').scrollTop = 0;
        });
        list.append(row);
      }
    }
    if (!ids.length) {
      const none = document.createElement('p');
      none.className = 'menu-note';
      none.textContent = t('provNone');
      list.append(none);
    }
    // Online: where the keys are kept is one choice for all of them, so it sits here and not in a provider's page.
    if ((state.cfg.settings || {}).byok) list.append(rememberBlock());
    list.scrollTop = at;
  }

  let rememberWrap = null;
  let rememberHint = null;
  function rememberBlock() {
    if (!rememberWrap) {
      const row = $('rememberRow');
      const box = $('rememberKey');
      // Ticked, unless a key was kept for this visit only.
      try {
        box.checked = !BYOK.some((p) => keys[p] && !localStorage.getItem(`kara-user-key-${p}`) && sessionStorage.getItem(`kara-user-key-${p}`));
      } catch (err) {
        /* storage blocked: leave it ticked */
      }
      // Changing it applies to every key already entered.
      box.addEventListener('change', () => {
        for (const p of BYOK) if (keys[p]) storeKey(p, keys[p], box.checked);
      });
      const hint = document.createElement('p');
      hint.className = 'menu-note';
      rememberHint = hint;
      rememberWrap = document.createElement('div');
      rememberWrap.className = 'remember-block';
      row.hidden = false;
      rememberWrap.append(row, hint);
    }
    rememberHint.textContent = t('rememberHint');
    rememberWrap.hidden = false;
    return rememberWrap;
  }

  // What is left in all, in dollars: dollar balances as they are, credits at their known rate (CREDIT_USD, or the
  // provider's own dollar figure). A provider whose balance cannot be read is named, not guessed.
  // Providers left out of the total by a click on their name, kept on this device.
  const totalSkipped = () => {
    try {
      const list = JSON.parse(read('kara-total-skip') || '[]');
      return Array.isArray(list) ? list : [];
    } catch (err) {
      return [];
    }
  };

  function totalBalance() {
    let usd = 0;
    const converted = []; // providers whose credits were turned into dollars
    const skipped = totalSkipped();
    const counted = [];
    const left = [];
    const missing = [];
    for (const p of SHOWN.filter((x) => x !== 'local' && providersHere().includes(x) && isReady(x))) {
      const b = balances[p];
      if (!b || !Number.isFinite(b.amount)) {
        if (b) missing.push(shortName(p));
        continue;
      }
      if (b.unit === 'credits') {
        if (!CREDIT_USD[p]) {
          missing.push(shortName(p));
          continue;
        }
        if (skipped.includes(p)) left.push(p);
        else {
          usd += b.amount * CREDIT_USD[p];
          converted.push(shortName(p));
        }
      } else if (!b.unit || b.unit === 'USD') {
        if (skipped.includes(p)) left.push(p);
        else usd += b.amount;
      } else {
        missing.push(shortName(p));
        continue;
      }
      if (!skipped.includes(p)) counted.push(p);
    }
    return { usd, estimated: converted.length > 0, converted, counted, left, missing };
  }

  function totalCard() {
    const { usd, estimated, converted, counted, left, missing } = totalBalance();
    if (counted.length + left.length < 2) return null;
    const card = document.createElement('div');
    card.className = 'prov-total';
    const label = document.createElement('span');
    label.textContent = t('totalLabel');
    const value = document.createElement('strong');
    // ≈ when credits were turned into dollars at an estimated rate, = when every figure is the provider's own.
    value.textContent = `${estimated ? '≈' : '='} ${new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US', { style: 'currency', currency: 'USD' }).format(usd)}`;
    card.append(label, value);
    // One button per provider: pressed = counted. A click takes it out of the total, or puts it back.
    const chips = document.createElement('span');
    chips.className = 'prov-total-chips';
    chips.setAttribute('role', 'group');
    chips.setAttribute('aria-label', t('totalPick'));
    for (const p of SHOWN.filter((x) => counted.includes(x) || left.includes(x))) {
      const b = document.createElement('button');
      b.type = 'button';
      // The provider's logo, its name on hover (and for screen readers).
      b.append(logo(p, shortName(p).slice(0, 2), 'big'));
      b.title = shortName(p);
      b.setAttribute('aria-label', shortName(p));
      b.setAttribute('aria-pressed', counted.includes(p) ? 'true' : 'false');
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        const skip = totalSkipped().filter((x) => x !== p);
        if (counted.includes(p)) skip.push(p);
        store('kara-total-skip', JSON.stringify(skip));
        renderProviderRows(currentSettings());
      });
      chips.append(b);
    }
    card.append(chips);
    // On the label and the amount only: on the whole card, this long text popped up between two logos.
    label.title = value.title = [t('totalPick'), t('totalCounted').replace('{list}', counted.map(shortName).join(', ')), estimated ? t('totalEstimated').replace('{list}', converted.join(', ')) : t('totalExact'), missing.length ? t('totalMissing').replace('{list}', missing.join(', ')) : ''].filter(Boolean).join('\n');
    if (missing.length) {
      const note = document.createElement('small');
      note.textContent = t('totalMissing').replace('{list}', missing.join(', '));
      card.append(note);
    }
    return card;
  }

  // The page of one provider: its name, what is left, and what can be done with it.
  function renderProviderHead(provider) {
    const head = $('provHead');
    head.textContent = '';
    const actions = $('provActions');
    actions.textContent = '';
    if (!STR[lang].providers[provider]) return;
    const words = document.createElement('span');
    words.className = 'prov-words';
    const name = document.createElement('strong');
    name.textContent = STR[lang].providers[provider][0];
    words.append(name);
    if (isReady(provider)) {
      const left = document.createElement('small');
      const b = balances[provider];
      left.textContent = provider === 'local' ? t('free') : b ? `${t('balance')}${lang === 'fr' ? ' : ' : ': '}${formatBalance(b, true)}` : '';
      left.classList.toggle('on', !!(b && (b.free || Number.isFinite(b.amount))));
      // No figure from the provider: said in blue, as information rather than a fault.
      left.classList.toggle('info', !!(b && b.error));
      words.append(left);
    }
    head.append(logo(provider, shortName(provider).slice(0, 2), 'big'), words);
    $('providerDesc').textContent = STR[lang].providers[provider][1];
    const button = (text, act) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ghost small';
      b.textContent = text;
      b.addEventListener('click', act);
      actions.append(b);
      return b;
    };
    // Its models can be looked at before any key is saved.
    button(t('provModels'), () => openModels(provider));
    if (!isReady(provider)) return;
    // The connected ImagineArt account gives its balance by itself: no manual tracking.
    const byAccount = !!(balances[provider] && balances[provider].account);
    if (!byAccount && BALANCE_PAGES[provider] && !(balances[provider] && Number.isFinite(balances[provider].amount) && !balances[provider].manual)
        || (!byAccount && MANUAL_BALANCE.includes(provider) && BALANCE_PAGES[provider])) {
      const a = document.createElement('a');
      a.className = 'ghost small key-btn balance-link';
      a.href = BALANCE_PAGES[provider];
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = `${t('viewBalance').replace('{p}', shortName(provider))} ↗`;
      actions.append(a);
    }
    if (MANUAL_BALANCE.includes(provider) && !byAccount) {
      // A small card under the buttons: why, then the amount, then what the buttons do.
      const card = document.createElement('div');
      card.className = 'manual-card';
      const title = document.createElement('strong');
      title.textContent = t('manualTitle');
      const note = document.createElement('p');
      note.textContent = t('manualNote').replace('{p}', shortName(provider));
      const row = document.createElement('div');
      row.className = 'manual-wrap';
      const box = document.createElement('span');
      box.className = 'manual-field';
      const sign = document.createElement('span');
      sign.textContent = '$';
      sign.setAttribute('aria-hidden', 'true');
      const field = document.createElement('input');
      field.type = 'number';
      field.min = '0';
      field.step = '0.01';
      field.className = 'manual-balance';
      field.placeholder = t('manualPh');
      field.setAttribute('aria-label', t('manualPh'));
      box.append(sign, field);
      const save = document.createElement('button');
      save.type = 'button';
      save.className = 'ghost small';
      save.textContent = t('manualSave');
      save.addEventListener('click', () => {
        const n = Number(String(field.value).replace(',', '.'));
        if (field.value === '' || !Number.isFinite(n) || n < 0) return;
        setManualBalance(provider, n);
        field.value = '';
        loadBalances();
      });
      row.append(box, save);
      if (manualBalance(provider)) {
        const reset = document.createElement('button');
        reset.type = 'button';
        reset.className = 'ghost small manual-reset';
        reset.textContent = t('manualReset');
        reset.addEventListener('click', () => {
          store(manualKey(provider), '');
          balances[provider] = { error: 'unsupported' };
          loadBalances();
        });
        row.append(reset);
      }
      card.append(title, note, row);
      actions.append(card);
    }
  }

  function renderSettings() {
    const info = state.cfg.settings || { editable: false, byok: false, provider: state.cfg.mode };
    const provider = pendingProvider || userProvider || info.provider;
    renderProviderRows(provider);
    renderProviderHead(provider);
    $('comfyUrlRow').hidden = !(info.editable && provider === 'local');
    $('localBox').hidden = !(info.editable && provider === 'local');
    if (!$('localBox').hidden) renderLocal();
    if (!$('comfyUrl').value) $('comfyUrl').value = info.comfyUrl || '';
    $('keyRow').hidden = provider === 'local' || !(info.editable || info.byok);
    $('keyLabel').textContent = info.byok ? t('keyOwn').replace('{p}', STR[lang].providers[provider][0]) : t('keyLabel');
    const accountOnHere = provider === 'imagineart' && !!(info.accounts && info.accounts.imagineart);
    // With the account connected, "a key is saved" only counts a real API key.
    const saved = info.byok ? !!keys[provider] : accountOnHere ? !!(info.ownKey && info.ownKey.imagineart) : info.hasKey && info.hasKey[provider];
    if (accountOnHere) $('keyLabel').textContent = t('accountKeyLabel');
    $('apiKey').placeholder = saved ? t('keySaved') : t('keyNone');
    // Where a newcomer creates a key, for each provider (pages named in the providers' own docs).
    const KEY_PAGES = {
      magnific: 'https://www.magnific.com/user/organization/api-keys',
      kie: 'https://kie.ai/api-key',
      cloud: 'https://platform.comfy.org',
      router: 'https://platform.comfy.org/profile/api-keys',
      fal: 'https://fal.ai/dashboard/keys',
      wavespeed: 'https://wavespeed.ai/accesskey',
      replicate: 'https://replicate.com/account/api-tokens',
      bfl: 'https://dashboard.bfl.ai',
      imagineart: 'https://platform.imagine.art/keys',
      toapis: 'https://toapis.com/dashboard/tokens',
      // Greg's referral link: leads to platform.acedata.cloud.
      acedata: 'https://share.acedata.cloud/1uNnVPU0Yq',
      openrouter: 'https://openrouter.ai/settings/keys',
      higgsfield: 'https://open.higgsfield.ai/api-keys',
    };
    $('keyLink').hidden = $('keyRow').hidden || !KEY_PAGES[provider];
    $('keyLink').href = KEY_PAGES[provider] || '#';
    // A referral link says so.
    $('keyLink').textContent = `${t('getKey')}${provider === 'acedata' ? ` (${t('referral')})` : ''} ↗`;
    // Greg's referral links to open an account (the key page above stays direct).
    const comfy = 'https://www.comfy.org/?via=dashdash';
    const JOIN_PAGES = { imagineart: 'https://www.imagine.art/home?referralCode=ref_9cybmtjl&showAuth=true', magnific: 'https://referral.magnific.com/mzLVKcD', cloud: comfy, router: comfy, toapis: 'https://toapis.com/login?aff=OtkJ', kie: 'https://kie.ai/?ref=8e17eca13aea7bb298d93472c28f288f', acedata: 'https://share.acedata.cloud/1uNnVPU0Yq', wavespeed: 'https://wavespeed.ai/?ref=dashdash' };
    // The others have no referral link: a plain account page, so nobody is left without a way in.
    const PLAIN_JOIN = { fal: 'https://fal.ai/login', replicate: 'https://replicate.com/signin', bfl: 'https://dashboard.bfl.ai', openrouter: 'https://openrouter.ai', higgsfield: 'https://open.higgsfield.ai' };
    const joinHref = JOIN_PAGES[provider] || PLAIN_JOIN[provider];
    let join = $('joinLink');
    if (!join) {
      join = document.createElement('a');
      join.id = 'joinLink';
      join.className = 'ghost small key-btn';
      join.target = '_blank';
      join.rel = 'noopener';
      $('keyLink').before(join);
    }
    join.hidden = $('keyRow').hidden || !joinHref;
    join.href = joinHref || '#';
    join.textContent = `${t('join')}${JOIN_PAGES[provider] ? ` (${t('referral')})` : ''} ↗`;
    // Clicks on referral links are counted (online only), to see which ones are used.
    const counted = () => trackUsage('clic-affilie', { provider });
    join.onclick = counted;
    $('keyLink').onclick = provider === 'acedata' ? counted : null;
    // Higgsfield: the API is a separate account from the regular one. The first button above leads to the API console;
    // Greg's referral link (regular account) is only a bonus, clearly labelled.
    let bonus = $('bonusLink');
    if (!bonus) {
      bonus = document.createElement('a');
      bonus.id = 'bonusLink';
      bonus.className = 'ghost small key-btn';
      bonus.target = '_blank';
      bonus.rel = 'noopener';
      $('keyLink').parentNode.append(bonus); // last button
    }
    bonus.hidden = $('keyRow').hidden || provider !== 'higgsfield';
    bonus.href = 'https://higgsfield.ai?fpr=dashdash';
    bonus.textContent = `${t('joinHiggsfield')} (${t('referral')}) ↗`;
    bonus.onclick = counted;
    let top = $('topUpLink');
    if (!top) {
      top = document.createElement('a');
      top.id = 'topUpLink';
      top.className = 'ghost small key-btn';
      top.target = '_blank';
      top.rel = 'noopener';
      $('keyLink').after(top);
    }
    top.hidden = !TOPUP_PAGES[provider] || !saved;
    top.href = TOPUP_PAGES[provider] || '#';
    top.textContent = `${t('topUp')} ↗`;
    // ImagineArt: sign in with the account (plan credits, more models) instead of a key. Only on your own computer.
    let acct = $('accountBtn');
    if (!acct) {
      acct = document.createElement('button');
      acct.id = 'accountBtn';
      acct.type = 'button';
      acct.className = 'ghost small key-btn';
      $('keyLink').parentNode.prepend(acct);
    }
    const accountOn = !!(info.accounts && info.accounts.imagineart);
    acct.hidden = $('keyRow').hidden || provider !== 'imagineart' || !info.editable;
    acct.textContent = accountOn ? t('accountOn') : t('accountConnect');
    acct.title = accountOn ? t('accountOnTip') : '';
    acct.onclick = accountOn ? disconnectAccount : connectAccount;
    // Already signed in: no "create an account" button next to it.
    if (accountOn && provider === 'imagineart') join.hidden = true;
    $('keyButtons').hidden = $('keyLink').hidden && join.hidden && top.hidden && bonus.hidden && acct.hidden;
    $('forgetKey').hidden = $('keyRow').hidden || !saved;
    $('settingsNote').textContent = info.byok ? t('byokNote') : provider !== 'local' && info.editable ? t('localNote') : '';
    $('saveSettings').hidden = !(info.editable || info.byok);
    // A short safety tip wherever a key is typed: spending limits, shared computers.
    $('keySafety').hidden = $('keyRow').hidden;
    $('keySafety').textContent = info.byok ? t('keySafetyWeb') : t('keySafetyLocal');
    syncProvMenu();
  }

  // Sign in to ImagineArt in a new tab, then wait until Kara is connected (the page asks the server every 2 seconds).
  async function refreshSettings() {
    state.cfg.settings = await api('/api/settings');
    renderSettings();
    afterKeysChanged();
  }
  function connectAccount() {
    window.open('/api/oauth/imagineart/start', '_blank');
    $('settingsResult').textContent = t('accountWait');
    let tries = 0;
    const timer = setInterval(async () => {
      tries += 1;
      try {
        const s = await api('/api/settings');
        if (s.accounts && s.accounts.imagineart) {
          clearInterval(timer);
          state.cfg.settings = s;
          renderSettings();
          afterKeysChanged();
          $('settingsResult').textContent = t('savedOk');
        }
      } catch (err) { /* try again */ }
      if (tries > 90) clearInterval(timer);
    }, 2000);
  }
  async function disconnectAccount() {
    await postJson('/api/oauth/imagineart/disconnect', {}).catch(() => null);
    await refreshSettings();
  }

  async function saveSettings() {
    const info = state.cfg.settings || {};
    const key = $('apiKey').value.trim();
    $('settingsResult').textContent = '';
    const provider = pendingProvider || userProvider || info.provider;
    if (info.byok) {
      if (key) storeKey(provider, key, $('rememberKey').checked);
    } else {
      try {
        const local = provider === 'local' ? { comfyDir: $('comfyDir').value.trim(), hfToken: $('hfToken').value.trim() } : {};
        state.cfg.settings = await postJson('/api/settings', { provider, comfyUrl: $('comfyUrl').value.trim(), key, ...local });
      } catch (err) {
        $('settingsResult').textContent = err.message;
        return;
      }
    }
    $('apiKey').value = '';
    $('hfToken').value = '';
    renderSettings();
    $('settingsResult').textContent = t('savedOk');
    afterKeysChanged();
  }

  async function forgetKey() {
    const info = state.cfg.settings || {};
    const provider = pendingProvider || userProvider || info.provider;
    $('settingsResult').textContent = '';
    if (info.byok) storeKey(provider, '', false);
    else {
      // On your own machine, the key line of .env is emptied.
      try {
        state.cfg.settings = await postJson('/api/settings', { provider, forget: true });
      } catch (err) {
        $('settingsResult').textContent = err.message;
        return;
      }
    }
    renderSettings();
    $('settingsResult').textContent = t('forgotOk');
    afterKeysChanged();
  }

  /* ---------- Key file: export and import the keys, locked with a password ---------- */

  // Same format as lib/keyfile.js on the installed app: AES-256-GCM, key from the password by PBKDF2-SHA256.
  // Online, the page locks and opens the file itself (Web Crypto): the keys never leave this browser.
  // On your own machine, the server does it, because only it holds the keys (.env).
  const KEYFILE_MIN = 12;
  const KEYFILE_ITERATIONS = 600000;
  const toB64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)));
  const fromB64 = (text) => Uint8Array.from(atob(String(text || '')), (c) => c.charCodeAt(0));

  async function keyFileAes(password, salt, iterations) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(password).normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }

  async function lockKeys(list, password) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const aes = await keyFileAes(password, salt, KEYFILE_ITERATIONS);
    const text = new TextEncoder().encode(JSON.stringify({ keys: list, made: new Date().toISOString() }));
    const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aes, text);
    return { kara: 'keys', v: 1, kdf: { name: 'PBKDF2', hash: 'SHA-256', iterations: KEYFILE_ITERATIONS, salt: toB64(salt) }, cipher: { name: 'AES-GCM', iv: toB64(iv) }, data: toB64(data) };
  }

  async function unlockKeys(file, password) {
    const bad = () => Object.assign(new Error(t('keyBadFile')), { code: 'notfile' });
    if (!file || file.kara !== 'keys' || file.v !== 1 || !file.kdf || !file.cipher || typeof file.data !== 'string') throw bad();
    const iterations = Number(file.kdf.iterations);
    if (file.kdf.name !== 'PBKDF2' || file.kdf.hash !== 'SHA-256' || file.cipher.name !== 'AES-GCM' || !(iterations >= 100000 && iterations <= 5000000)) throw bad();
    let salt, iv, data;
    try {
      [salt, iv, data] = [fromB64(file.kdf.salt), fromB64(file.cipher.iv), fromB64(file.data)];
    } catch (err) {
      throw bad();
    }
    if (salt.length < 16 || iv.length !== 12 || data.length < 17) throw bad();
    let text;
    try {
      const aes = await keyFileAes(password, salt, iterations);
      text = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, aes, data));
    } catch (err) {
      throw Object.assign(new Error(t('keyBadPass')), { code: 'password' });
    }
    const out = {};
    let content;
    try {
      content = JSON.parse(text);
    } catch (err) {
      throw bad();
    }
    for (const [p, raw] of Object.entries((content && content.keys) || {})) {
      const key = typeof raw === 'string' ? raw.trim() : '';
      if (BYOK.includes(p) && key && key.length <= 300 && !/\s/.test(key)) out[p] = key;
    }
    return out;
  }

  // Providers whose key can go in a file, and whether one is saved here now.
  function keyFileProviders() {
    const info = state.cfg.settings || {};
    if (info.byok) return BYOK.map((p) => [p, !!keys[p]]);
    const has = info.hasKey || {};
    return Object.keys(has).filter((p) => p !== 'cloud' && p !== 'local').map((p) => [p, !!has[p]]);
  }

  const providerName = (p) => (STR[lang].providers[p] || STR.en.providers[p] || [p])[0];

  function openKeyFile() {
    const info = state.cfg.settings || {};
    const online = !!info.byok;
    const body = $('keyFileBody');
    body.textContent = '';
    const el = (tag, cls, text) => {
      const n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text) n.textContent = text;
      return n;
    };
    const field = (label, type) => {
      const row = el('label', 'field-row');
      const input = document.createElement('input');
      input.type = type;
      input.autocomplete = type === 'password' ? 'new-password' : 'off';
      input.spellcheck = false;
      row.append(el('span', '', label), input);
      return [row, input];
    };
    const result = () => {
      const p = el('p', 'menu-note keyfile-result');
      p.setAttribute('role', 'status');
      return p;
    };

    body.append(el('h2', 'keyfile-title', t('keyFileTitle')), el('p', 'about-text', t('keyFileIntro')));

    // Export: tick the keys, a password twice, download.
    const ex = el('section', 'keyfile-part');
    ex.append(el('h3', '', t('keyExportHead')));
    const saved = keyFileProviders().filter(([, has]) => has);
    const ticks = [];
    if (!saved.length) ex.append(el('p', 'menu-note', t('keyExportNone')));
    else {
      ex.append(el('p', 'menu-note', t('keyExportPick')));
      const box = el('div', 'keyfile-ticks');
      for (const [p] of saved) {
        const row = el('label', 'check');
        const tick = document.createElement('input');
        tick.type = 'checkbox';
        tick.checked = true;
        tick.value = p;
        ticks.push(tick);
        row.append(tick, el('span', '', providerName(p)));
        box.append(row);
      }
      const [r1, pass1] = field(t('keyPassword'), 'password');
      const [r2, pass2] = field(t('keyPassword2'), 'password');
      const go = el('button', 'primary small', t('keyExportGo'));
      go.type = 'button';
      const said = result();
      go.addEventListener('click', async () => {
        const chosen = ticks.filter((x) => x.checked).map((x) => x.value);
        if (!chosen.length) return;
        if (pass1.value.length < KEYFILE_MIN) return (said.textContent = t('keyPassShort'));
        if (pass1.value !== pass2.value) return (said.textContent = t('keyPassDiffer'));
        said.textContent = t('keyWorking');
        go.disabled = true;
        try {
          let file;
          if (online) file = await lockKeys(Object.fromEntries(chosen.map((p) => [p, keys[p]])), pass1.value);
          else file = (await postJson('/api/keys/export', { providers: chosen, password: pass1.value })).file;
          const blob = new Blob([`${JSON.stringify(file, null, 2)}\n`], { type: 'application/json' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `${lang === 'fr' ? 'kara-cles' : 'kara-keys'}-${new Date().toISOString().slice(0, 10)}.json`;
          document.body.append(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(a.href), 5000);
          pass1.value = '';
          pass2.value = '';
          said.textContent = t('keyExportOk').replace('{n}', chosen.length);
        } catch (err) {
          said.textContent = err.code === 'short' ? t('keyPassShort') : err.message;
        } finally {
          go.disabled = false;
        }
      });
      ex.append(box, r1, r2, go, said);
    }

    // Import: the file, its password, and online whether to remember the keys on this device.
    const im = el('section', 'keyfile-part');
    im.append(el('h3', '', t('keyImportHead')));
    // The browser's own file button speaks the system's language and ignores the page's style: a button of ours opens it.
    const fr = el('div', 'field-row');
    const picker = document.createElement('input');
    picker.type = 'file';
    picker.accept = '.json,application/json';
    picker.hidden = true;
    const pickRow = el('div', 'keyfile-pick');
    const pick = el('button', 'ghost small', t('keyPickFile'));
    pick.type = 'button';
    const picked = el('span', 'keyfile-picked', t('keyNoFileYet'));
    pick.addEventListener('click', () => picker.click());
    picker.addEventListener('change', () => {
      const f = picker.files && picker.files[0];
      picked.textContent = f ? f.name : t('keyNoFileYet');
      picked.classList.toggle('on', !!f);
    });
    pickRow.append(pick, picked, picker);
    fr.append(el('span', '', t('keyImportFile')), pickRow);
    const [pr, pass] = field(t('keyImportPassword'), 'password');
    pass.autocomplete = 'current-password';
    im.append(fr, pr);
    let remember = null;
    if (online) {
      const row = el('label', 'check');
      remember = document.createElement('input');
      remember.type = 'checkbox';
      remember.checked = true;
      row.append(remember, el('span', '', t('remember')));
      im.append(row);
    }
    const go = el('button', 'primary small', t('keyImportGo'));
    go.type = 'button';
    const said = result();
    go.addEventListener('click', async () => {
      const chosen = picker.files && picker.files[0];
      if (!chosen) return (said.textContent = t('keyNoFile'));
      said.textContent = t('keyWorking');
      go.disabled = true;
      try {
        let file;
        try {
          file = chosen.size > 100000 ? null : JSON.parse(await chosen.text());
        } catch (err) {
          file = null;
        }
        if (!file) throw new Error(t('keyBadFile'));
        let names;
        if (online) {
          const got = await unlockKeys(file, pass.value);
          names = Object.keys(got);
          for (const p of names) storeKey(p, got[p], remember.checked);
        } else {
          let r;
          try {
            r = await postJson('/api/keys/import', { file, password: pass.value });
          } catch (err) {
            if (err.code === 'password' || /password/i.test(err.message)) throw new Error(t('keyBadPass'));
            if (err.code === 'notfile' || /not a Kara key file/i.test(err.message)) throw new Error(t('keyBadFile'));
            throw err;
          }
          names = r.imported;
          state.cfg.settings = r.settings;
        }
        pass.value = '';
        picker.value = '';
        picked.textContent = t('keyNoFileYet');
        picked.classList.remove('on');
        said.textContent = names.length ? t('keyImportOk').replace('{list}', names.map(providerName).join(', ')) : t('keyImportEmpty');
        if (names.length) {
          renderSettings();
          afterKeysChanged();
        }
      } catch (err) {
        said.textContent = err.message;
      } finally {
        go.disabled = false;
      }
    });
    im.append(go, said);

    const close = el('button', 'ghost small about-close', t('close'));
    close.type = 'button';
    close.addEventListener('click', () => $('keyFile').close());
    body.append(ex, im, el('p', 'menu-note', t('keyShareNote')), close);
    $('keyFile').showModal();
  }

  /* ---------- ComfyUI on this computer: short how-to, model files, one-click install ---------- */

  let localTimer = null;
  const gb = (bytes) => (bytes / 1e9).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US', { maximumFractionDigits: 1 });

  async function renderLocal() {
    clearTimeout(localTimer);
    let st;
    try {
      st = await api('/api/local/models?model=z-image-turbo');
    } catch (err) {
      $('localBox').hidden = true;
      return;
    }
    const missingGb = (st.files || []).filter((f) => !f.present).reduce((n, f) => n + f.gb, 0);
    const total = missingGb || (st.files || []).reduce((n, f) => n + f.gb, 0);
    const size = total.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US', { maximumFractionDigits: 0 });
    const steps = $('localSteps');
    steps.textContent = '';
    // Each step shows a light, lit when done; once all are done the whole box turns green.
    // ComfyUI answers only while it runs: once seen (or a model seen), it is remembered as installed, so closing it does not look like a missing install.
    if (st.comfy) store('kara-comfy-seen', '1');
    const installed = !!st.comfy || read('kara-comfy-seen') === '1';
    // Two steps only: installed (remembered) and running (live). Installing a model is done later, in the Models window.
    const doneAt = [installed, !!st.comfy];
    const allDone = doneAt.every(Boolean);
    steps.classList.toggle('all-done', allDone);
    const sum = document.createElement('li');
    // The title says where things stand: not installed, installed (but closed), installed and open.
    sum.className = `sum${installed ? ' done' : ''}`;
    sum.textContent = t(allDone ? 'localSetupDone' : installed ? 'localSetupOff' : 'localSetupTodo');
    steps.appendChild(sum);
    t('localSteps').slice(0, 2).forEach((text, i) => {
      // Only what is left to do: a step already done is said by the title above.
      if (doneAt[i]) return;
      const li = document.createElement('li');
      const [before, after] = text.replace('{gb}', size || '20').split('{link}');
      li.append(before);
      if (after !== undefined) {
        const a = document.createElement('a');
        a.href = 'https://www.comfy.org/download';
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = 'comfy.org/download';
        li.append(a, after);
      }
      li.classList.toggle('done', doneAt[i]);
      steps.appendChild(li);
    });
    $('localState').textContent = !st.comfy ? t(installed ? 'localOffNow' : 'localNoComfy') : '';
    const files = $('localFiles');
    files.textContent = '';
    // The files of one model are listed in the Model window, where each model is installed: not here.
    const p = st.progress || {};
    const running = p.state === 'running';
    $('hfBox').hidden = false;
    $('hfToken').placeholder = state.cfg.settings && state.cfg.settings.hasHfToken ? t('hfSaved') : 'hf_...';
    $('comfyDirRow').hidden = !(st.comfy && !st.canInstall && !st.needsToken);
    if (!$('comfyDir').value) $('comfyDir').value = (state.cfg.settings && state.cfg.settings.comfyDir) || '';
    $('comfyDir').placeholder = 'D:\\AI\\ComfyUI';
    if (st.comfy && !st.canInstall) $('localState').textContent = t('comfyDirAsk');
    $('installModel').hidden = true;
    $('installModel').textContent = t('installModel').replace('{gb}', size);
    $('localProgress').hidden = !running && p.state !== 'error' && !(p.state === 'done' && p.model);
    const pct = p.total ? Math.round((p.done / p.total) * 100) : 0;
    $('localProgress').querySelector('i').style.width = `${p.state === 'done' ? 100 : pct}%`;
    $('localProgressText').textContent =
      p.state === 'error' ? `${t('installError')}${p.error}` : p.state === 'done' ? t('installDone') : running ? `${t('installing')} ${p.file || ''} · ${gb(p.done || 0)} / ${gb(p.total || 0)} ${lang === 'fr' ? 'Go' : 'GB'} (${pct} %)` : '';
    if (running && $('provDlg').open) localTimer = setTimeout(renderLocal, 1000);
  }

  async function installModel() {
    $('installModel').disabled = true;
    try {
      await postJson('/api/local/install', { model: 'z-image-turbo' });
    } catch (err) {
      $('localProgress').hidden = false;
      $('localProgressText').textContent = `${t('installError')}${err.message}`;
    }
    $('installModel').disabled = false;
    renderLocal();
  }

  /* ---------- Remaining balance, per provider ---------- */

  const balances = {};

  function formatBalance(b, full = false) {
    if (!b) return '';
    if (b.free) return t('free');
    if (Number.isFinite(b.amount)) {
      if (b.unit === 'credits') {
        const credits = `${b.amount.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')} ${t('credits')}`;
        // The switch: the real credits, or what they are worth in dollars when that is known (both on the provider's own page).
        const rate = CREDIT_USD[Object.keys(balances).find((p) => balances[p] === b)];
        if (!rate) return credits;
        const usd = `≈ ${new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US', { style: 'currency', currency: 'USD' }).format(b.amount * rate)}`;
        const [first, second] = moneyMode() === 'credits' ? [credits, usd] : [usd, credits];
        return full ? `${first} (${second})` : first;
      }
      const cash = (b.manual ? '≈ ' : '') + new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US', { style: 'currency', currency: b.unit || 'USD' }).format(b.amount);
      // A provider that gives both (ToAPIs, Comfy Router): the switch picks, and neither is an estimate.
      if (!Number.isFinite(b.credits)) return cash;
      const own = `${b.credits.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')} ${t('credits')}`;
      const [first, second] = moneyMode() === 'credits' ? [own, cash] : [cash, own];
      return full ? `${first} (${second})` : first;
    }
    return t({ unsupported: 'balanceNone', noright: 'balanceNoRight', nokey: 'balanceNoKey' }[b.error] || 'balanceError');
  }

  // Asks each provider for its balance with its own key (saved on the PC, or in this browser online).
  // Where credits are bought, for each provider that sells them.
  const TOPUP_PAGES = {
    magnific: 'https://www.magnific.com/user/my-subscriptions',
    kie: 'https://kie.ai/billing',
    fal: 'https://fal.ai/dashboard/usage-billing/credits',
    router: 'https://platform.comfy.org/settings/billing',
    cloud: 'https://platform.comfy.org/settings/billing',
    wavespeed: 'https://wavespeed.ai/top-up',
    replicate: 'https://replicate.com/account/billing',
    bfl: 'https://dashboard.bfl.ai',
    imagineart: 'https://platform.imagine.art/billing',
    toapis: 'https://toapis.com/dashboard/billing',
    acedata: 'https://platform.acedata.cloud',
    openrouter: 'https://openrouter.ai/settings/credits',
    higgsfield: 'https://open.higgsfield.ai',
  };

  // Where to read the balance when the provider does not give it.
  const BALANCE_PAGES = { magnific: 'https://www.magnific.com/user/my-subscriptions', router: 'https://platform.comfy.org', cloud: 'https://platform.comfy.org', replicate: 'https://replicate.com/account/billing', acedata: 'https://platform.acedata.cloud/console/applications', openrouter: 'https://openrouter.ai/settings/credits', imagineart: 'https://platform.imagine.art/billing', bfl: 'https://dashboard.bfl.ai', higgsfield: 'https://console.higgsfield.ai' };

  // Providers that give no balance to other apps: the user types it once, Kara takes off the price of each image.
  const MANUAL_BALANCE = ['imagineart', 'replicate', 'acedata', 'openrouter', 'higgsfield'];
  const manualKey = (p) => `kara-manual-${p}`;
  function manualBalance(p) {
    try {
      const v = JSON.parse(read(manualKey(p)) || 'null');
      return v && Number.isFinite(v.amount) ? v : null;
    } catch (err) {
      return null;
    }
  }
  function setManualBalance(p, amount) {
    store(manualKey(p), JSON.stringify({ amount: Math.max(0, Math.round(amount * 1000) / 1000), at: Date.now() }));
  }
  // After images: the known price of one image, times the images made.
  function takeOffManual(provider, engine, images) {
    const typed = manualBalance(provider);
    const price = engine && engine.price;
    if (!typed || !MANUAL_BALANCE.includes(provider) || !price) return;
    // Only prices in dollars are known: a fixed price, one per resolution, or per megapixel.
    const one = price.usd != null ? price.usd
      : price.usdByRes ? price.usdByRes[resolutionId(engine)]
      : price.usdPerMp != null && state.size ? (price.usdPerMp * state.size[0] * state.size[1]) / 1e6 : null;
    if (Number.isFinite(one)) setManualBalance(provider, typed.amount - one * images);
  }

  async function loadBalances() {
    const info = state.cfg.settings || {};
    const ids = providersHere();
    await Promise.all(
      ids.map(async (id) => {
        try {
          balances[id] = info.byok
            ? await api('/api/balance', { headers: { 'x-user-provider': id, 'x-user-key': keys[id] || '' } })
            : await api(`/api/balance?provider=${id}`);
        } catch (err) {
          balances[id] = { error: 'http' };
        }
        // No balance from the provider: the figure typed by the user, minus the images made since.
        const typed = manualBalance(id);
        if (typed && MANUAL_BALANCE.includes(id) && balances[id] && !Number.isFinite(balances[id].amount) && ['unsupported', 'noright', 'http'].includes(balances[id].error)) balances[id] = { amount: typed.amount, unit: 'USD', manual: true };
      })
    );
    syncBalances();
  }

  function syncBalances() {
    if ($('provDlg').open) {
      renderProviderRows(currentSettings());
      renderProviderHead(currentSettings());
    }
    syncProvMenu();
  }

  // Top right: the provider that runs the current model, with its balance. A click opens the providers window.
  function syncProvMenu() {
    const b = balances[userProvider];
    const money = b && (b.free || Number.isFinite(b.amount)) ? formatBalance(b) : '';
    $('statusText').textContent = userProvider ? [shortName(userProvider), money].filter(Boolean).join(' · ') : '';
    // The provider's own logo in the pill (rebuilt only when the provider changes, so it does not flash); the dot is its status badge.
    const mark = $('statusLogo');
    if (mark.dataset.p !== (userProvider || '')) {
      mark.dataset.p = userProvider || '';
      mark.textContent = '';
      if (userProvider) mark.appendChild(logo(userProvider, shortName(userProvider).slice(0, 2), 'small'));
    }
    // The light only matters for ComfyUI on this machine (green when it answers, red when it does not).
    $('dot').hidden = userProvider !== 'local';
    $('statusLabel').textContent = t('budgetLabel');
    // The tooltip in plain words: what the pill is, whether the provider answers, what is left (no technical details).
    const who = userProvider ? shortName(userProvider) : '';
    const specific = [who ? t(state.comfyOk ? 'provReady' : 'provDown').replace('{p}', who) : '', money ? (b && b.free ? t('provFree') : t('provBalance').replace('{m}', money)) : ''].filter(Boolean).join(' ');
    $('status').setAttribute('aria-label', t('budgetLabel'));
    $('status').title = [t('budgetTip'), specific].filter(Boolean).join('\n');
  }

  /* ---------- Bottom bar: menus open on hover (mouse), one at a time ---------- */

  function setupDock() {
    // Only the bar's own menus: a folded group inside the models panel is not one of them.
    const pops = () => [...$('dock').querySelectorAll('details.pop')];
    for (const d of pops()) d.name = 'dock-pop';
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let closer = null;
    const openOnly = (d) => {
      clearTimeout(closer);
      for (const other of pops()) if (other !== d && !other.contains(d) && !d.contains(other)) other.open = false;
      d.open = true;
    };
    // Inside the Settings panel the small menus open in place (a click), the panel itself follows the pointer.
    const outer = (el) => {
      const d = el.closest('details.pop');
      return d && d.parentElement.closest('.more-pop') ? $('morePop') : d;
    };
    // A colour picker is a window of the system: while it is open the pointer is over it, not over the menu. The menu
    // that opened it is held (kept open, no other menu opens on hover) until a click elsewhere or the picker's end.
    const held = () => {
      for (const d of $('dock').querySelectorAll('details.pop[data-hold]')) {
        if (d.open) return d;
        delete d.dataset.hold;
      }
      return null;
    };
    const release = () => {
      for (const d of $('dock').querySelectorAll('details.pop[data-hold]')) delete d.dataset.hold;
    };
    $('dock').addEventListener('click', (e) => {
      if (!e.target.closest('.well, input[type=color]')) return;
      const d = outer(e.target);
      if (d) d.dataset.hold = '1';
    }, true);
    $('dock').addEventListener('change', (e) => {
      if (e.target.matches('input[type=color]')) release();
    });
    window.addEventListener('focus', release);
    $('dock').addEventListener('mouseover', (e) => {
      if (held()) return;
      const d = outer(e.target);
      if (d && $('dock').contains(d)) openOnly(d);
    });
    $('dock').addEventListener('mouseout', (e) => {
      const d = outer(e.target);
      if (!d || (e.relatedTarget && d.contains(e.relatedTarget))) return;
      clearTimeout(closer);
      closer = setTimeout(() => {
        if (d.dataset.hold) return;
        if (!d.matches(':hover') && !d.contains(document.activeElement)) d.open = false;
      }, 260);
    });
    // With hover, a click on the title keeps the menu open instead of closing it.
    $('dock').addEventListener('click', (e) => {
      const sum = e.target.closest('details.pop > summary');
      if (sum && sum.parentElement.parentElement.closest('.more-pop')) return;
      if (sum && $('dock').contains(sum)) {
        e.preventDefault();
        openOnly(sum.parentElement);
      }
    });
  }

  // The bar stays on one line: when the settings chips do not fit beside the model, they fold into a "Settings" menu.
  function setupDockFit() {
    const more = $('morePop');
    const body = $('moreBody');
    const block = $('dockMore');
    const home = more.parentElement;
    const wide = window.matchMedia('(min-width: 901px)');
    let busy = false;
    const setCompact = (on) => {
      if (on === !more.hidden) return;
      more.hidden = !on;
      $('dock').classList.toggle('compact', on);
      // Back in the bar it goes right after the Settings chip, so Advanced always stays last.
      if (on) body.append(block);
      else more.after(block);
      for (const d of block.querySelectorAll('details.pop')) d.name = on ? 'dock-more' : 'dock-pop';
    };
    const setIcons = (on) => {
      $('dock').classList.toggle('icons', on);
      for (const sum of block.querySelectorAll(':scope details.pop > summary.chipbtn')) {
        const text = [...sum.querySelectorAll('.g-name, .g-value')].map((e) => e.textContent.trim()).filter(Boolean).join(': ');
        if (on && text) sum.title = text;
        else {
          sum.removeAttribute('title');
          delete sum.dataset.tip;
        }
      }
    };
    let mo;
    const fit = () => {
      // Only a field being typed in is left alone (moving it would drop the cursor); a button just clicked can move.
      if (busy || more.open || document.activeElement?.matches?.('#dockMore input, #dockMore textarea, #dockMore select')) return;
      busy = true;
      setCompact(false);
      // First the chips shrink to their icon (name and value in a tooltip); only when even that is too wide do they fold.
      const over = () => home.scrollWidth > home.clientWidth + 1;
      setIcons(false);
      if (wide.matches && over()) {
        setIcons(true);
        if (over()) {
          setIcons(false);
          setCompact(true);
        }
      }
      if (mo) mo.takeRecords();
      busy = false;
    };
    let queued = 0;
    const later = () => { cancelAnimationFrame(queued); queued = requestAnimationFrame(fit); };
    new ResizeObserver(later).observe($('dock'));
    mo = new MutationObserver(later);
    mo.observe(home, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'class'] });
    more.addEventListener('toggle', () => { if (!more.open) later(); });
    wide.addEventListener('change', later);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
    later();
  }

  /* ---------- Status, language, texts ---------- */

  async function refreshStatus() {
    try {
      const s = await api('/api/status');
      state.comfyOk = s.ok;
      state.comfyUrl = s.url;
      $('dot').className = `dot ${s.ok ? 'on' : 'off'}`;
      // ComfyUI on this machine answered: remembered as installed (see the "Your machine" page).
      if (s.ok && s.mode === 'local') store('kara-comfy-seen', '1');
      // Comfy Cloud and Magnific have translated messages; the other providers' come from the server as they are.
      const help = s.mode === 'cloud' || s.mode === 'magnific' ? t(`${s.mode}Help_${s.code || 'http'}`) : s.mode === 'local' ? `${t('comfyHelp')} ${s.url}` : s.error;
      if (Number.isFinite(s.credits)) state.credits = s.credits;
      syncProvMenu();
      // A missing key is no error to greet someone with: it is explained where it matters (the models, the providers window, the first image).
      if (!s.ok && !state.busy && s.code !== 'nokey') showError(help);
      if (s.ok) {
        const shown = $('error').textContent;
        if (shown.startsWith(t('comfyHelp')) || shown.startsWith(t('cloudHelp_nokey').slice(0, 20)) || shown.startsWith(t('magnificHelp_nokey').slice(0, 20))) showError('');
      }
    } catch (err) {
      $('dot').className = 'dot off';
      state.comfyOk = false;
      syncProvMenu();
    }
  }

  function applyTexts() {
    document.documentElement.lang = lang;
    $('lede').textContent = t('lede');
    labelWith($('presetsLabel'), 'spark', t('startFrom'));
    $('extraLabel').textContent = t('extraLabel');
    $('extra').placeholder = t('extraPlaceholder');
    syncExtraChip();
    $('seedLabel').textContent = t('seedLabel');
    $('seedName').textContent = t('seedName');
    $('seedDown').title = t('seedDown');
    $('seedUp').title = t('seedUp');
    $('seedDice').title = t('seedDice');
    $('seedMode').title = t('seedModeTitle');
    $('seedMode').textContent = '';
    for (const [id, text] of Object.entries(STR[lang].seedModes)) $('seedMode').add(new Option(text, id));
    $('seedMode').value = state.seedMode;
    syncSeedChip();
    $('modelLabel').textContent = t('model');
    $('ratioLabel').textContent = t('ratio');
    $('resLabel').textContent = t('resolution');
    $('advancedBtn').textContent = '';
    const advLabel = document.createElement('span');
    advLabel.className = 'lbl';
    advLabel.textContent = t('advanced');
    $('advancedBtn').append(icon('sliders'), advLabel);
    $('advancedBtn').title = t('advanced');
    $('moreLabel').textContent = '';
    $('moreLabel').append(icon('sliders'), t('moreSettings'));
    $('charName').placeholder = t('namePlaceholder');
    sizeName();
    $('charName').title = t('nameTitle');
    $('cancel').textContent = t('cancel');
    labelWith($('promptSummary'), 'text', t('promptBtn'));
    $('promptTitle').textContent = t('prompt');
    $('galleryBtn').textContent = '';
    $('galleryBtn').append(icon('grid'), Object.assign(document.createElement('span'), { className: 'lbl', textContent: t('gallery') }));
    $('galleryBtn').setAttribute('aria-label', t('gallery'));
    $('randomBtn').textContent = '';
    const randomText = document.createElement('span');
    randomText.className = 'btn-text';
    randomText.textContent = t('random');
    $('randomBtn').append(icon('dice'), randomText);
    $('randomBtn').title = t('randomTitle');
    $('galleryTitle').textContent = `// ${t('gallery')}`;
    $('galleryFilter').querySelector('[data-filter="all"]').textContent = t('galleryAll');
    $('galleryFilter').querySelector('[data-filter="fav"]').textContent = t('galleryFav');
    $('galleryHint').textContent = galleryGrouped ? t('groupHint') : t('galleryHint');
    $('galleryGroup').textContent = t('groupBatches');
    $('result').title = t('zoomHint');
    $('viewerHint').textContent = t('viewerHint');
    $('viewerFit').textContent = t('fit');
    $('viewerClose').textContent = t('close');
    $('comfyDirLabel').textContent = t('comfyDirLabel');
    $('hfLabel').textContent = t('hfLabel');
    // One step per line.
    $('hfHelp').replaceChildren(...t('hfHelp').map((text) => {
      const li = document.createElement('li');
      li.textContent = text;
      return li;
    }));
    $('hfLink').textContent = `${t('hfLink')} ↗`;
    labelWith($('aboutBtn'), 'info', t('about'));
    $('mcpBtn').textContent = '';
    $('mcpBtn').append(icon('plug'), Object.assign(document.createElement('span'), { className: 'lbl', textContent: t('mcpBtn') }));
    $('mcpBtn').title = t('mcpTip');
    $('statusWallet').textContent = '';
    $('statusWallet').appendChild(icon('wallet'));
    $('batch').title = t('batch');
    $('batch').setAttribute('aria-label', t('batch'));
    $('galleryEmpty').textContent = t('galleryEmpty');
    $('galleryClose').textContent = `× ${t('close')}`;
    $('favCard').textContent = '';
    $('favCard').appendChild(icon('heart'));
    $('compareGuide').textContent = '';
    $('compareGuide').appendChild(icon('face'));
    $('compareGuide').title = t('compareGuide');
    $('compareGuide').setAttribute('aria-label', t('compareGuide'));
    $('infoCard').textContent = '';
    $('infoCard').appendChild(icon('info'));
    $('infoCard').title = t('info');
    $('infoCard').setAttribute('aria-label', t('info'));
    $('refsTitle').textContent = t('refsTitle');
    $('dropText').textContent = t('dropText');
    $('refModeRow').querySelector('[data-mode="sheet"]').textContent = t('refSheet');
    $('refModeRow').querySelector('[data-mode="inspire"]').textContent = t('refInspire');
    $('refModeRow').querySelector('[data-mode="sheet"]').title = t('refSheetNote');
    $('refModeRow').querySelector('[data-mode="inspire"]').title = t('refInspireNote');
    $('dockTitle').textContent = t('dockTitle');
    $('provDlgTitle').textContent = `// ${t('provWindow')}`;
    $('provFind').placeholder = t('provFind');
    $('provFind').setAttribute('aria-label', t('provFind'));
    $('provClose').setAttribute('aria-label', t('close'));
    $('provBack').textContent = `‹ ${t('provBack')}`;
    $('comfyUrlLabel').textContent = t('comfyUrlLabel');
    $('rememberLabel').textContent = t('remember');
    $('saveSettings').textContent = t('save');
    $('forgetKey').textContent = t('forget');
    labelWith($('copyPrompt'), 'copy', t('copy'));
    $('waiting').textContent = t('waiting');
    $('undo').title = `${t('undo')} (Ctrl+Z)`;
    $('undo').setAttribute('aria-label', t('undo'));
    $('redo').title = `${t('redo')} (Ctrl+Shift+Z)`;
    $('redo').setAttribute('aria-label', t('redo'));
    syncSideHandle();
    labelWith($('historyLabel'), 'clock', t('steps'));
    // Under the image: icons, with their name on hover and for screen readers.
    for (const [id, ico, key] of [['reuse', 'reuse', 'reuse'], ['deleteCard', 'trash', 'deleteCard'], ['download', 'download', 'download']]) {
      $(id).textContent = '';
      $(id).appendChild(icon(ico));
      $(id).title = t(key);
      $(id).setAttribute('aria-label', t(key));
    }
    labelWith($('sessionLabel'), 'folder', t('session'));
    $('exportBtn').textContent = t('exportSession');
    $('importBtn').textContent = t('importSession');
    $('clearBtn').textContent = t('clearSession');
    $('sessionNote').textContent = t('sessionNote');
    labelWith($('langBtn'), 'globe', lang === 'fr' ? 'EN' : 'FR');
    $('generate').title = `${t('generate')} (Ctrl+Enter)`;
    setBusy(state.busy);
  }

  function toggleLang() {
    lang = lang === 'fr' ? 'en' : 'fr';
    try {
      localStorage.setItem('kara-lang', lang);
    } catch (err) {
      /* storage can be blocked, the page still works */
    }
    // The menu that was open stays open, and the column keeps its place.
    const openMenu = document.querySelector('details.group[open]');
    const openId = openMenu ? openMenu.dataset.group : null;
    const column = document.querySelector('.side');
    const kept = column ? column.scrollTop : 0;
    applyTexts();
    renderControls();
    if (openId) {
      const again = document.querySelector(`details.group[data-group="${openId}"]`);
      if (again) again.open = true;
    }
    if (column) column.scrollTop = kept;
    renderPresets();
    renderModels();
    renderAdvanced();
    renderRefs();
    renderSettings();
    syncSuffix();
    syncCost();
    refreshStatus();
  }

  /* ---------- Start ---------- */

  // Thumbnails made by tools/previews.js: "menu/option" -> image, used where options.json gives none.
  async function loadPreviews() {
    let list = {};
    try {
      const res = await fetch('previews/previews.json', { cache: 'no-cache' });
      if (res.ok) list = await res.json();
    } catch (err) {
      return;
    }
    for (const [key, file] of Object.entries(list || {})) {
      if (typeof file !== 'string' || !/^previews\/[\w.-]+\.(png|webp|jpg)$/.test(file)) continue;
      const [groupId, optionId] = key.split('/');
      // "model/<id>": the base character made with that model, for the models panel.
      if (groupId === 'model') {
        const m = state.cfg.models.models.find((x) => x.id === optionId);
        if (m && !m.img) m.img = file;
        continue;
      }
      // "preset/<id>": the picture of that inspiration.
      if (groupId === 'preset') {
        const preset = state.cfg.presets.find((x) => x.id === optionId);
        if (preset && !preset.img) preset.img = file;
        continue;
      }
      const group = state.cfg.options.groups.find((g) => g.id === groupId);
      const option = group && group.options.find((o) => o.id === optionId);
      if (option && !option.img) option.img = file;
    }
  }

  /* ---------- Guide: a short tour for newcomers (first visit, then the ? button) ---------- */

  const TOUR = {
    en: {
      title: 'Guide',
      skip: 'Skip',
      prev: 'Back',
      next: 'Next',
      done: "Let's go",
      step: 'Step {n} of {total}',
      paused: 'The guide is paused. Click ? at the top right to pick it up again.',
      steps: [
        { h: 'Welcome to Kara', p: 'Kara makes a character sheet from simple menus, without writing a prompt. Four quick steps to your first image.' },
        {
          h: 'Where your images are made',
          p: 'Two ways. For free on your own machine, with ComfyUI (it needs a recent graphics card). Or online with an API key: no graphics card needed, each image is paid to the provider.',
          local: 'Free, on my machine',
          key: 'With an API key',
          ready: 'Ready: you can already generate with {p}.',
          none: 'Nothing is set up yet: choose one of the two buttons below.',
        },
        { h: 'Build the character', p: 'Each menu here shows pictures: click one to choose it. Short on ideas? Start from Inspirations or from Random, at the top.' },
        { h: 'Layout, look, background', p: 'Here you choose the model, the sheet layout (front, back and face, turnaround...), the look (photo, illustration, anime...) and the background.' },
        { h: 'Generate', p: 'Click here. Your image appears in the middle within seconds. Every image is kept in History and in the Gallery.' },
      ],
    },
    fr: {
      title: 'Guide',
      skip: 'Passer',
      prev: 'Précédent',
      next: 'Suivant',
      done: "C'est parti",
      step: 'Étape {n} sur {total}',
      paused: 'Le guide est en pause. Cliquez sur ? en haut à droite pour le reprendre.',
      steps: [
        { h: 'Bienvenue dans Kara', p: 'Kara fabrique une planche de personnage à partir de menus simples, sans écrire de prompt. Quatre étapes rapides jusqu’à votre première image.' },
        {
          h: 'Où vos images sont fabriquées',
          p: 'Deux possibilités. Gratuitement sur votre machine, avec ComfyUI (il faut une carte graphique récente). Ou en ligne avec une clé API : pas besoin de carte graphique, chaque image est payée au fournisseur.',
          local: 'Gratuit, sur ma machine',
          key: 'Avec une clé API',
          ready: 'Prêt : vous pouvez déjà générer avec {p}.',
          none: 'Rien n’est encore réglé : choisissez l’un des deux boutons ci-dessous.',
        },
        { h: 'Composez le personnage', p: 'Chaque menu ici montre des images : cliquez sur l’une d’elles pour la choisir. Pas d’idée ? Partez d’une Inspiration ou du bouton Au hasard, en haut.' },
        { h: 'Mise en page, look, fond', p: 'Ici, vous choisissez le modèle, la mise en page de la planche (face, dos et visage, turnaround...), le look (photo, illustration, anime...) et le fond.' },
        { h: 'Générez', p: 'Cliquez ici. Votre image apparaît au centre en quelques secondes. Chaque image est gardée dans l’Historique et la Galerie.' },
      ],
    },
  };
  // What each step points at (null: the middle of the screen).
  const TOUR_TARGETS = [null, '#status', '#controls', '#dock .dock-block', '#generate'];
  let tourStep = 0;

  function tourText() {
    return TOUR[lang] || TOUR.en;
  }

  // Providers that can make an image right now, by name.
  function readyProviders() {
    const out = [];
    if (state.comfyOk && hasKeyFor('local')) out.push(inSentence('local'));
    for (const p of SHOWN) if (p !== 'local' && hasKeyFor(p) && (state.cfg.settings || {}).providers && state.cfg.settings.providers.includes(p)) out.push(shortName(p));
    return out;
  }

  function buildTour() {
    if ($('tour')) return;
    const box = document.createElement('div');
    box.id = 'tour';
    box.className = 'tour';
    box.hidden = true;
    box.innerHTML = '<div class="tour-hole" id="tourHole"></div><div class="tour-card" id="tourCard" role="dialog" aria-modal="true" aria-labelledby="tourTitle"><p class="mono" id="tourStep"></p><h3 id="tourTitle"></h3><p class="tour-text" id="tourText"></p><p class="tour-status" id="tourStatus" hidden></p><div class="tour-choices" id="tourChoices" hidden><button type="button" class="ghost small" id="tourLocal"></button><button type="button" class="ghost small" id="tourKey"></button></div><div class="tour-actions"><button type="button" class="ghost small" id="tourSkip"></button><span class="tour-dots" id="tourDots"></span><button type="button" class="ghost small" id="tourPrev"></button><button type="button" class="primary small" id="tourNext"></button></div></div>';
    document.body.appendChild(box);
    $('tourSkip').addEventListener('click', () => endTour(true));
    $('tourPrev').addEventListener('click', () => showTourStep(tourStep - 1));
    $('tourNext').addEventListener('click', () => (tourStep >= TOUR_TARGETS.length - 1 ? endTour(true) : showTourStep(tourStep + 1)));
    // The two ways to make images open Keys on the right card; the guide waits behind the ? button.
    const openKeysOn = (p) => {
      endTour(false);
      store('kara-tour-step', String(Math.min(tourStep + 1, TOUR_TARGETS.length - 1)));
      openProviders(p, tourText().paused);
    };
    $('tourLocal').addEventListener('click', () => openKeysOn('local'));
    // Clicking Generate on the last step is the end of the guide.
    $('generate').addEventListener('click', () => {
      if (!$('tour').hidden) endTour(true);
    });
    $('tourKey').addEventListener('click', () => openKeysOn('router'));
    document.addEventListener('keydown', (e) => {
      if ($('tour').hidden) return;
      if (e.key === 'Escape') endTour(true);
      if (e.key === 'ArrowRight') $('tourNext').click();
      if (e.key === 'ArrowLeft' && tourStep > 0) $('tourPrev').click();
    });
    window.addEventListener('resize', () => {
      if (!$('tour').hidden) placeTour();
    });
  }

  function placeTour() {
    const sel = TOUR_TARGETS[tourStep];
    const el = sel ? document.querySelector(sel) : null;
    const hole = $('tourHole');
    const card = $('tourCard');
    const W = window.innerWidth;
    const H = window.innerHeight;
    const cw = Math.min(420, W - 32);
    card.style.width = `${cw}px`;
    if (!el) {
      hole.hidden = true;
      $('tour').classList.add('dim');
      card.style.left = `${(W - cw) / 2}px`;
      card.style.top = `${Math.max(16, (H - card.offsetHeight) / 2)}px`;
      return;
    }
    $('tour').classList.remove('dim');
    hole.hidden = false;
    const r = el.getBoundingClientRect().toJSON();
    // The menus column runs under the bottom bar: light up only what is above it.
    if (sel === '#controls') r.bottom = Math.min(r.bottom, $('dock').getBoundingClientRect().top - 10);
    r.height = r.bottom - r.top;
    const pad = 8;
    const top = Math.max(6, r.top - pad);
    const left = Math.max(6, r.left - pad);
    const bottom = Math.min(H - 6, r.bottom + pad);
    const right = Math.min(W - 6, r.right + pad);
    Object.assign(hole.style, { left: `${left}px`, top: `${top}px`, width: `${right - left}px`, height: `${bottom - top}px` });
    // The card goes where there is room: right of a tall column, else below, else above.
    const ch = card.offsetHeight;
    let x;
    let y;
    if (r.height > H * 0.5 && W - right > cw + 24) {
      x = right + 16;
      y = Math.min(Math.max(16, r.top), H - ch - 16);
    } else if (H - bottom > ch + 24) {
      y = bottom + 14;
      x = r.left + r.width / 2 - cw / 2;
    } else {
      y = top - ch - 14;
      x = r.left + r.width / 2 - cw / 2;
    }
    card.style.left = `${Math.min(Math.max(16, x), W - cw - 16)}px`;
    card.style.top = `${Math.min(Math.max(16, y), H - ch - 16)}px`;
  }

  function showTourStep(n) {
    buildTour();
    const T = tourText();
    tourStep = Math.max(0, Math.min(n, TOUR_TARGETS.length - 1));
    const s = T.steps[tourStep];
    for (const d of document.querySelectorAll('details[open]')) d.open = false;
    $('tourStep').textContent = `// ${T.step.replace('{n}', tourStep + 1).replace('{total}', TOUR_TARGETS.length)}`;
    $('tourTitle').textContent = s.h;
    $('tourText').textContent = s.p;
    const where = tourStep === 1;
    $('tourChoices').hidden = !where;
    $('tourStatus').hidden = !where;
    if (where) {
      const ready = readyProviders();
      $('tourStatus').textContent = ready.length ? s.ready.replace('{p}', ready.join(', ')) : s.none;
      $('tourStatus').classList.toggle('ok', ready.length > 0);
      $('tourLocal').textContent = s.local;
      $('tourKey').textContent = s.key;
      // Online there is no ComfyUI of your own to reach.
      $('tourLocal').hidden = !(state.cfg.settings || {}).editable;
    }
    $('tourSkip').textContent = T.skip;
    $('tourPrev').textContent = T.prev;
    $('tourPrev').hidden = tourStep === 0;
    $('tourNext').textContent = tourStep === TOUR_TARGETS.length - 1 ? T.done : T.next;
    $('tourDots').textContent = '';
    for (let i = 0; i < TOUR_TARGETS.length; i++) {
      const dot = document.createElement('i');
      if (i === tourStep) dot.className = 'on';
      $('tourDots').appendChild(dot);
    }
    $('tour').hidden = false;
    placeTour();
    $('tourNext').focus();
  }

  function endTour(finished) {
    if ($('tour')) $('tour').hidden = true;
    store('kara-tour-done', '1');
    if (finished) store('kara-tour-step', '0');
  }

  function startTour() {
    showTourStep(Number(read('kara-tour-step')) || 0);
  }

  /* ---------- Tooltips: at once on hover, in the app's own style (instead of the browser's, slow and grey) ---------- */

  function setupTips() {
    const tip = document.createElement('div');
    tip.className = 'tip';
    tip.setAttribute('role', 'tooltip');
    tip.hidden = true;
    document.body.appendChild(tip);
    // Every title becomes data-tip, now and whenever the page sets one later, so the browser never shows its own.
    const take = (el) => {
      const text = el.getAttribute('title');
      if (text === null) return;
      el.removeAttribute('title');
      if (text) el.dataset.tip = text;
      else delete el.dataset.tip;
      if (text && !el.getAttribute('aria-label') && !el.textContent.trim()) el.setAttribute('aria-label', text);
      if (el === current) show(el);
    };
    let current = null;
    const show = (el) => {
      // The bottom bar's menus unfold by themselves when the pointer arrives, so a tooltip there only flashes before the menu replaces it.
      if (el.matches('.dock details.pop > summary') && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        current = null;
        tip.hidden = true;
        return;
      }
      // A menu button whose menu is open shows no tooltip: the menu is right there.
      const owner = el.closest('summary') ? el.closest('details') : null;
      if (owner && owner.open) {
        current = null;
        tip.hidden = true;
        return;
      }
      current = el;
      const text = el.dataset.tip;
      if (!text) {
        tip.hidden = true;
        return;
      }
      tip.textContent = text;
      // An open window (About, Keys...) sits above the page: its tooltips have to be drawn inside it.
      const host = el.closest('dialog[open]') || document.body;
      if (tip.parentNode !== host) host.appendChild(tip);
      tip.hidden = false;
      const r = el.getBoundingClientRect();
      const w = tip.offsetWidth;
      const h = tip.offsetHeight;
      let top = r.bottom + 8;
      if (top + h > window.innerHeight - 8) top = r.top - h - 8;
      const left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - w - 8);
      tip.style.left = `${left}px`;
      tip.style.top = `${Math.max(8, top)}px`;
    };
    document.addEventListener('toggle', (e) => { if (e.target.open) { current = null; tip.hidden = true; } }, true);
    const hide = () => {
      current = null;
      tip.hidden = true;
    };
    for (const el of document.querySelectorAll('[title]')) take(el);
    new MutationObserver((list) => {
      for (const m of list) {
        if (m.type === 'attributes' && m.target.nodeType === 1) take(m.target);
        else for (const n of m.addedNodes) if (n.nodeType === 1) {
          if (n.hasAttribute('title')) take(n);
          for (const el of n.querySelectorAll('[title]')) take(el);
        }
      }
    }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['title'] });
    document.addEventListener('pointerover', (e) => {
      const el = e.target.closest && e.target.closest('[data-tip]');
      if (el && el !== current && e.pointerType !== 'touch') show(el);
      else if (!el && current) hide();
    });
    document.addEventListener('pointerdown', hide, true);
    document.addEventListener('keydown', hide, true);
    window.addEventListener('scroll', hide, true);
  }

  /* ---------- Usage counter shared by the Dash Dash tools (api.dashdash.design) ---------- */

  // Online version only: one visit per tab, one line per image and per referral link clicked, with its provider.
  // No cookie, no identifier, no key, no prompt, no image. Copies on your own machine never count.
  const STATS_URL = 'https://api.dashdash.design/e';

  function trackUsage(kind, extra = {}) {
    try {
      if (location.hostname !== 'kara.dashdash.design') return;
      const body = JSON.stringify({ ...extra, kind, lang, tool: 'kara' });
      if (navigator.sendBeacon) navigator.sendBeacon(STATS_URL, new Blob([body], { type: 'text/plain' }));
      else fetch(STATS_URL, { method: 'POST', body, keepalive: true, headers: { 'content-type': 'text/plain' } }).catch(() => {});
    } catch (err) {
      // Counting must never break the app.
    }
  }

  function trackVisit() {
    try {
      if (sessionStorage.getItem('kara-visit-counted')) return;
      sessionStorage.setItem('kara-visit-counted', '1');
    } catch (err) {
      // Private mode without storage: still count the visit.
    }
    trackUsage('visit');
  }

  async function init() {
    trackVisit();
    setupTips();
    applyTexts();
    try {
      state.cfg = await api('/api/config');
    } catch (err) {
      showError(err.message);
      return;
    }
    await loadPreviews();
    state.selection = { ...state.cfg.options.defaults };
    const savedModel = modelById(read('kara-model'));
    // First visit: Nano Banana 3 everywhere, even with no key yet (the model window then opens in the middle of the list, not at its end).
    const starter = modelById('nano-banana-3');
    useModel(savedModel && readyProvidersOf(savedModel).length ? savedModel.id : (starter ? starter.id : state.cfg.models.default));
    try {
      const r = JSON.parse(read('kara-render') || 'null');
      if (r && typeof r === 'object') state.render = { ...state.render, ...r };
    } catch (err) {
      /* default render */
    }
    const savedMode = read('kara-seed-mode');
    if (['random', 'fixed', 'inc', 'dec'].includes(savedMode)) state.seedMode = savedMode;
    $('seedMode').value = state.seedMode;
    for (const [id, name] of [['modelPop', 'chip'], ['ratioPop', 'ratio'], ['resPop', 'grid'], ['guidePop', 'face'], ['extraPop', 'pencil'], ['seedPop', 'dice']]) {
      const sum = $(id).querySelector('.chipbtn');
      const words = document.createElement('span');
      words.className = 'words';
      words.append(...sum.childNodes);
      sum.append(icon(name), words);
    }
    $('seedDice').textContent = '';
    $('seedDice').appendChild(icon('dice'));
    state.name = read('kara-name') || '';
    $('charName').value = state.name;
    renderModels();
    renderAdvanced();
    renderRefs();
    renderSettings();
    setupDock();
    setupDockFit();
    syncTileSize();
    if (state.cfg.settings && state.cfg.settings.editable) checkUpdate();
    syncCost();
    loadBalances();
    // One open menu at a time on the left (also for browsers that ignore the shared name).
    let openMenu = null;
    $('controls').addEventListener('toggle', (e) => {
      if (!e.target.open) return;
      for (const d of $('controls').querySelectorAll('details[open]')) if (d !== e.target) d.open = false;
      if (!e.target.matches('details.group')) return;
      // The menu that closes above may still be shrinking (animated in Chrome, instant in Safari):
      // what is left to shrink is its height now minus its closed height, measured now, so the
      // column moves once, to the right place, in every browser.
      const prev = openMenu && openMenu !== e.target && !openMenu.open ? openMenu : null;
      const above = prev && prev.compareDocumentPosition(e.target) & Node.DOCUMENT_POSITION_FOLLOWING;
      const head = prev ? prev.querySelector(':scope > summary') : null;
      const shrink = above && head ? Math.max(0, prev.getBoundingClientRect().height - head.getBoundingClientRect().height) : 0;
      openMenu = e.target;
      revealMenu(e.target, shrink);
    }, true);
    setupViewer();
    setupCardInfo();
    // Icon-only buttons and chips: their name (and value) as a tooltip, read when the pointer or focus arrives.
    const nameIt = (e) => {
      const el = e.target.closest && e.target.closest('.top button, .top summary, .dock .chipbtn, .dock #advancedBtn, .dock .promptpop > summary');
      if (!el) return;
      const label = el.querySelector(':scope > .words, :scope > .lbl, :scope > .btn-text');
      const details = el.closest('details');
      // The name is already on screen, or the menu is open and shows itself: no tooltip.
      if ((label && getComputedStyle(label).display !== 'none') || (details && details.open)) {
        if (el.dataset.nameTip) {
          el.removeAttribute('data-tip');
          delete el.dataset.nameTip;
        }
        return;
      }
      const words = el.querySelector(':scope > .words');
      const text = words ? [...words.children].map((c) => c.textContent.trim()).filter(Boolean).join(' · ') : (label || {}).textContent;
      if (text && !el.getAttribute('title') && (!el.getAttribute('data-tip') || el.dataset.nameTip)) {
        el.setAttribute('data-tip', text);
        el.dataset.nameTip = '1';
      }
    };
    document.addEventListener('pointerover', nameIt, true);
    document.addEventListener('focusin', nameIt, true);
    // Every menu panel starts with its name as a green // line, like Budget, Keys and Seed (read from the menu's button each time it opens, so the language is right).
    document.addEventListener(
      'toggle',
      (e) => {
        const d = e.target;
        if (!d.matches || !d.matches('details.drop, details.pop') || !d.open) return;
        const button = d.querySelector(':scope > summary');
        if (button && button.dataset.nameTip) {
          button.removeAttribute('data-tip');
          delete button.dataset.nameTip;
        }
        const panel = d.querySelector(':scope > .drop-panel, :scope > .pop-panel');
        const sum = d.querySelector(':scope > summary');
        // A menu of the top bar that would open past the edge of a small screen is slid back inside it.
        if (panel && panel.classList.contains('drop-panel')) keepOnScreen(panel);
        const first = panel && panel.firstElementChild;
        if (!panel || !sum || (first && (first.classList.contains('mono') || first.querySelector(':scope > .mono')))) return;
        const name = sum.querySelector('.g-name');
        const text = String((name || sum).textContent).split(' · ')[0].trim();
        if (text) panel.dataset.title = text;
      },
      true
    );
    $('galleryBtn').addEventListener('click', openGallery);
    $('randomBtn').addEventListener('click', randomCharacter);
    $('galleryClose').addEventListener('click', closeGallery);
    $('favCard').addEventListener('click', () => {
      const item = state.history[state.view];
      if (item) toggleFav(item);
    });
    $('galleryGroup').addEventListener('click', () => {
      galleryGrouped = !galleryGrouped;
      store('kara-group', galleryGrouped ? '1' : '0');
      renderGallery();
    });
    state.batch = Math.max(1, Math.min(4, Number(read('kara-batch')) || 1));
    // The number of images per click: a small stack icon sits inside the select.
    const batchBox = document.createElement('span');
    batchBox.className = 'batch-wrap';
    $('batch').before(batchBox);
    batchBox.append(icon('layers'), $('batch'));
    $('batch').value = String(state.batch);
    $('batch').addEventListener('change', () => {
      state.batch = Math.max(1, Math.min(4, Number($('batch').value) || 1));
      store('kara-batch', String(state.batch));
      syncCost();
    });
    for (const b of $('galleryFilter').querySelectorAll('button')) {
      b.addEventListener('click', () => {
        galleryFilter = b.dataset.filter;
        renderGallery();
      });
    }
    $('saveSettings').addEventListener('click', saveSettings);
    $('forgetKey').addEventListener('click', forgetKey);
    $('installModel').addEventListener('click', installModel);
    $('refFile').addEventListener('change', (e) => {
      addRefs([...e.target.files]);
      e.target.value = '';
    });
    const zone = $('dropzone');
    zone.addEventListener('dragover', (e) => {
      e.preventDefault();
      zone.classList.add('over');
    });
    zone.addEventListener('dragleave', () => zone.classList.remove('over'));
    zone.addEventListener('drop', (e) => {
      e.preventDefault();
      zone.classList.remove('over');
      addRefs([...e.dataTransfer.files]);
    });
    for (const b of $('refModeRow').querySelectorAll('button')) {
      b.addEventListener('click', () => {
        state.refMode = b.dataset.mode;
        renderRefs();
        schedulePreview();
      });
    }
    const saved = read('kara-settings');
    if (saved) {
      try {
        const s = JSON.parse(saved);
        state.selection = { ...state.cfg.options.defaults, ...s.selection };
        state.custom = s.custom || {};
        state.extra = s.extra || '';
        state.activePreset = s.activePreset || null;
        $('extra').value = state.extra;
      } catch (err) {
        /* broken saved settings: start from the defaults */
      }
    }
    renderPresets();
    renderControls();
    state.steps = [{ snap: snapshot(), text: t(saved ? 'resumed' : 'start'), time: Date.now() }];
    state.pos = 0;
    syncSteps();
    // The agent channel opens once the saved images are loaded, so a new image is never lost under them.
    loadSession().then(setupRemote);
    window.addEventListener('resize', applyLayout);
    applyLayout();
    sizeName();
    $('charName').addEventListener('input', () => {
      sizeName();
      state.name = $('charName').value;
      store('kara-name', state.name);
    });
    $('charName').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') $('charName').blur();
    });
    $('advancedBtn').addEventListener('click', () => {
      state.render.on = !state.render.on;
      renderAdvanced();
      syncCost();
      schedulePreview();
    });
    $('seedDown').addEventListener('click', () => setSeed(Number($('seed').value || 0) - 1));
    $('seedUp').addEventListener('click', () => setSeed(Number($('seed').value || 0) + 1));
    $('seedDice').addEventListener('click', () => setSeed(Math.floor(Math.random() * 4294967296)));
    $('seed').addEventListener('input', () => {
      if (state.seedMode === 'random' && $('seed').value !== '') setSeedMode('fixed');
      syncSeedChip();
    });
    $('seedMode').addEventListener('change', () => setSeedMode($('seedMode').value));
    $('deleteCard').addEventListener('click', deleteCard);
    $('exportBtn').addEventListener('click', exportSession);
    $('importBtn').addEventListener('click', () => {
      $('sessionMenu').open = false;
      $('importFile').click();
    });
    $('importFile').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) importSession(file);
      e.target.value = '';
    });
    $('clearBtn').addEventListener('click', clearSession);
    $('errorClose').addEventListener('click', () => showError(''));
    $('result').addEventListener('contextmenu', imageMenu);
    $('viewerImg').addEventListener('contextmenu', imageMenu);
    window.addEventListener('blur', closeImageMenu);
    window.addEventListener('scroll', closeImageMenu, true);
    $('undo').addEventListener('click', undo);
    $('redo').addEventListener('click', redo);
    $('prev').addEventListener('click', previous);
    $('next').addEventListener('click', next);
    $('reuse').addEventListener('click', reuseCard);
    $('compareGuide').addEventListener('click', () => syncCompare(state.history[state.view], $('compareGuide').getAttribute('aria-pressed') !== 'true'));
    document.addEventListener('keydown', (e) => {
      const typing = e.target.closest && e.target.closest('input:not([type=range]):not([type=checkbox]):not([type=radio]), textarea, select, [contenteditable]');
      if (!$('viewer').hidden) return viewerKeys(e);
      if ($('faceEditor') && !$('faceEditor').hidden) {
        if (e.key === 'Escape') closeFaceEditor();
        else if (!typing && (e.ctrlKey || e.metaKey) && /^[zy]$/i.test(e.key)) {
          e.preventDefault();
          if (e.key.toLowerCase() === 'y' || e.shiftKey) redo();
          else undo();
        }
        // V switches front and profile, S the drawing style.
        else if (!typing && !e.ctrlKey && !e.metaKey && !e.altKey && /^[vs]$/i.test(e.key)) {
          e.preventDefault();
          if (e.key.toLowerCase() === 'v') {
            faceView = faceView === 'profile' ? 'front' : 'profile';
            store('kara-face-view', faceView);
          } else {
            faceStyle = faceStyle === 'plate' ? 'avatar' : 'plate';
            store('kara-face-style', faceStyle);
          }
          syncControls();
        }
        return;
      }
      if (e.key === 'Escape' && !$('gallery').hidden) {
        closeGallery();
        return;
      }
      if (!$('gallery').hidden) return;
      if (e.key === 'Escape') closeImageMenu();
      if (e.key === 'Escape') {
        $('inspirations').open = $('sessionMenu').open = $('historyMenu').open = false;
        for (const d of document.querySelectorAll('#dock details[open]')) d.open = false;
      }
      // Ctrl (or Cmd) + Enter generates, even while typing, like most AI tools.
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (typingTimer) commit(t('edit'));
        generate();
        return;
      }
      // Ctrl+K or "/" goes to the search.
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (!typing && e.key === '/')) {
        e.preventDefault();
        if ($('menuSearch')) $('menuSearch').focus();
        return;
      }
      if (typing) return;
      const key = e.key.toLowerCase();
      // M opens the models window (not while another window is open).
      if (key === 'm' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && !document.querySelector('dialog[open]')) {
        e.preventDefault();
        openModels();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && ((e.shiftKey && key === 'z') || key === 'y')) {
        e.preventDefault();
        redo();
      } else if ((e.ctrlKey || e.metaKey) && key === 'z') {
        e.preventDefault();
        undo();
      } else if (e.key === 'ArrowLeft' && !e.altKey) {
        previous();
      } else if (e.key === 'ArrowRight' && !e.altKey) {
        next();
      }
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#imgMenu')) closeImageMenu();
      // A button that re-drew its own menu is no longer in the page: that click was inside, keep menus open.
      if (!e.target.isConnected) return;
      // Only the bar's own menus: a folded group inside the models panel keeps its state.
      if (!e.target.closest('#dock details.pop')) {
        for (const d of document.querySelectorAll('#dock details.pop[data-hold]')) delete d.dataset.hold;
        for (const d of document.querySelectorAll('#dock details.pop[open]')) d.open = false;
      }
      if (!e.target.closest('#inspirations')) $('inspirations').open = false;
      if (!e.target.closest('#historyMenu')) $('historyMenu').open = false;
      if (!e.target.closest('#sessionMenu')) $('sessionMenu').open = false;
    });
    $('extra').after(clearButton(() => {
      $('extra').value = '';
      $('extra').dispatchEvent(new Event('input'));
    }));
    const growExtra = () => {
      // Chrome grows it by itself (field-sizing); other browsers get the same from here.
      if (CSS.supports('field-sizing', 'content')) return;
      $('extra').style.height = 'auto';
      $('extra').style.height = `${Math.min(140, Math.max(48, $('extra').scrollHeight + 2))}px`;
    };
    $('extra').addEventListener('input', (e) => {
      growExtra();
      state.extra = e.target.value;
      syncExtraChip();
      schedulePreview();
      commitSoon(() => `${t('extraLabel').replace(/^\/\/\s*/, '')}${colon()}${state.extra.trim() ? quote(state.extra) : t('cleared')}`);
    });
    $('generate').addEventListener('click', generate);
    $('copyPrompt').addEventListener('click', copyPrompt);
    $('cancel').addEventListener('click', cancel);
    $('langBtn').addEventListener('click', toggleLang);
    $('aboutBtn').addEventListener('click', openAbout);
    // Only a copy running on this computer can be driven by an agent: the online version has no MCP button.
    $('mcpBtn').hidden = !(state.cfg.settings && state.cfg.settings.editable && !state.cfg.settings.byok);
    $('mcpBtn').addEventListener('click', openMcp);
    $('modelBtn').addEventListener('click', () => openModels());
    $('status').addEventListener('click', () => openProviders());
    $('provClose').addEventListener('click', () => $('provDlg').close());
    $('provBack').addEventListener('click', () => $('provDlg').classList.remove('detail'));
    $('provFind').addEventListener('input', () => renderProviderRows(currentSettings()));
    $('apiKey').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') saveSettings();
    });
    // Typing in the model window goes straight to its search field, no click needed first.
    // On the way down (capture): the window stops its keys from going up to the page. Space stays with the focused button.
    document.addEventListener('keydown', (e) => {
      if (!$('modelDlg').open || e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || e.key === ' ') return;
      const find = $('modelList').querySelector('.sheet-find');
      const on = document.activeElement;
      if (!find || on === find || (on && (on.tagName === 'TEXTAREA' || on.tagName === 'SELECT' || (on.tagName === 'INPUT' && on.type !== 'checkbox' && on.type !== 'radio')))) return;
      find.focus();
    }, true);
    for (const id of ['modelDlg', 'provDlg']) {
      // A click on the dimmed page closes the window (not the end of a text selection dragged out of it);
      // the page's own shortcuts sleep while it is open.
      let down = null;
      $(id).addEventListener('pointerdown', (e) => {
        down = e.target;
      });
      $(id).addEventListener('click', (e) => {
        if (e.target === $(id) && down === $(id)) $(id).close();
      });
      $(id).addEventListener('keydown', (e) => e.stopPropagation());
    }
    $('provDlg').addEventListener('close', () => {
      $('apiKey').value = '';
      pendingProvider = null;
    });
    $('keyFile').addEventListener('click', (e) => {
      if (e.target === $('keyFile')) $('keyFile').close();
    });
    $('about').addEventListener('click', (e) => {
      if (e.target === $('about')) $('about').close();
    });
    // A click on the dimmed page around the MCP window closes it, like the About window.
    $('mcp').addEventListener('click', (e) => {
      if (e.target === $('mcp')) $('mcp').close();
    });
    setupSideScroll();
    setupSideHandle();
    refreshPreview();
    refreshStatus();
    setInterval(refreshStatus, 6000);
    // The guide: on the first visit (once the status is known), then from the ? button.
    $('guideBtn').addEventListener('click', startTour);
    $('guideBtn').title = tourText().title;
    if (!read('kara-tour-done')) setTimeout(startTour, 1200);
  }

  /* ---------- Menu column: width and side ---------- */

  // The handle between the menus and the image: drag it to change the width of the menus
  // (300 to 600 px, never more than half the window), double-click to go back to the usual width,
  // and its round button moves the menus to the other side. Both choices are remembered.
  const SIDE_MIN = 300, SIDE_MAX = 600;

  function setSideWidth(w) {
    if (w) $('app').style.setProperty('--side-col', `min(${w}px, 50%)`);
    else $('app').style.removeProperty('--side-col');
  }

  function syncSideHandle() {
    const right = document.body.classList.contains('side-right');
    const swap = $('sideSwap');
    swap.title = t(right ? 'sideToLeft' : 'sideToRight');
    swap.setAttribute('aria-label', swap.title);
    $('sideHandle').title = t('sideResize');
    $('sideHandle').setAttribute('aria-label', t('sideResize'));
    // The empty window says on which side the menus are.
    $('waitingHint').textContent = t(right ? 'waitingHintRight' : 'waitingHint');
  }

  function setupSideHandle() {
    const handle = $('sideHandle');
    const side = document.querySelector('.side');
    const saved = parseInt(read('kara-side-width'), 10);
    if (saved >= SIDE_MIN && saved <= SIDE_MAX) setSideWidth(saved);
    document.body.classList.toggle('side-right', read('kara-side') === 'right');
    syncSideHandle();

    $('sideSwap').addEventListener('click', () => {
      const right = document.body.classList.toggle('side-right');
      store('kara-side', right ? 'right' : 'left');
      syncSideHandle();
    });

    const keep = (w) => {
      setSideWidth(w);
      store('kara-side-width', w ? String(w) : '');
    };

    handle.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('#sideSwap')) return;
      e.preventDefault();
      // preventDefault keeps the focus away: give it back, so the arrows work right after a click on the handle.
      handle.focus({ preventScroll: true });
      handle.setPointerCapture(e.pointerId);
      handle.classList.add('dragging');
      document.body.classList.add('side-dragging');
      // The width follows the pointer from where it was grabbed (no jump on the first move),
      // and the page is laid out again at most once per frame.
      const startX = e.clientX;
      const startW = side.getBoundingClientRect().width;
      const dir = document.body.classList.contains('side-right') ? -1 : 1;
      let last = null;
      let frame = 0;
      const move = (ev) => {
        last = Math.round(Math.min(SIDE_MAX, Math.max(SIDE_MIN, startW + dir * (ev.clientX - startX))));
        if (!frame) frame = requestAnimationFrame(() => {
          frame = 0;
          setSideWidth(last);
        });
      };
      const up = () => {
        cancelAnimationFrame(frame);
        frame = 0;
        handle.removeEventListener('pointermove', move);
        handle.removeEventListener('pointerup', up);
        handle.removeEventListener('pointercancel', up);
        handle.classList.remove('dragging');
        document.body.classList.remove('side-dragging');
        if (last !== null) keep(last);
      };
      handle.addEventListener('pointermove', move);
      handle.addEventListener('pointerup', up);
      handle.addEventListener('pointercancel', up);
    });
    handle.addEventListener('dblclick', (e) => {
      if (!e.target.closest('#sideSwap')) keep(null);
    });
    // From the keyboard: arrows widen or narrow by 20 px, Home goes back to the usual width.
    handle.addEventListener('keydown', (e) => {
      if (e.target !== handle) return;
      if (e.key === 'Home') {
        keep(null);
        e.preventDefault();
        return;
      }
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const grow = (e.key === 'ArrowRight') !== document.body.classList.contains('side-right');
      keep(Math.min(SIDE_MAX, Math.max(SIDE_MIN, Math.round(side.getBoundingClientRect().width) + (grow ? 20 : -20))));
      e.preventDefault();
    });
  }

  init();
})();
