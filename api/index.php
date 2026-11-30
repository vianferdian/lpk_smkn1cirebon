<?php
// api/index.php
require_once __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = $_GET['action'] ?? '';

// Helper to read JSON request body
function getJsonInput() {
    $raw = file_get_contents('php://input');
    if (!$raw) return [];
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

try {
    // -------------------------------------------------------------
    // GET ALL DATA
    // -------------------------------------------------------------
    if ($action === 'get_data' || ($action === '' && $method === 'GET')) {
        // Majors
        $majors = $pdo->query("SELECT * FROM majors ORDER BY code ASC")->fetchAll();

        // Programs
        $progsRaw = $pdo->query("SELECT * FROM programs ORDER BY id ASC")->fetchAll();
        $programs = array_map(function($p) {
            $p['highlights'] = json_decode($p['highlights'] ?? '[]', true) ?: [];
            return $p;
        }, $progsRaw);

        // LPKs
        $lpksRaw = $pdo->query("SELECT * FROM lpks ORDER BY name ASC")->fetchAll();
        $lpks = array_map(function($l) {
            $l['quota'] = (int)$l['quota'];
            $l['isActive'] = (bool)$l['isActive'];
            return $l;
        }, $lpksRaw);

        // Students
        $students = $pdo->query("SELECT * FROM students ORDER BY className ASC, name ASC")->fetchAll();

        // Submissions
        $submissions = $pdo->query("SELECT * FROM submissions ORDER BY submittedAt DESC")->fetchAll();

        // Settings
        $settingsRaw = $pdo->query("SELECT setting_key, setting_value FROM settings")->fetchAll();
        $settings = [];
        foreach ($settingsRaw as $row) {
            $val = $row['setting_value'];
            if ($row['setting_key'] === 'isRegistrationOpen' || $row['setting_key'] === 'allowStudentEdit') {
                $val = ($val === '1' || $val === 'true' || $val === 1 || $val === true);
            }
            $settings[$row['setting_key']] = $val;
        }

        // Defaults if missing
        if (!isset($settings['isRegistrationOpen'])) $settings['isRegistrationOpen'] = true;
        if (!isset($settings['allowStudentEdit'])) $settings['allowStudentEdit'] = false;
        if (!isset($settings['academicYear'])) $settings['academicYear'] = '2026/2027';
        if (!isset($settings['adminPassword'])) $settings['adminPassword'] = 'admin123';

        echo json_encode([
            'success' => true,
            'source' => 'mysql',
            'data' => [
                'majors' => $majors,
                'programs' => $programs,
                'lpks' => $lpks,
                'students' => $students,
                'submissions' => $submissions,
                'settings' => $settings,
            ]
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    // -------------------------------------------------------------
    // POST / SUBMISSIONS (SAVE & LOCK)
    // -------------------------------------------------------------
    if ($action === 'save_submission' && $method === 'POST') {
        $body = getJsonInput();
        $nis = trim($body['nis'] ?? '');
        $studentId = trim($body['studentId'] ?? '');
        $programId = trim($body['programId'] ?? '');
        $lpkId = trim($body['lpkId'] ?? '');
        $referenceCode = trim($body['referenceCode'] ?? '');
        $now = date('c');

        if (!$nis || !$programId || !$lpkId) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'NIS, Jalur Program, dan LPK harus diisi.']);
            exit;
        }

        // STRICT LOCK CHECK: Check if NIS or studentId has already submitted
        $checkStmt = $pdo->prepare("SELECT id, referenceCode FROM submissions WHERE nis = :nis OR studentId = :studentId LIMIT 1");
        $checkStmt->execute(['nis' => $nis, 'studentId' => $studentId]);
        $existing = $checkStmt->fetch();

        if ($existing) {
            http_response_code(403);
            echo json_encode([
                'success' => false,
                'message' => 'Pilihan peminatan Anda telah tersimpan dan telah dikunci secara permanen. Siswa tidak dapat mengedit pilihan sendiri. Silakan hubungi Koordinator Program Jepang SMKN 1 Cirebon jika terdapat kendala.',
                'referenceCode' => $existing['referenceCode']
            ]);
            exit;
        }

        // Check if student exists
        $stuStmt = $pdo->prepare("SELECT id, nis FROM students WHERE nis = :nis LIMIT 1");
        $stuStmt->execute(['nis' => $nis]);
        $student = $stuStmt->fetch();
        if (!$student) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'NIS tidak ditemukan di database siswa.']);
            exit;
        }

        $id = $body['id'] ?? ('sub-' . round(microtime(true) * 1000));
        if (!$referenceCode) {
            $year = date('Y');
            $suffix = substr($nis, -4);
            $referenceCode = "NN-{$year}-{$suffix}" . rand(10, 99);
        }

        $insertStmt = $pdo->prepare("
            INSERT INTO submissions (id, referenceCode, studentId, nis, programId, lpkId, agreedAt, submittedAt, updatedAt)
            VALUES (:id, :referenceCode, :studentId, :nis, :programId, :lpkId, :agreedAt, :submittedAt, :updatedAt)
        ");
        $insertStmt->execute([
            'id' => $id,
            'referenceCode' => $referenceCode,
            'studentId' => $student['id'],
            'nis' => $student['nis'],
            'programId' => $programId,
            'lpkId' => $lpkId,
            'agreedAt' => $body['agreedAt'] ?? $now,
            'submittedAt' => $body['submittedAt'] ?? $now,
            'updatedAt' => $body['updatedAt'] ?? $now,
        ]);

        echo json_encode([
            'success' => true,
            'message' => 'Pilihan peminatan berhasil disimpan dan dikunci di database MySQL.',
            'submission' => [
                'id' => $id,
                'referenceCode' => $referenceCode,
                'studentId' => $student['id'],
                'nis' => $student['nis'],
                'programId' => $programId,
                'lpkId' => $lpkId,
                'agreedAt' => $body['agreedAt'] ?? $now,
                'submittedAt' => $body['submittedAt'] ?? $now,
                'updatedAt' => $body['updatedAt'] ?? $now,
            ]
        ]);
        exit;
    }

    // -------------------------------------------------------------
    // RESET SUBMISSION (ADMIN ONLY)
    // -------------------------------------------------------------
    if ($action === 'reset_submission' && $method === 'POST') {
        $body = getJsonInput();
        $submissionId = $body['submissionId'] ?? $body['id'] ?? '';
        if (!$submissionId) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'ID peminatan tidak valid.']);
            exit;
        }

        $stmt = $pdo->prepare("DELETE FROM submissions WHERE id = :id");
        $stmt->execute(['id' => $submissionId]);

        echo json_encode(['success' => true, 'message' => 'Pilihan siswa berhasil direset.']);
        exit;
    }

    // -------------------------------------------------------------
    // SAVE ALL STUDENTS (BULK IMPORT / UPDATE)
    // -------------------------------------------------------------
    if ($action === 'save_students' && $method === 'POST') {
        $body = getJsonInput();
        $students = $body['students'] ?? $body;
        if (!is_array($students)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Format data siswa tidak valid.']);
            exit;
        }

        $pdo->beginTransaction();
        $upsert = $pdo->prepare("
            INSERT INTO students (id, nis, name, className, majorCode, status)
            VALUES (:id, :nis, :name, :className, :majorCode, :status)
            ON DUPLICATE KEY UPDATE
                name = VALUES(name),
                className = VALUES(className),
                majorCode = VALUES(majorCode),
                status = VALUES(status)
        ");

        foreach ($students as $s) {
            if (empty($s['nis'])) continue;
            $id = !empty($s['id']) ? $s['id'] : ('stu-' . round(microtime(true) * 1000) . '-' . rand(100, 999));
            $upsert->execute([
                'id' => $id,
                'nis' => trim($s['nis']),
                'name' => trim($s['name'] ?? ''),
                'className' => trim($s['className'] ?? ''),
                'majorCode' => trim($s['majorCode'] ?? ''),
                'status' => trim($s['status'] ?? 'aktif'),
            ]);
        }
        $pdo->commit();

        echo json_encode(['success' => true, 'message' => 'Data siswa berhasil disimpan ke MySQL.']);
        exit;
    }

    // -------------------------------------------------------------
    // SAVE LPKS
    // -------------------------------------------------------------
    if ($action === 'save_lpks' && $method === 'POST') {
        $body = getJsonInput();
        $lpks = $body['lpks'] ?? $body;
        if (!is_array($lpks)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Data LPK tidak valid.']);
            exit;
        }

        $pdo->beginTransaction();
        $pdo->exec("DELETE FROM lpks");
        $ins = $pdo->prepare("
            INSERT INTO lpks (id, name, programId, city, industry, quota, isActive, notes)
            VALUES (:id, :name, :programId, :city, :industry, :quota, :isActive, :notes)
        ");
        foreach ($lpks as $l) {
            $ins->execute([
                'id' => $l['id'],
                'name' => $l['name'],
                'programId' => $l['programId'],
                'city' => $l['city'] ?? '',
                'industry' => $l['industry'] ?? '',
                'quota' => (int)($l['quota'] ?? 0),
                'isActive' => !empty($l['isActive']) ? 1 : 0,
                'notes' => $l['notes'] ?? '',
            ]);
        }
        $pdo->commit();

        echo json_encode(['success' => true, 'message' => 'Data LPK berhasil diperbarui di MySQL.']);
        exit;
    }

    // -------------------------------------------------------------
    // SAVE PROGRAMS
    // -------------------------------------------------------------
    if ($action === 'save_programs' && $method === 'POST') {
        $body = getJsonInput();
        $programs = $body['programs'] ?? $body;
        if (!is_array($programs)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Data program tidak valid.']);
            exit;
        }

        $pdo->beginTransaction();
        $pdo->exec("DELETE FROM programs");
        $ins = $pdo->prepare("
            INSERT INTO programs (id, code, name, shortLabel, japaneseTerm, description, highlights)
            VALUES (:id, :code, :name, :shortLabel, :japaneseTerm, :description, :highlights)
        ");
        foreach ($programs as $p) {
            $ins->execute([
                'id' => $p['id'],
                'code' => $p['code'] ?? $p['id'],
                'name' => $p['name'],
                'shortLabel' => $p['shortLabel'] ?? '',
                'japaneseTerm' => $p['japaneseTerm'] ?? '',
                'description' => $p['description'] ?? '',
                'highlights' => json_encode($p['highlights'] ?? []),
            ]);
        }
        $pdo->commit();

        echo json_encode(['success' => true, 'message' => 'Data jalur program berhasil diperbarui di MySQL.']);
        exit;
    }

    // -------------------------------------------------------------
    // SAVE MAJORS
    // -------------------------------------------------------------
    if ($action === 'save_majors' && $method === 'POST') {
        $body = getJsonInput();
        $majors = $body['majors'] ?? $body;
        if (!is_array($majors)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Data jurusan tidak valid.']);
            exit;
        }

        $pdo->beginTransaction();
        $pdo->exec("DELETE FROM majors");
        $ins = $pdo->prepare("INSERT INTO majors (id, code, name) VALUES (:id, :code, :name)");
        foreach ($majors as $m) {
            $ins->execute([
                'id' => $m['id'],
                'code' => $m['code'],
                'name' => $m['name'],
            ]);
        }
        $pdo->commit();

        echo json_encode(['success' => true, 'message' => 'Data jurusan berhasil diperbarui di MySQL.']);
        exit;
    }

    // -------------------------------------------------------------
    // SAVE SETTINGS
    // -------------------------------------------------------------
    if ($action === 'save_settings' && $method === 'POST') {
        $body = getJsonInput();
        $settings = $body['settings'] ?? $body;

        $pdo->beginTransaction();
        $upsert = $pdo->prepare("
            INSERT INTO settings (setting_key, setting_value)
            VALUES (:k, :v)
            ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)
        ");
        foreach ($settings as $k => $v) {
            $val = is_bool($v) ? ($v ? '1' : '0') : (string)$v;
            $upsert->execute(['k' => $k, 'v' => $val]);
        }
        $pdo->commit();

        echo json_encode(['success' => true, 'message' => 'Pengaturan sistem berhasil disimpan di MySQL.']);
        exit;
    }

    // -------------------------------------------------------------
    // RESET ALL TO DEFAULT SEED
    // -------------------------------------------------------------
    if ($action === 'reset_database' && $method === 'POST') {
        $pdo->beginTransaction();
        $pdo->exec("DELETE FROM submissions");
        $pdo->exec("DELETE FROM students");
        $pdo->exec("DELETE FROM lpks");
        $pdo->exec("DELETE FROM programs");
        $pdo->exec("DELETE FROM majors");
        $pdo->exec("DELETE FROM settings");
        $pdo->commit();

        // Re-run seed by calling db.php
        require __DIR__ . '/db.php';

        echo json_encode(['success' => true, 'message' => 'Database MySQL berhasil direset ke data default awal SMKN 1 Cirebon.']);
        exit;
    }

    // Unknown action
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Action tidak dikenali.']);
} catch (Exception $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
