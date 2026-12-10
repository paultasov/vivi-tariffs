import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { inflateRawSync, zstdDecompressSync } from 'node:zlib';
import { unzipSync } from 'fflate';
import { compileSchema, decodeBinarySchema } from 'kiwi-schema';

const input = process.argv[2] || '.temp/vivi-med_ui-kit.fig';
const archive = unzipSync(await readFile(input));
if (!archive['canvas.fig']) throw new Error('В архиве отсутствует canvas.fig');
const canvas = Buffer.from(archive['canvas.fig']);
if (canvas.toString('utf8', 0, 8) !== 'fig-kiwi')
  throw new Error('Неподдерживаемый формат Figma');
const chunks = [];
for (let offset = 12; offset + 4 <= canvas.length;) {
  const length = canvas.readUInt32LE(offset);
  offset += 4;
  if (offset + length > canvas.length)
    throw new Error('Повреждённый архив Figma');
  chunks.push(canvas.subarray(offset, offset + length));
  offset += length;
}
if (chunks.length < 2 || chunks.some((chunk) => chunk.length < 4))
  throw new Error('В архиве отсутствуют схема или данные Figma');
const unpack = (chunk) =>
  chunk.readUInt32LE(0) === 0xfd2fb528
    ? zstdDecompressSync(chunk)
    : inflateRawSync(chunk);
const schema = compileSchema(decodeBinarySchema(unpack(chunks[0])));
const { nodeChanges: nodes } = schema.decodeMessage(unpack(chunks[1]));
const hex = (color) =>
  `#${['r', 'g', 'b']
    .map((key) =>
      Math.round(color[key] * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
const variables = nodes
  .filter((node) => node.type === 'VARIABLE')
  .map((node) => ({
    id: `${node.guid.sessionID}:${node.guid.localID}`,
    name: node.name,
    type: node.variableResolvedType,
    modes: (node.variableDataValues?.entries || []).map(
      ({ modeID, variableData }) => ({
        mode: `${modeID.sessionID}:${modeID.localID}`,
        value: variableData.value.colorValue
          ? {
              color: hex(variableData.value.colorValue),
              alpha: variableData.value.colorValue.a,
            }
          : variableData.value,
      }),
    ),
  }));
const color = (name, mode = 1) => {
  const variable = variables.find(
    (item) => item.name === name && item.modes.length > mode,
  );
  const value = variable?.modes[mode]?.value.color;
  if (!value) throw new Error(`Не найден цвет ${name}`);
  return value;
};
const primary = nodes.find(
  (node) => node.name === 'Type=Primary, State=Default, Icon=Default',
);
if (!primary) throw new Error('Не найдена основная кнопка');
const fontCounts = {};
for (const node of nodes)
  if (node.fontName?.family)
    fontCounts[node.fontName.family] =
      (fontCounts[node.fontName.family] || 0) + 1;
const fontFamily = Object.entries(fontCounts).sort(
  (a, b) => b[1] - a[1],
)[0]?.[0];
if (!fontFamily) throw new Error('В UI-ките не найдены шрифты');
const ink = nodes
  .flatMap((node) => node.fillPaints || [])
  .filter(
    (paint) =>
      paint.type === 'SOLID' && paint.color && hex(paint.color) === '#1f1817',
  )[0];
if (!ink) throw new Error('Не найден основной цвет текста');
const tokens = {
  accent: color('Accent/Default'),
  accentHover: color('Accent/Hover'),
  accentContent: color('Accent/Content'),
  background: color('Background/Main'),
  ink: hex(ink.color),
  radiusButton: `${primary.cornerRadius}px`,
  fontFamily,
};
const components = nodes
  .filter((node) => node.type === 'SYMBOL')
  .map((node) => ({
    name: node.name,
    width: node.size?.x,
    height: node.size?.y,
    radius: node.cornerRadius,
    fills: (node.fillPaints || [])
      .filter((paint) => paint.type === 'SOLID' && paint.color)
      .map((paint) => hex(paint.color)),
  }));
const report = {
  source: path.basename(input),
  nodeCount: nodes.length,
  tokens,
  fonts: fontCounts,
  variables,
  components,
};
await mkdir('design', { recursive: true });
await mkdir('src/shared/styles', { recursive: true });
await writeFile('design/ui-kit.json', `${JSON.stringify(report, null, 2)}\n`);
await writeFile(
  'src/shared/styles/tokens.css',
  `:root {\n${Object.entries(tokens)
    .map(
      ([name, value]) =>
        `  --kit-${name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}: ${name === 'fontFamily' ? JSON.stringify(value) : value};`,
    )
    .join('\n')}\n}\n`,
);
console.log(
  `UI kit: ${nodes.length} слоёв, ${variables.length} переменных, ${components.length} компонентов. Результат: design/ui-kit.json, src/shared/styles/tokens.css`,
);
