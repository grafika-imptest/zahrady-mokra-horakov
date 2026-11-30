// Úvodní video: 3 záběry z Magnificu (Kling 2.5, 1080p, 5 s, start frame = vizualizace klienta)
//   shot1-dron (exteriér 01), shot2-ulice (exteriér 02), shot3-interier (kuchyně 1-1, ilustrativní)
// → prolínačky 0,8 s, bez zvuku, smyčka; hero-1920.mp4, hero-1080.mp4 (mobil), hero-poster.jpg
//   node project/make-video.mjs   (zdroje project/media/src/ se necommitují)
import { execFileSync } from 'node:child_process';
import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '..');
const FF = path.join(ROOT, 'node_modules/ffmpeg-static/ffmpeg.exe');
const M = path.join(ROOT, 'project/media');
const S = ['shot1-dron', 'shot2-ulice', 'shot3-interier'].map(s => path.join(M, 'src', s + '.mp4'));
const X = 0.8, D = 4.9; // délka použitá z každého záběru
const pre = S.map((_, i) => `[${i}:v]trim=0:${D},setpts=PTS-STARTPTS,fps=30,scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,format=yuv420p[v${i}]`).join(';');
const fc = `${pre};[v0][v1]xfade=transition=fade:duration=${X}:offset=${D - X}[a];[a][v2]xfade=transition=fade:duration=${X}:offset=${2 * D - 2 * X}[out]`;
const run = (args) => execFileSync(FF, ['-v', 'error', '-y', ...args], { stdio: 'inherit' });
run([...S.flatMap(s => ['-i', s]), '-filter_complex', fc, '-map', '[out]', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-movflags', '+faststart', path.join(M, 'hero-1920.mp4')]);
run(['-i', path.join(M, 'hero-1920.mp4'), '-vf', 'scale=1280:-2', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-movflags', '+faststart', path.join(M, 'hero-1080.mp4')]);
run(['-i', path.join(M, 'hero-1920.mp4'), '-frames:v', '1', '-q:v', '4', path.join(M, 'hero-poster.jpg')]);
console.log('video ok');
