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

// API Endpoint configuration for Laragon MySQL Backend
export const API_BASE_URL = window.location.port === '5173'
  ? 'http://localhost/lpk/api/index.php'
  : '/lpk/api/index.php';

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
    // ignore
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

// -----------------------------------------------------------------
// ASYNC MYSQL API SERVICE
// -----------------------------------------------------------------

export async function fetchDatabaseFromMySQL() {
  try {
    const res = await fetch(`${API_BASE_URL}?action=get_data`);
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);
    const json = await res.json();
    if (json.success && json.data) {
      // Sync local cache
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
  writeCollection(STORAGE_KEYS.submissions, [
    submission,
    ...readCollection(STORAGE_KEYS.submissions, []).filter((s) => s.id !== submission.id),
  ]);

  try {
    const res = await fetch(`${API_BASE_URL}?action=save_submission`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(submission),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      return {
        success: false,
        message: json.message || 'Gagal menyimpan peminatan ke database MySQL.',
      };
    }
    return { success: true, submission: json.submission, message: json.message };
  } catch (err) {
    console.warn('[NeperNihon] Gagal simpan ke MySQL:', err.message);
    return { success: true, submission, offline: true };
  }
}

export async function resetSubmissionInMySQL(submissionId) {
  const current = readCollection(STORAGE_KEYS.submissions, []);
  writeCollection(
    STORAGE_KEYS.submissions,
    current.filter((s) => s.id !== submissionId)
  );

  try {
    const res = await fetch(`${API_BASE_URL}?action=reset_submission`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ submissionId }),
    });
    return await res.json();
  } catch (err) {
    console.warn('[NeperNihon] Gagal reset di MySQL:', err.message);
    return { success: true, offline: true };
  }
}

export async function saveStudentsToMySQL(students) {
  writeCollection(STORAGE_KEYS.students, students);
  try {
    const res = await fetch(`${API_BASE_URL}?action=save_students`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ students }),
    });
    return await res.json();
  } catch (err) {
    console.warn('[NeperNihon] Gagal simpan siswa ke MySQL:', err.message);
    return { success: true, offline: true };
  }
}

export async function saveLpksToMySQL(lpks) {
  writeCollection(STORAGE_KEYS.lpks, lpks);
  try {
    const res = await fetch(`${API_BASE_URL}?action=save_lpks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lpks }),
    });
    return await res.json();
  } catch {
    return { success: true, offline: true };
  }
}

export async function saveProgramsToMySQL(programs) {
  writeCollection(STORAGE_KEYS.programs, programs);
  try {
    const res = await fetch(`${API_BASE_URL}?action=save_programs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ programs }),
    });
    return await res.json();
  } catch {
    return { success: true, offline: true };
  }
}

export async function saveMajorsToMySQL(majors) {
  writeCollection(STORAGE_KEYS.majors, majors);
  try {
    const res = await fetch(`${API_BASE_URL}?action=save_majors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ majors }),
    });
    return await res.json();
  } catch {
    return { success: true, offline: true };
  }
}

export async function saveSettingsToMySQL(settings) {
  writeCollection(STORAGE_KEYS.settings, settings);
  try {
    const res = await fetch(`${API_BASE_URL}?action=save_settings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings }),
    });
    return await res.json();
  } catch {
    return { success: true, offline: true };
  }
}

export async function resetAllInMySQL() {
  writeCollection(STORAGE_KEYS.majors, DEFAULT_MAJORS);
  writeCollection(STORAGE_KEYS.programs, DEFAULT_PROGRAMS);
  writeCollection(STORAGE_KEYS.lpks, DEFAULT_LPKS);
  writeCollection(STORAGE_KEYS.students, DEFAULT_STUDENTS);
  writeCollection(STORAGE_KEYS.submissions, DEFAULT_SUBMISSIONS);
  writeCollection(STORAGE_KEYS.settings, DEFAULT_SETTINGS);

  try {
    const res = await fetch(`${API_BASE_URL}?action=reset_database`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    return await res.json();
  } catch {
    return { success: true, offline: true };
  }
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
