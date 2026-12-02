// Every report the app downloads (PDF, Excel, CSV, text) is saved to
//   <folder chosen during installation>\Attendance Report\<dd-mm-yyyy>\<file name>
// "Attendance Report" is made when the app starts; a date folder is made once, at the first download of that day, and reused.
// The setup wizard writes the choice (build/installer.nsh). Without a choice, the Desktop is used.
const fs = require('fs');
const path = require('path');

const FOLDER = 'Attendance Report';
const two = (n) => String(n).padStart(2, '0');
const dayName = (d) => `${two(d.getDate())}-${two(d.getMonth() + 1)}-${d.getFullYear()}`;

/** "name.pdf", then "name (2).pdf" ... : a downloaded report never overwrites an earlier one */
function freeName(dir, name, taken) {
  const ext = path.extname(name);
  const base = name.slice(0, name.length - ext.length);
  let full = path.join(dir, name);
  for (let i = 2; fs.existsSync(full) || taken.has(full); i++) full = path.join(dir, `${base} (${i})${ext}`);
  return full;
}

/** The folder typed / picked in the setup wizard (UTF-16 text file), or null */
function chosenFolder(appData) {
  try {
    const text = fs.readFileSync(path.join(appData, 'CVP Attendance Reports', 'report-folder.txt'), 'utf16le').replace(/^\uFEFF/, '').trim();
    return text && path.isAbsolute(text) ? text : null;
  } catch { return null; }
}

function setupReportFolder({ app, session, shell, Notification }, desktopDir, appDataDir) {
  // "desktop" follows Windows, also when the Desktop is moved to OneDrive
  const fallback = path.join(desktopDir || app.getPath('desktop'), FOLDER);
  const chosen = chosenFolder(appDataDir || app.getPath('appData'));
  // "Attendance Report" inside the chosen folder (or the chosen folder itself when it already has that name)
  const wanted = !chosen ? fallback : path.basename(chosen).toLowerCase() === FOLDER.toLowerCase() ? chosen : path.join(chosen, FOLDER);
  const make = (dir) => { try { fs.mkdirSync(dir, { recursive: true }); return true; } catch { return false; } };
  const root = make(wanted) ? wanted : fallback;   // made now, so it is visible as soon as the app is opened
  make(root);

  const taken = new Set();   // names of downloads still running
  session.on('will-download', (_event, item) => {
    const day = dayName(new Date());
    let dir = path.join(root, day);   // an existing date folder is used again
    if (!make(dir)) {                 // e.g. a USB drive or network folder that is not there now
      dir = path.join(fallback, day);
      if (!make(dir)) return;         // Windows asks where to save
    }
    const full = freeName(dir, item.getFilename() || 'report', taken);
    taken.add(full);
    item.setSavePath(full);
    item.once('done', (_e, state) => {
      taken.delete(full);
      if (!Notification || !Notification.isSupported()) return;
      const ok = state === 'completed';
      const note = new Notification({
        title: ok ? 'Report saved' : 'Report could not be saved',
        body: ok ? full : path.basename(full),
      });
      if (ok) note.on('click', () => shell.showItemInFolder(full));
      note.show();
    });
  });
  return root;
}

module.exports = { setupReportFolder, FOLDER };
