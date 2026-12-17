const $ = id => document.getElementById(id);
const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.6-flash'];
const LANGS = { 'en-IN': 'English', 'hi-IN': 'Hindi', 'bn-IN': 'Bengali' };
const TASKS = {
  scene: 'Describe the scene in 2 or 3 short sentences, most important things first.',
  read: 'Read out all visible text exactly. If there is none, say so.',
  obstacle: 'List obstacles or hazards with position (left, ahead, right) and rough nearness. Be brief. Never say the path is safe.'
};
let stream = null, facing = 'environment', busy = false, live = false, timer = null;
let detector = null, backend = false, last = '', lastLang = 'en-IN';

const store = {
  get() { try { return localStorage.getItem('gkey') || ''; } catch { return ''; } },
  set(v) { try { localStorage.setItem('gkey', v); return true; } catch { return false; } }
};
const status = t => $('status').textContent = t;

// Use the Python backend if this page is served by it and it has a key
fetch('api/health').then(r => r.json()).then(j => { backend = !!j.has_key; }).catch(() => {});

function speak(text, lang) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  const voices = speechSynthesis.getVoices();
  const voice = voices.find(v => v.lang.replace('_', '-') === lang) || voices.find(v => v.lang.startsWith(lang.slice(0, 2)));
  if (voice) u.voice = voice;
  else if (voices.length && lang !== 'en-IN') status('No ' + LANGS[lang] + ' voice installed on this device.');
  speechSynthesis.speak(u);
}

function toCanvas(source, w, h) {
  const scale = Math.min(1, 1024 / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.round(w * scale);
  c.height = Math.round(h * scale);
  c.getContext('2d').drawImage(source, 0, 0, c.width, c.height);
  return c;
}

async function askGemini(image, prompt, key) {
  let error = 'AI request failed';
  for (const model of MODELS) {
    let r;
    status('Asking ' + model + '...');
    try {
    r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: 'image/jpeg', data: image } }] }] }),
      signal: AbortSignal.timeout(45000)
    });
    } catch (e) {
      error = e.name === 'TimeoutError' ? 'No reply from Google in time. Check your internet and try again.' : 'Could not reach Google: ' + e.message;
      continue;
    }
    const j = await r.json().catch(() => ({}));
    const text = j.candidates?.[0]?.content?.parts?.filter(p => !p.thought).map(p => p.text || '').join('').trim();
    if (r.ok && text) return text;
    error = j.error?.message || `AI error ${r.status}`;
    if (![404, 429, 500, 503].includes(r.status) && !r.ok) break;
  }
  throw new Error(error);
}

async function askBackend(image, task, language) {
  const r = await fetch('api/describe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image, task, language }),
    signal: AbortSignal.timeout(90000)
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.detail || 'Server error');
  return j.description;
}

function loadScript(src) {
  return new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok;
    s.onerror = () => { s.remove(); fail(new Error('Could not download the offline model')); };
    document.head.appendChild(s);
  });
}

async function detectLocal(canvas) {
  if (!detector) {
    status('Downloading basic model (first time only)...');
    await loadScript('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js');
    await loadScript('https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd@2.2.3/dist/coco-ssd.min.js');
    detector = await cocoSsd.load();
  }
  const found = await detector.detect(canvas, 10, 0.5);
  if (!found.length) return 'No known objects detected.';
  return 'I see: ' + found.map(p => {
    const x = (p.bbox[0] + p.bbox[2] / 2) / canvas.width;
    return `${p.class} ${x < 0.33 ? 'on the left' : x > 0.66 ? 'on the right' : 'ahead'}`;
  }).join(', ') + '.';
}

let photo = null; // last image, reused when the mode or language changes

async function analyse(canvas) {
  photo = canvas;
  if (busy) return;
  busy = true;
  const task = $('task').value, key = store.get() || window.GEMINI_KEY || '';
  const chosen = $('lang').value;
  let lang = chosen;
  status('Analysing...');
  try {
    const image = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
    let text;
    if (backend) text = await askBackend(image, task, LANGS[lang]);
    else if (key) text = await askGemini(image, `You help a blind person. ${TASKS[task]} Reply in ${LANGS[lang]}, plain text only.`, key);
    else if (task === 'read') { text = 'Reading text needs an AI key. Add it in AI settings.'; lang = 'en-IN'; }
    else { text = await detectLocal(canvas); lang = 'en-IN'; }
    last = text; lastLang = lang;
    $('result').textContent = text;
    status(backend || key ? 'Done.' : 'Done (basic offline mode).');
    speak(text, lang);
  } catch (e) {
    status('Error: ' + e.message);
    speak('Sorry, analysis failed.', 'en-IN');
  } finally {
    busy = false;
    // the choice or image changed while we were waiting, so run again
    if (photo !== canvas || $('task').value !== task || $('lang').value !== chosen) analyse(photo);
  }
}

async function startCamera() {
  stopCamera();
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: facing } } });
    const v = $('video');
    v.srcObject = stream; v.hidden = false; $('preview').hidden = true;
    await v.play();
    $('camBtn').textContent = 'Stop camera';
    status('Camera on.');
  } catch (e) {
    status('Camera failed: ' + e.message + '. Allow camera access and use localhost or https.');
  }
}
function stopCamera() {
  stream?.getTracks().forEach(t => t.stop());
  stream = null;
  $('video').hidden = true;
  $('camBtn').textContent = 'Start camera';
}
async function shot() {
  if (!stream) await startCamera();
  const v = $('video');
  if (stream && v.videoWidth) await analyse(toCanvas(v, v.videoWidth, v.videoHeight));
}
function setLive(on) {
  live = on;
  clearTimeout(timer);
  $('liveBtn').textContent = 'Auto mode: ' + (on ? 'on' : 'off');
  $('liveBtn').setAttribute('aria-pressed', on);
  if (on) loop();
}
async function loop() {
  clearTimeout(timer);
  if (!live) return;
  if (!speechSynthesis?.speaking) await shot();
  if (!stream) return setLive(false);
  clearTimeout(timer);
  if (live) timer = setTimeout(loop, 15000); // gap keeps within free API limits
}

$('camBtn').onclick = () => { if (stream) { setLive(false); stopCamera(); } else startCamera(); };
$('switchBtn').onclick = () => { facing = facing === 'environment' ? 'user' : 'environment'; startCamera(); };
$('shotBtn').onclick = shot;
$('liveBtn').onclick = () => setLive(!live);
const redo = () => { if (photo) { speechSynthesis?.cancel(); analyse(photo); } };
$('task').onchange = redo;
$('lang').onchange = redo;
$('againBtn').onclick = () => last && speak(last, lastLang);
$('muteBtn').onclick = () => { setLive(false); speechSynthesis.cancel(); };
$('saveBtn').onclick = () => {
  status(store.set($('key').value.trim()) ? 'Key saved.' : 'This browser blocked saving.');
};
$('key').value = store.get();
$('file').onchange = async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  setLive(false); stopCamera();
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const c = toCanvas(bmp, bmp.width, bmp.height);
    $('preview').src = c.toDataURL('image/jpeg', 0.8);
    $('preview').hidden = false;
    await analyse(c);
  } catch {
    status('Could not open this image. Try a JPG or PNG.');
  }
};
