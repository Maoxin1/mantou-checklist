import { chromium } from "playwright-core";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { findChromeExecutable } from "./browser-path.mjs";

const projectDir = path.resolve(import.meta.dirname, "..");

function buildChecklistIconSvg(size) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#fffaf1"/>

  <!-- Authentic Mantou Head Peeking Over the Daily 3-Item Checklist Board -->
  <g transform="translate(160 40) scale(0.56)" fill="#201f1c">
    <path d="M 165 28 C 92 28, 32 82, 31 162 C 30 238, 88 286, 162 286 C 242 286, 302 232, 302 156 C 302 80, 242 28, 165 28 Z" fill="#fffaf1"/>
    <path fill-rule="evenodd" d="M 179 22.682 C 154.734 25.192, 126.945 37.078, 101.596 55.787 C 90.119 64.258, 70.314 83.823, 61.690 95.209 C 40.141 123.661, 29.696 154.378, 31.330 184.500 C 33.203 219.052, 51.113 248.599, 80.938 266.340 C 90.840 272.230, 98.430 275.371, 110.362 278.514 C 122.465 281.703, 133.701 283, 149.224 283 C 158.921 283, 170.945 282.335, 177.837 280.908 C 178.202 280.583, 181.200 279.749, 184.500 279.056 C 204.114 274.937, 226.942 265.163, 245.500 252.939 C 263.870 240.839, 284.200 218.353, 293.677 199.652 C 297.863 191.389, 302.831 176.644, 304.980 166.099 C 309.806 142.415, 305.770 110.537, 295.218 89 C 286.195 70.582, 269.800 51.153, 254.883 41.201 C 246.386 35.531, 232.974 29.238, 222.743 26.120 C 211.323 22.639, 193.189 21.214, 179 22.682 Z M 175.785 39.485 C 152.978 43.208, 127.290 55.743, 106 73.539 C 96.616 81.383, 80.817 97.589, 74.842 105.500 C 59.794 125.422, 50.896 146.320, 47.910 168.749 C 44.879 191.510, 51.414 216.350, 65.199 234.468 C 75.070 247.442, 89.978 257.661, 108.172 263.923 C 122.287 268.782, 127.195 269.498, 146 269.444 C 165.766 269.387, 176.814 267.617, 195.766 261.471 C 210.196 256.790, 230.608 246.492, 241 238.649 C 260.378 224.024, 277.240 202.549, 284.302 183.500 C 294.990 154.670, 293.528 123.433, 280.190 95.663 C 266.330 66.806, 241.676 46.408, 213.500 40.487 C 202.513 38.178, 186.413 37.751, 175.785 39.485 Z"/>
    <ellipse cx="150" cy="166" rx="13" ry="25"/>
    <ellipse cx="198" cy="164" rx="13" ry="25"/>
  </g>

  <!-- Hand-drawn 3-Item Daily Checklist Card ("每日三件事") -->
  <g stroke="#201f1c" stroke-linecap="round" stroke-linejoin="round">
    <rect x="96" y="188" width="320" height="262" rx="34" fill="#efd6c4" stroke-width="16"/>
    <rect x="122" y="212" width="268" height="214" rx="20" fill="#fffdf9" stroke-width="12"/>
    <path d="M 154 260 L 172 278 L 204 242" fill="none" stroke="#df6426" stroke-width="18"/>
    <path d="M 232 262 L 350 262" fill="none" stroke-width="15"/>
    <path d="M 154 322 L 172 340 L 204 304" fill="none" stroke="#df6426" stroke-width="18"/>
    <path d="M 232 324 L 350 324" fill="none" stroke-width="15"/>
    <path d="M 154 384 L 172 402 L 204 366" fill="none" stroke="#df6426" stroke-width="18"/>
    <path d="M 232 386 L 330 386" fill="none" stroke-width="15"/>
    <path d="M 176 188 C 172 170, 196 170, 198 188" fill="#fffaf1" stroke-width="13"/>
    <path d="M 314 188 C 312 170, 336 170, 332 188" fill="#fffaf1" stroke-width="13"/>
  </g>
</svg>
`;
}

for (const size of [192, 512]) {
  await writeFile(path.join(projectDir, "icons", `icon-${size}.svg`), buildChecklistIconSvg(size));
}

// Useful for deterministic SVG checks or rasterization by another SVG renderer.
if (!process.argv.includes("--svg-only")) {
  const browser = await chromium.launch({ executablePath: findChromeExecutable(), headless: true });
  try {
    for (const size of [192, 512]) {
      const svg = await readFile(path.join(projectDir, "icons", `icon-${size}.svg`), "utf8");
      const page = await browser.newPage({ viewport: { width: size, height: size } });
      await page.setContent(`<style>html,body{margin:0;width:${size}px;height:${size}px;overflow:hidden}svg{display:block}</style>${svg}`);
      await page.locator("svg").screenshot({ path: path.join(projectDir, "icons", `icon-${size}.png`), omitBackground: true });
      await page.close();
    }
  } finally { await browser.close(); }
}
