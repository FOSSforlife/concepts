import { readdir, readFile, stat } from 'fs/promises';
import {
  getEntries,
  Item,
  ItemMetadata,
  ItemMetadataEntries,
} from '../controllers/file';
import fm, { FrontMatterResult } from 'front-matter';
import { join } from 'path';

type FileContent = { fileName: string; content: string };

const allowedFileTypesObsidian = ['md'];
const allowedFileTypes = ['json', 'json5', 'md', 'yaml', 'yml'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

async function* loadFiles(directory: string): AsyncGenerator<FileContent> {
  const files = await readdir(directory, {
    recursive: true,
    withFileTypes: true,
  });

  for (const file of files) {
    if (
      file.isFile() &&
      allowedFileTypes.includes(file.name.split('.').pop() ?? '')
    ) {
      const filePath = join(directory, file.name);
      const stats = await stat(filePath);

      if (stats.size > MAX_FILE_SIZE) {
        console.warn(`Skipping large file: ${file.name} (${stats.size} bytes)`);
        continue;
      }

      try {
        const content = await readFile(filePath, 'utf-8');
        yield { fileName: file.name, content };
      } catch (err) {
        console.error(`Error reading file ${file.name}:`, err);
      }
    }
  }
}

export async function getMarkdownFiles(dir: string): Promise<Array<Item>> {
  const result = new Array<Item>();
  for await (const { fileName, content } of loadFiles(dir)) {
    const { attributes, body } = fm<ItemMetadata>(content);
    result.push({
      data: [...getEntries(attributes), ['file.name', fileName]], // TODO: computed fields
      notes: {
        raw: body,
        // sections: parseIntoSections(body), // import from ej-markdown
      },
    });
  }
  return result;
}
