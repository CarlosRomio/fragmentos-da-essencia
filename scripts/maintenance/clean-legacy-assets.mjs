import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const obsoleteFiles = [
    'public/assets/environment/fragmentos_adventurer.glb'
];

let removed = 0;
for (const relativePath of obsoleteFiles) {
    const target = path.join(root, relativePath);
    if (!fs.existsSync(target)) {
        console.log(`✓ Ausente: ${relativePath}`);
        continue;
    }

    fs.rmSync(target, { force: true });
    console.log(`✓ Removido asset legado: ${relativePath}`);
    removed++;
}

console.log(removed
    ? `Limpeza concluída: ${removed} arquivo(s) legado(s) removido(s).`
    : 'Nenhum arquivo legado precisava ser removido.');
