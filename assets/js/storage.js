// localStorage can be missing or throw (private mode), so every access is guarded.
const KEYS = { view: 'pune-pg:view-2', marks: 'pune-pg:marks', office: 'pune-pg:office' };

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The page still works; the choice just will not survive a reload.
  }
}

export const loadView = () => read(KEYS.view) ?? {};
export const saveView = (view) => write(KEYS.view, view);

// Marks map a PG id to 'fav' (shortlisted) or 'hide' (hidden).
export const loadMarks = () => read(KEYS.marks) ?? {};
export const saveMarks = (marks) => write(KEYS.marks, marks);

export function loadOffice() {
  const office = read(KEYS.office);
  return office && Number.isFinite(office.lat) && Number.isFinite(office.lng) ? office : null;
}
export const saveOffice = (office) => write(KEYS.office, office);
