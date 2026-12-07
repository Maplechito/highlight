// Voces y dictado en el celular (sin internet): Supertonic habla, Whisper escucha
const HF = 'https://huggingface.co/';
const TTS = 'onnx-community/Supertonic-TTS-2-ONNX', ASR = 'onnx-community/whisper-base';
export const VOCES = { M1: 'Pragmus', M2: 'Pragmus grave', F1: 'Voz de mujer', F2: 'Voz de mujer 2' };
const archivos = (repo, lista) => lista.map(([f, mb]) => ({ url: `${HF}${repo}/resolve/main/${f}`, mb }));
export const ARCHIVOS_VOZ = [
  ...archivos(TTS, [['config.json', 0], ['tokenizer.json', 0], ['tokenizer_config.json', 0], ['onnx/text_encoder.onnx', 0.4], ['onnx/text_encoder.onnx_data', 28.5],
    ['onnx/latent_denoiser.onnx', 0.4], ['onnx/latent_denoiser.onnx_data', 132.1], ['onnx/voice_decoder.onnx', 0.1], ['onnx/voice_decoder.onnx_data', 101.4],
    ...Object.keys(VOCES).map(v => [`voices/${v}.bin`, 0.1])]),
  ...archivos(ASR, [['config.json', 0], ['preprocessor_config.json', 0], ['tokenizer_config.json', 0.3], ['generation_config.json', 0], ['tokenizer.json', 2.5],
    ['onnx/encoder_model.onnx', 82.5], ['onnx/decoder_model_merged_quantized.onnx', 53.7]]),
];
export const LIBRERIA = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js';
export const MOTOR_VOZ = [LIBRERIA, 'lib/ort-wasm-simd-threaded.asyncify.mjs', 'lib/ort-wasm-simd-threaded.asyncify.wasm'];
export const cacheVoz = () => caches.open('transformers-cache');
export async function vozInstalada() { const c = await cacheVoz(); for (const a of ARCHIVOS_VOZ) if (!await c.match(a.url)) return false; return true; }
export async function bajarVoz(avance) {
  const c = await cacheVoz(), total = ARCHIVOS_VOZ.reduce((s, a) => s + a.mb, 0); let hecho = 0;
  for (const a of ARCHIVOS_VOZ) {
    if (!await c.match(a.url)) { const r = await fetch(a.url); if (!r.ok) throw new Error('no se pudo bajar la voz (' + r.status + ')'); await c.put(a.url, r); }
    hecho += a.mb; avance(hecho / total);
  }
}

let tts, asr, lib;
export async function encender() {
  if (!lib) { lib = await import(LIBRERIA); lib.env.allowLocalModels = false; lib.env.backends.onnx.wasm.wasmPaths = new URL('lib/', location.href).href; }
  tts ||= await lib.pipeline('text-to-speech', TTS, { device: 'wasm' });
  asr ||= await lib.pipeline('automatic-speech-recognition', ASR, { device: 'wasm', dtype: { encoder_model: 'fp32', decoder_model_merged: 'q8' } });
}
const huellas = {};
export async function hablar(texto, voz) {
  huellas[voz] ||= new Float32Array(await (await (await cacheVoz()).match(`${HF}${TTS}/resolve/main/voices/${voz}.bin`)).arrayBuffer());
  return tts(`<es>${texto}</es>`, { speaker_embeddings: huellas[voz], num_inference_steps: 5, speed: 1.05 });
}
export async function entender(audio16k) { return (await asr(audio16k, { language: 'spanish', task: 'transcribe' })).text.trim(); }
