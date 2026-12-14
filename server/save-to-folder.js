// Optional feature: besides saving to MySQL, the Notepad, Code Editor and chats can also
// write a copy of what you saved into a folder on THIS computer (the one running the server).
// The folder is the "Save location" the user picks in the app.

import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

// The default "Save location": MySQL only, no folder copy.
export const DEFAULT_LOCATION = 'MySQL Cloud (campspace_db)';

// Turn the "Save location" text into a real folder, or null when it means "MySQL only".
function folderFor(location) {
  if (!location || location.startsWith('MySQL')) return null;
  if (location.startsWith('Desktop/'))
    return path.join(
      os.homedir(),
      'Desktop',
      location.slice('Desktop/'.length),
    );
  if (location.startsWith('Documents/'))
    return path.join(
      os.homedir(),
      'Documents',
      location.slice('Documents/'.length),
    );
  return location; // a full folder path typed by the user, e.g. D:\College\Code
}

// Write (or append to) a file inside the chosen folder. Returns true if a file was written.
export async function saveCopyToFolder(
  location,
  fileName,
  text,
  { append = false } = {},
) {
  const folder = folderFor(location);
  if (!folder) return false;
  try {
    await fs.mkdir(folder, { recursive: true });
    const file = path.join(folder, fileName.replace(/[^\w.-]/g, '_')); // no slashes in the name
    if (append) await fs.appendFile(file, text + '\n', 'utf8');
    else await fs.writeFile(file, text, 'utf8');
    return true;
  } catch {
    return false; // saving to MySQL already worked, so a folder problem is not an error
  }
}
