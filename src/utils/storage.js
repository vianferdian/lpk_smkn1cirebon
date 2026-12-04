import {
  DEFAULT_LPKS,
  DEFAULT_MAJORS,
  DEFAULT_PROGRAMS,
  DEFAULT_SETTINGS,
  DEFAULT_STUDENTS,
  DEFAULT_SUBMISSIONS,
} from '../data/seedData';

const STORAGE_KEYS = {
  majors: 'nepernihon_majors_v1',
  programs: 'nepernihon_programs_v1',
  lpks: 'nepernihon_lpks_v1',
  students: 'nepernihon_students_v1',
  submissions: 'nepernihon_submissions_v1',
  settings: 'nepernihon_settings_v1',
};

// Automatically resolves API endpoint for Vite dev proxy, aaPanel root domain, and Laragon subfolder
function resolveApiBaseUrl() {
  if (typeof window === 'undefined') return '/api/index.php';
  if (window.location.pathname.startsWith('/lpk/')) {
    return '/lpk/api/index.php';
  }
  return '/api/index.php';
}

export const API_BASE_URL = resolveApiBaseUrl();

function readCollection(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return structuredClone(fallback);
    }
    return JSON.parse(raw);
  } catch {
    return structuredClone(fallback);
  }
}

function writeCollection(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
  return data;
}

export function loadInitialDatabase() {
  return {
    majors: readCollection(STORAGE_KEYS.majors, DEFAULT_MAJORS),
    programs: readCollection(STORAGE_KEYS.programs, DEFAULT_PROGRAMS),
    lpks: readCollection(STORAGE_KEYS.lpks, DEFAULT_LPKS),
    students: readCollection(STORAGE_KEYS.students, DEFAULT_STUDENTS),
    submissions: readCollection(STORAGE_KEYS.submissions, DEFAULT_SUBMISSIONS),
    settings: readCollection(STORAGE_KEYS.settings, DEFAULT_SETTINGS),
  };
}

async function postApi(action, payload = {}) {
  try {
    const res = await fetch(`${API_BASE_URL}?action=${encodeURIComponent(action)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify(payload),
    });

    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      return {
        success: false,
        message: `Respon server tidak valid (HTTP ${res.status}). Pastikan API PHP & MySQL aktif di ${API_BASE_URL}.`,
      };
    }

    if (!res.ok || !json?.success) {
      return {
        success: false,
        message: json?.message || json?.error || `Gagal menghubungi server (HTTP ${res.status}).`,
        ...json,
      };
    }

    return json;
  } catch (err) {
    return {
      success: false,
      offline: true,
      message: `Gagal terhubung ke database MySQL (${err.message}). Pastikan layanan Apache/Nginx & MySQL aktif.`,
    };
  }
}

// -----------------------------------------------------------------
// ASYNC MYSQL API SERVICE
// -----------------------------------------------------------------

export async function fetchDatabaseFromMySQL() {
  try {
    const res = await fetch(`${API_BASE_URL}?action=get_data&_t=${Date.now()}`, {
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);
    const json = await res.json();
    if (json.success && json.data) {
      writeCollection(STORAGE_KEYS.majors, json.data.majors);
      writeCollection(STORAGE_KEYS.programs, json.data.programs);
      writeCollection(STORAGE_KEYS.lpks, json.data.lpks);
      writeCollection(STORAGE_KEYS.students, json.data.students);
      writeCollection(STORAGE_KEYS.submissions, json.data.submissions);
      writeCollection(STORAGE_KEYS.settings, json.data.settings);
      return { success: true, data: json.data, source: 'mysql' };
    }
  } catch (err) {
    console.warn('[NeperNihon] MySQL backend connection note:', err.message);
  }
  return { success: false, data: loadInitialDatabase(), source: 'cache' };
}

export async function saveSubmissionToMySQL(submission) {
  const json = await postApi('save_submission', submission);
  if (!json.success) return json;

  const saved = json.submission || submission;
  writeCollection(STORAGE_KEYS.submissions, [
    saved,
    ...readCollection(STORAGE_KEYS.submissions, []).filter((s) => s.id !== saved.id),
  ]);
  return { success: true, submission: saved, message: json.message };
}

export async function resetSubmissionInMySQL(submissionId) {
  const json = await postApi('reset_submission', { submissionId });
  if (json.success) {
    const current = readCollection(STORAGE_KEYS.submissions, []);
    writeCollection(
      STORAGE_KEYS.submissions,
      current.filter((s) => s.id !== submissionId)
    );
  }
  return json;
}

export async function saveStudentToMySQL(student) {
  return postApi('save_student', { student });
}

export async function deleteStudentsFromMySQL(ids) {
  return postApi('delete_students', { ids });
}

export async function importStudentsToMySQL(students) {
  return postApi('import_students', { students });
}

export async function saveStudentsToMySQL(students) {
  const json = await postApi('save_students', { students });
  if (json.success) {
    writeCollection(STORAGE_KEYS.students, students);
  }
  return json;
}

export async function saveLpksToMySQL(lpks) {
  const json = await postApi('save_lpks', { lpks });
  if (json.success) {
    writeCollection(STORAGE_KEYS.lpks, lpks);
  }
  return json;
}

export async function saveProgramsToMySQL(programs) {
  const json = await postApi('save_programs', { programs });
  if (json.success) {
    writeCollection(STORAGE_KEYS.programs, programs);
  }
  return json;
}

export async function saveMajorsToMySQL(majors) {
  const json = await postApi('save_majors', { majors });
  if (json.success) {
    writeCollection(STORAGE_KEYS.majors, majors);
  }
  return json;
}

export async function saveSettingsToMySQL(settings) {
  const json = await postApi('save_settings', { settings });
  if (json.success) {
    writeCollection(STORAGE_KEYS.settings, settings);
  }
  return json;
}

export async function resetAllInMySQL() {
  const json = await postApi('reset_database');
  if (json.success) {
    writeCollection(STORAGE_KEYS.majors, DEFAULT_MAJORS);
    writeCollection(STORAGE_KEYS.programs, DEFAULT_PROGRAMS);
    writeCollection(STORAGE_KEYS.lpks, DEFAULT_LPKS);
    writeCollection(STORAGE_KEYS.students, DEFAULT_STUDENTS);
    writeCollection(STORAGE_KEYS.submissions, DEFAULT_SUBMISSIONS);
    writeCollection(STORAGE_KEYS.settings, DEFAULT_SETTINGS);
  }
  return json;
}

export const db = {
  saveMajors: (data) => {
    saveMajorsToMySQL(data);
    return writeCollection(STORAGE_KEYS.majors, data);
  },
  savePrograms: (data) => {
    saveProgramsToMySQL(data);
    return writeCollection(STORAGE_KEYS.programs, data);
  },
  saveLpks: (data) => {
    saveLpksToMySQL(data);
    return writeCollection(STORAGE_KEYS.lpks, data);
  },
  saveStudents: (data) => {
    saveStudentsToMySQL(data);
    return writeCollection(STORAGE_KEYS.students, data);
  },
  saveSubmissions: (data) => writeCollection(STORAGE_KEYS.submissions, data),
  saveSettings: (data) => {
    saveSettingsToMySQL(data);
    return writeCollection(STORAGE_KEYS.settings, data);
  },
  resetAll: () => {
    resetAllInMySQL();
    return loadInitialDatabase();
  },
};

export function generateReferenceCode(nis) {
  const year = new Date().getFullYear();
  const suffix = String(nis).slice(-4).padStart(4, '0');
  const rand = Math.floor(10 + Math.random() * 90);
  return `NN-${year}-${suffix}${rand}`;
}

export function formatDateTimeID(isoString) {
  if (!isoString) return '-';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}
