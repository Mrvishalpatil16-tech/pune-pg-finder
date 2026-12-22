// localStorage can be missing or throw (private mode), so every access is guarded.
const VIEW_KEY = 'pune-pg:view';
const MARKS_KEY = 'pune-pg:marks';

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || {};
  } catch {
    return {};
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The page still works; the choice just will not survive a reload.
  }
}

export const loadView = () => read(VIEW_KEY);
export const saveView = (view) => write(VIEW_KEY, view);

// Marks map a PG id to 'fav' (shortlisted) or 'hide' (hidden).
export const loadMarks = () => read(MARKS_KEY);
export const saveMarks = (marks) => write(MARKS_KEY, marks);
