import React, { useEffect, useState } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUp,
  Building2,
  ChevronRight,
  Globe,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import Navbar from './components/Navbar';
import SchoolLogo from './components/SchoolLogo';
import StudentPortal from './pages/StudentPortal';
import AdminDashboard from './pages/AdminDashboard';
import AdminLoginPage from './pages/AdminLoginPage';
import {
  db,
  deleteStudentsFromMySQL,
  fetchDatabaseFromMySQL,
  importStudentsToMySQL,
  loadInitialDatabase,
  resetAllInMySQL,
  resetSubmissionInMySQL,
  saveStudentToMySQL,
  saveStudentsToMySQL,
  saveSubmissionToMySQL,
} from './utils/storage';
import Swal from 'sweetalert2';

const ADMIN_AUTH_KEY = 'nepernihon_admin_auth_v1';

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const [data, setData] = useState(() => loadInitialDatabase());
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => {
    try {
      return localStorage.getItem(ADMIN_AUTH_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [showScrollTop, setShowScrollTop] = useState(false);

  const currentPath = location.pathname.toLowerCase();
  const isAdminRoute =
    currentPath.startsWith('/masuk-adminlpk') || currentPath.startsWith('/admin');

  // Sync initial state from MySQL on mount
  useEffect(() => {
    fetchDatabaseFromMySQL().then((res) => {
      if (res && res.data) {
        setData(res.data);
      }
    });
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.pageYOffset > 350);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdminLogout = () => {
    try {
      localStorage.removeItem(ADMIN_AUTH_KEY);
      sessionStorage.removeItem('nepernihon_admin_tab_v1');
    } catch {
      // ignore
    }
    setIsAdminAuthenticated(false);
    navigate('/');
    scrollToTop();
  };

  const handleSaveMajors = (majors) => {
    db.saveMajors(majors);
    setData((prev) => ({ ...prev, majors }));
  };

  const handleSavePrograms = (programs) => {
    db.savePrograms(programs);
    setData((prev) => ({ ...prev, programs }));
  };

  const handleSaveLpks = (lpks) => {
    db.saveLpks(lpks);
    setData((prev) => ({ ...prev, lpks }));
  };

  const handleSaveStudents = async (students) => {
    const res = await saveStudentsToMySQL(students);
    if (!res?.success) {
      Swal.fire({
        icon: 'error',
        title: 'Gagal Menyimpan ke MySQL',
        text: res?.message || 'Perubahan data siswa gagal tersimpan ke database MySQL.',
        confirmButtonColor: '#dc2626',
      });
      return res;
    }
    setData((prev) => ({ ...prev, students }));
    return res;
  };

  const handleSaveSingleStudent = async (student) => {
    const res = await saveStudentToMySQL(student);
    if (!res?.success) {
      Swal.fire({
        icon: 'error',
        title: 'Gagal Menyimpan Siswa',
        text: res?.message || 'Data siswa gagal disimpan ke database MySQL.',
        confirmButtonColor: '#dc2626',
      });
      return res;
    }
    const saved = res.student || student;
    setData((prev) => {
      const exists = prev.students.some((s) => s.id === saved.id);
      const nextStudents = exists
        ? prev.students.map((s) => (s.id === saved.id ? saved : s))
        : [saved, ...prev.students];
      const nextSubmissions = prev.submissions.map((sub) =>
        sub.studentId === saved.id ? { ...sub, nis: saved.nis } : sub
      );
      localStorage.setItem('nepernihon_students_v1', JSON.stringify(nextStudents));
      localStorage.setItem('nepernihon_submissions_v1', JSON.stringify(nextSubmissions));
      return { ...prev, students: nextStudents, submissions: nextSubmissions };
    });
    return res;
  };

  const handleDeleteStudents = async (ids) => {
    const res = await deleteStudentsFromMySQL(ids);
    if (!res?.success) {
      Swal.fire({
        icon: 'error',
        title: 'Gagal Menghapus Siswa',
        text: res?.message || 'Data siswa gagal dihapus dari database MySQL.',
        confirmButtonColor: '#dc2626',
      });
      return res;
    }
    const idSet = new Set(ids);
    setData((prev) => {
      const nextStudents = prev.students.filter((s) => !idSet.has(s.id));
      const nextSubmissions = prev.submissions.filter((sub) => !idSet.has(sub.studentId));
      localStorage.setItem('nepernihon_students_v1', JSON.stringify(nextStudents));
      localStorage.setItem('nepernihon_submissions_v1', JSON.stringify(nextSubmissions));
      return { ...prev, students: nextStudents, submissions: nextSubmissions };
    });
    return res;
  };

  const handleImportStudents = async (newStudents) => {
    const res = await importStudentsToMySQL(newStudents);
    if (!res?.success) {
      Swal.fire({
        icon: 'error',
        title: 'Gagal Import Siswa ke MySQL',
        text: res?.message || 'Data import gagal disimpan ke database MySQL.',
        confirmButtonColor: '#dc2626',
      });
      return res;
    }
    const fresh = await fetchDatabaseFromMySQL();
    if (fresh?.success && fresh.data) {
      setData(fresh.data);
    } else {
      setData((prev) => {
        const nextStudents = [...newStudents, ...prev.students];
        localStorage.setItem('nepernihon_students_v1', JSON.stringify(nextStudents));
        return { ...prev, students: nextStudents };
      });
    }
    return res;
  };

  const handleSaveSettings = (settings) => {
    db.saveSettings(settings);
    setData((prev) => ({ ...prev, settings }));
  };

  const handleSaveSubmission = async (submission) => {
    const res = await saveSubmissionToMySQL(submission);
    if (res && res.success === false) {
      Swal.fire({
        icon: 'warning',
        title: 'Pilihan Terkunci',
        text: res.message || 'Pilihan peminatan telah terkunci dan tidak dapat diedit.',
        confirmButtonColor: '#0284c7',
      });
      return false;
    }
    setData((prev) => {
      const exists = prev.submissions.some((s) => s.id === submission.id);
      const nextSubmissions = exists
        ? prev.submissions.map((s) => (s.id === submission.id ? submission : s))
        : [submission, ...prev.submissions];
      return { ...prev, submissions: nextSubmissions };
    });
    return true;
  };

  const handleResetSubmission = async (submissionId) => {
    await resetSubmissionInMySQL(submissionId);
    setData((prev) => {
      const nextSubmissions = prev.submissions.filter((s) => s.id !== submissionId);
      return { ...prev, submissions: nextSubmissions };
    });
  };

  const handleResetDatabase = async () => {
    await resetAllInMySQL();
    const fresh = await fetchDatabaseFromMySQL();
    if (fresh && fresh.data) {
      setData(fresh.data);
    }
  };

  // 1. DEDICATED ADMIN PAGES
  if (isAdminRoute) {
    if (isAdminAuthenticated) {
      return (
        <AdminDashboard
          majors={data.majors}
          programs={data.programs}
          lpks={data.lpks}
          students={data.students}
          submissions={data.submissions}
          settings={data.settings}
          onSaveMajors={handleSaveMajors}
          onSavePrograms={handleSavePrograms}
          onSaveLpks={handleSaveLpks}
          onSaveStudents={handleSaveStudents}
          onSaveSingleStudent={handleSaveSingleStudent}
          onDeleteStudents={handleDeleteStudents}
          onImportStudents={handleImportStudents}
          onSaveSettings={handleSaveSettings}
          onResetSubmission={handleResetSubmission}
          onResetDatabase={handleResetDatabase}
          onLogout={handleAdminLogout}
        />
      );
    }
    return (
      <AdminLoginPage
        expectedPassword={data.settings.adminPassword}
        onLoginSuccess={() => {
          try {
            localStorage.setItem(ADMIN_AUTH_KEY, '1');
          } catch {
            // ignore
          }
          setIsAdminAuthenticated(true);
          fetchDatabaseFromMySQL().then((res) => {
            if (res && res.data) setData(res.data);
          });
          navigate('/masuk-adminlpk');
        }}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc]">
      {/* 1. DEDICATED STREAMLINED NAVBAR */}
      <Navbar
        isRegistrationOpen={data.settings.isRegistrationOpen}
        academicYear={data.settings.academicYear}
      />

      {/* 2. DIRECT SELECTION PORTAL FOR STUDENTS */}
      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <StudentPortal
                majors={data.majors}
                programs={data.programs}
                lpks={data.lpks}
                students={data.students}
                submissions={data.submissions}
                settings={data.settings}
                onSaveSubmission={handleSaveSubmission}
              />
            }
          />
          <Route
            path="/peminatan"
            element={
              <StudentPortal
                majors={data.majors}
                programs={data.programs}
                lpks={data.lpks}
                students={data.students}
                submissions={data.submissions}
                settings={data.settings}
                onSaveSubmission={handleSaveSubmission}
              />
            }
          />
          <Route
            path="/formulir"
            element={
              <StudentPortal
                majors={data.majors}
                programs={data.programs}
                lpks={data.lpks}
                students={data.students}
                submissions={data.submissions}
                settings={data.settings}
                onSaveSubmission={handleSaveSubmission}
              />
            }
          />
          <Route
            path="*"
            element={
              <StudentPortal
                majors={data.majors}
                programs={data.programs}
                lpks={data.lpks}
                students={data.students}
                submissions={data.submissions}
                settings={data.settings}
                onSaveSubmission={handleSaveSubmission}
              />
            }
          />
        </Routes>
      </main>

      {/* 3. MODERN CORPORATE FOOTER (SLATE NAVY) */}
      <footer className="footer-corporate no-print pt-10 sm:pt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-10">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-12">
            {/* Kolom 1: Logo & Profil Singkat */}
            <div className="space-y-4 lg:col-span-4">
              <div className="flex items-center gap-3">
                <SchoolLogo size="md" />
                <div>
                  <h5 className="text-base font-black text-white">
                    Neper<span className="text-amber-400">Nihon</span>
                  </h5>
                  <p className="text-xs text-sky-300 font-semibold">SMK Negeri 1 Cirebon</p>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-slate-400 pr-2" style={{ lineHeight: 1.7 }}>
                Program Pemagangan dan Penempatan Kerja Luar Negeri ke Jepang merupakan kerjasama resmi SMK Negeri 1 Cirebon bersama mitra Sending Organization (SO), Tokutei Ginou (TG), dan IM Japan untuk mencetak tenaga kerja profesional dan wirausahawan unggul berstandar global bagi <strong>siswa Kelas XII</strong>.
              </p>

              <div className="pt-1 text-[11px] text-slate-400">
                <span>NPSN: 20222166 • Akreditasi: A (Unggul)</span>
              </div>
            </div>

            {/* Kolom 2: Kontak Hubin / Sekretariat Penyaluran Jepang */}
            <div className="space-y-3 lg:col-span-3">
              <h6>Sekretariat Program</h6>
              <div className="contact-item">
                <MapPin className="h-4 w-4 shrink-0 text-sky-400 mr-2 mt-0.5" />
                <span>
                  Gedung Hubungan Industri (Hubin), SMK Negeri 1 Cirebon. Jl. Perjuangan By Pass, Sunyaragi, Kec. Kesambi, Kota Cirebon, Jawa Barat 45132
                </span>
              </div>
              <div className="contact-item">
                <Phone className="h-4 w-4 shrink-0 text-sky-400 mr-2 mt-0.5" />
                <span>(0231) 480202</span>
              </div>
            </div>

            {/* Kolom 3: Kontak & Informasi Sekolah */}
            <div className="space-y-3 lg:col-span-3">
              <h6>Informasi & Kontak</h6>
              <div className="contact-item">
                <Building2 className="h-4 w-4 shrink-0 text-sky-400 mr-2 mt-0.5" />
                <span>Kampus Utama SMK Negeri 1 Cirebon</span>
              </div>
              <div className="contact-item">
                <Mail className="h-4 w-4 shrink-0 text-sky-400 mr-2 mt-0.5" />
                <span>info@smkn1-cirebon.sch.id</span>
              </div>
              <div className="contact-item">
                <Globe className="h-4 w-4 shrink-0 text-sky-400 mr-2 mt-0.5" />
                <a href="https://smkn1-cirebon.sch.id" target="_blank" rel="noreferrer">
                  https://smkn1-cirebon.sch.id
                </a>
              </div>
            </div>

            {/* Kolom 4: Navigasi Tautan Cepat */}
            <div className="space-y-3 lg:col-span-2">
              <h6>Tautan Cepat</h6>
              <ul className="space-y-2 text-xs">
                <li>
                  <button
                    type="button"
                    onClick={scrollToTop}
                    className="flex items-center gap-1 text-amber-400 hover:text-amber-300 font-semibold transition text-left cursor-pointer"
                  >
                    <ChevronRight className="h-3 w-3 text-amber-400" />
                    <span>Formulir Siswa Kelas XII</span>
                  </button>
                </li>
                <li>
                  <a
                    href="https://smkn1-cirebon.sch.id"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-slate-400 hover:text-sky-300 transition text-left cursor-pointer"
                  >
                    <ChevronRight className="h-3 w-3 text-sky-400" />
                    <span>Website SMKN 1 Cirebon</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Sub-footer Copyright */}
        <div className="footer-bottom">
          <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-2 px-4 sm:px-6 lg:px-8 text-center sm:text-left">
            <div>
              Hak Cipta © 2026 <strong>SMK Negeri 1 Cirebon</strong>. Seluruh Hak Dilindungi.
            </div>
            <div className="text-xs text-slate-500">
              NeperNihon — Portal Sistem Pendataan Peminatan Magang & Kerja Jepang Siswa Kelas XII
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Scroll To Top Button */}
      {showScrollTop && (
        <button
          id="btnScrollTop"
          onClick={scrollToTop}
          title="Kembali ke atas"
          aria-label="Kembali ke atas"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
