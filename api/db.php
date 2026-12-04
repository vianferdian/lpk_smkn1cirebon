<?php
// api/db.php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: 0');

if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Default local Laragon credentials
$host = '127.0.0.1';
$port = 3306;
$dbName = 'lpk_jepang_smkn1';
$user = 'root';
$pass = '';

// Optional production override (e.g. for aaPanel) so git pull doesn't overwrite server credentials
if (file_exists(__DIR__ . '/config.php')) {
    require __DIR__ . '/config.php';
}

try {
    $pdoOptions = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ];

    // 1. Connect directly to the target database first (compatible with aaPanel MySQL users)
    try {
        $pdo = new PDO("mysql:host=$host;port=$port;dbname=$dbName;charset=utf8mb4", $user, $pass, $pdoOptions);
    } catch (PDOException $connectEx) {
        // Error 1049 = Unknown database -> try creating it (for local Laragon/root setup)
        if ((int)$connectEx->getCode() === 1049 || str_contains($connectEx->getMessage(), '1049')) {
            $pdoRoot = new PDO("mysql:host=$host;port=$port;charset=utf8mb4", $user, $pass, $pdoOptions);
            $pdoRoot->exec("CREATE DATABASE IF NOT EXISTS `$dbName` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;");
            $pdo = new PDO("mysql:host=$host;port=$port;dbname=$dbName;charset=utf8mb4", $user, $pass, $pdoOptions);
        } else {
            throw $connectEx;
        }
    }

    // 2. Ensure tables exist
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS majors (
            id VARCHAR(50) PRIMARY KEY,
            code VARCHAR(20) NOT NULL,
            name VARCHAR(255) NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

        CREATE TABLE IF NOT EXISTS programs (
            id VARCHAR(50) PRIMARY KEY,
            code VARCHAR(50) NOT NULL,
            name VARCHAR(255) NOT NULL,
            shortLabel VARCHAR(255),
            japaneseTerm VARCHAR(255),
            description TEXT,
            highlights TEXT
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

        CREATE TABLE IF NOT EXISTS lpks (
            id VARCHAR(50) PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            programId VARCHAR(50) NOT NULL,
            city VARCHAR(255),
            industry VARCHAR(255),
            quota INT DEFAULT 0,
            isActive TINYINT(1) DEFAULT 1,
            notes TEXT
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

        CREATE TABLE IF NOT EXISTS students (
            id VARCHAR(50) PRIMARY KEY,
            nis VARCHAR(30) UNIQUE NOT NULL,
            name VARCHAR(255) NOT NULL,
            className VARCHAR(50) NOT NULL,
            majorCode VARCHAR(20) NOT NULL,
            status VARCHAR(30) DEFAULT 'aktif'
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

        CREATE TABLE IF NOT EXISTS submissions (
            id VARCHAR(50) PRIMARY KEY,
            referenceCode VARCHAR(50) NOT NULL,
            studentId VARCHAR(50) NOT NULL,
            nis VARCHAR(30) UNIQUE NOT NULL,
            programId VARCHAR(50) NOT NULL,
            lpkId VARCHAR(50) NOT NULL,
            agreedAt VARCHAR(50),
            submittedAt VARCHAR(50),
            updatedAt VARCHAR(50)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

        CREATE TABLE IF NOT EXISTS settings (
            setting_key VARCHAR(50) PRIMARY KEY,
            setting_value TEXT
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    // 3. Check if empty (first-time setup only) and seed initial data
    $stmt = $pdo->query("SELECT COUNT(*) AS cnt FROM majors");
    $majorsCount = (int)$stmt->fetchColumn();

    if ($majorsCount === 0) {
        // Seed Majors
        $majors = [
            ['id' => 'maj-1', 'code' => 'DPIB', 'name' => 'Desain Pemodelan dan Informasi Bangunan'],
            ['id' => 'maj-2', 'code' => 'TE', 'name' => 'Teknik Elektronika'],
            ['id' => 'maj-3', 'code' => 'TO', 'name' => 'Teknik Otomotif (TKR)'],
            ['id' => 'maj-4', 'code' => 'TM', 'name' => 'Teknik Mesin (TP)'],
            ['id' => 'maj-5', 'code' => 'TKL', 'name' => 'Teknik Ketenagalistrikan (TITL)'],
            ['id' => 'maj-6', 'code' => 'TJKT', 'name' => 'Teknik Jaringan Komputer dan Telekomunikasi (TKJ)'],
            ['id' => 'maj-7', 'code' => 'PPLG', 'name' => 'Pengembangan Perangkat Lunak dan Gim (RPL)'],
        ];
        $insertMajor = $pdo->prepare("INSERT INTO majors (id, code, name) VALUES (:id, :code, :name)");
        foreach ($majors as $m) $insertMajor->execute($m);

        // Seed Programs
        $programs = [
            [
                'id' => 'SO',
                'code' => 'SO',
                'name' => 'Sending Organization (SO)',
                'shortLabel' => 'Pemagangan Swasta Resmi',
                'japaneseTerm' => 'Ginou Jisshusei',
                'description' => 'Jalur pemagangan kerja resmi ke perusahaan Jepang melalui LPK Sending Organization mitra SMK Negeri 1 Cirebon dengan pembinaan bahasa & budaya kerja intensif.',
                'highlights' => json_encode(['Kontrak 3–5 tahun', 'Pembinaan N5–N4', 'Penempatan industri mitra'])
            ],
            [
                'id' => 'TG',
                'code' => 'TG',
                'name' => 'Tokutei Ginou (TG)',
                'shortLabel' => 'Pekerja Berketerampilan Khusus',
                'japaneseTerm' => 'Specified Skilled Worker (SSW)',
                'description' => 'Jalur penempatan kerja langsung berstatus SSW bagi lulusan yang siap mengikuti uji kompetensi bidang (SSW) dan JLPT N4 / JFT-Basic A2.',
                'highlights' => json_encode(['Status pekerja penuh', 'Gaji setara pekerja lokal', 'Peluang perpanjangan karier'])
            ],
            [
                'id' => 'IM_JAPAN',
                'code' => 'IM Japan',
                'name' => 'IM Japan (Kemnaker RI)',
                'shortLabel' => 'Kerjasama Pemerintah G-to-G',
                'japaneseTerm' => 'Kemnaker RI & IM Japan',
                'description' => 'Program pemagangan resmi pemerintah Indonesia (Kemnaker RI) bekerja sama dengan International Manpower Development Organization Japan.',
                'highlights' => json_encode(['Program resmi pemerintah', 'Seleksi daerah & pusat', 'Dana usaha mandiri pasca-pulang'])
            ],
        ];
        $insertProg = $pdo->prepare("INSERT INTO programs (id, code, name, shortLabel, japaneseTerm, description, highlights) VALUES (:id, :code, :name, :shortLabel, :japaneseTerm, :description, :highlights)");
        foreach ($programs as $p) $insertProg->execute($p);

        // Seed LPKs
        $lpks = [
            ['id' => 'lpk-1', 'name' => 'LPK Sakura Mandiri Cirebon', 'programId' => 'SO', 'city' => 'Kab. Cirebon (Kedawung)', 'industry' => 'Manufaktur & Pemesinan', 'quota' => 30, 'isActive' => 1, 'notes' => 'Mitra resmi SMK Negeri 1 Cirebon bidang CNC, bubut, dan perakitan komponen.'],
            ['id' => 'lpk-2', 'name' => 'LPK Fujiyama Karya Nusantara', 'programId' => 'SO', 'city' => 'Kota Cirebon (Kesambi)', 'industry' => 'Otomotif & Konstruksi', 'quota' => 25, 'isActive' => 1, 'notes' => 'Penempatan pabrik komponen otomotif, pengecatan bodi, dan konstruksi baja.'],
            ['id' => 'lpk-3', 'name' => 'LPK Hikari Teknik Indonesia', 'programId' => 'SO', 'city' => 'Bekasi, Jawa Barat', 'industry' => 'Elektronika & Kelistrikan', 'quota' => 20, 'isActive' => 1, 'notes' => 'Khusus lulusan TE, TKL, dan TJKT untuk perakitan PCB & panel listrik.'],
            ['id' => 'lpk-4', 'name' => 'LPK Mirai Global Career', 'programId' => 'TG', 'city' => 'Bandung, Jawa Barat', 'industry' => 'Manufaktur, Otomotif & IT', 'quota' => 25, 'isActive' => 1, 'notes' => 'Persiapan ujian JFT-Basic A2 dan SSW bidang manufaktur, otomotif, serta infrastruktur IT.'],
            ['id' => 'lpk-5', 'name' => 'LPK Kizuna SSW Center', 'programId' => 'TG', 'city' => 'Kota Cirebon (Harjamukti)', 'industry' => 'Konstruksi & Pengolahan Makanan', 'quota' => 20, 'isActive' => 1, 'notes' => 'Pelatihan SSW intensif dengan asrama dan simulasi wawancara user Jepang.'],
            ['id' => 'lpk-6', 'name' => 'Desk IM Japan — SMK Negeri 1 Cirebon', 'programId' => 'IM_JAPAN', 'city' => 'Kota Cirebon (Sunyaragi)', 'industry' => 'Multi-Sektor (Manufaktur, Konstruksi, Otomotif)', 'quota' => 0, 'isActive' => 1, 'notes' => 'Pendampingan pendaftaran resmi seleksi daerah Disnaker Provinsi Jawa Barat & IM Japan.'],
            ['id' => 'lpk-7', 'name' => 'LPK Yamato Sejahtera', 'programId' => 'SO', 'city' => 'Karawang, Jawa Barat', 'industry' => 'Welding & Fabrikasi Logam', 'quota' => 15, 'isActive' => 0, 'notes' => 'Gelombang pendaftaran sementara ditutup oleh mitra.'],
        ];
        $insertLpk = $pdo->prepare("INSERT INTO lpks (id, name, programId, city, industry, quota, isActive, notes) VALUES (:id, :name, :programId, :city, :industry, :quota, :isActive, :notes)");
        foreach ($lpks as $l) $insertLpk->execute($l);

        // Seed Students (Grade XII)
        $students = [
            ['id' => 'stu-1', 'nis' => '23241001', 'name' => 'Aditya Pratama', 'className' => 'XII TM 1', 'majorCode' => 'TM', 'status' => 'aktif'],
            ['id' => 'stu-2', 'nis' => '23241002', 'name' => 'Bagus Setiawan', 'className' => 'XII TM 2', 'majorCode' => 'TM', 'status' => 'aktif'],
            ['id' => 'stu-3', 'nis' => '23241003', 'name' => 'Rizky Ramadhan', 'className' => 'XII TO 1', 'majorCode' => 'TO', 'status' => 'aktif'],
            ['id' => 'stu-4', 'nis' => '23241004', 'name' => 'Fajar Nugroho', 'className' => 'XII TO 2', 'majorCode' => 'TO', 'status' => 'aktif'],
            ['id' => 'stu-5', 'nis' => '23241005', 'name' => 'Nadia Putri Maharani', 'className' => 'XII PPLG 1', 'majorCode' => 'PPLG', 'status' => 'aktif'],
            ['id' => 'stu-6', 'nis' => '23241006', 'name' => 'Dimas Arya Saputra', 'className' => 'XII PPLG 2', 'majorCode' => 'PPLG', 'status' => 'aktif'],
            ['id' => 'stu-7', 'nis' => '23241007', 'name' => 'Siti Nurhaliza', 'className' => 'XII TJKT 1', 'majorCode' => 'TJKT', 'status' => 'aktif'],
            ['id' => 'stu-8', 'nis' => '23241008', 'name' => 'Muhammad Iqbal', 'className' => 'XII TJKT 2', 'majorCode' => 'TJKT', 'status' => 'aktif'],
            ['id' => 'stu-9', 'nis' => '23241009', 'name' => 'Rendi Kurniawan', 'className' => 'XII TKL 1', 'majorCode' => 'TKL', 'status' => 'aktif'],
            ['id' => 'stu-10', 'nis' => '23241010', 'name' => 'Aulia Rahman', 'className' => 'XII TE 1', 'majorCode' => 'TE', 'status' => 'aktif'],
            ['id' => 'stu-11', 'nis' => '23241011', 'name' => 'Galang Permana', 'className' => 'XII DPIB 1', 'majorCode' => 'DPIB', 'status' => 'aktif'],
            ['id' => 'stu-12', 'nis' => '23241012', 'name' => 'Ilham Maulana', 'className' => 'XII TM 1', 'majorCode' => 'TM', 'status' => 'aktif'],
            ['id' => 'stu-13', 'nis' => '23241013', 'name' => 'Teguh Santoso', 'className' => 'XII TO 3', 'majorCode' => 'TO', 'status' => 'aktif'],
            ['id' => 'stu-14', 'nis' => '23241014', 'name' => 'Putri Ayu Lestari', 'className' => 'XII TE 2', 'majorCode' => 'TE', 'status' => 'aktif'],
            ['id' => 'stu-15', 'nis' => '23241015', 'name' => 'Wahyu Hidayat', 'className' => 'XII DPIB 2', 'majorCode' => 'DPIB', 'status' => 'aktif'],
        ];
        $insertStu = $pdo->prepare("INSERT INTO students (id, nis, name, className, majorCode, status) VALUES (:id, :nis, :name, :className, :majorCode, :status)");
        foreach ($students as $s) $insertStu->execute($s);

        // Seed Submissions
        $submissions = [
            ['id' => 'sub-1', 'referenceCode' => 'NN-2026-1001', 'studentId' => 'stu-1', 'nis' => '23241001', 'programId' => 'SO', 'lpkId' => 'lpk-1', 'agreedAt' => '2026-11-20T08:30:00.000Z', 'submittedAt' => '2026-11-20T08:30:00.000Z', 'updatedAt' => '2026-11-20T08:30:00.000Z'],
            ['id' => 'sub-2', 'referenceCode' => 'NN-2026-1003', 'studentId' => 'stu-3', 'nis' => '23241003', 'programId' => 'SO', 'lpkId' => 'lpk-2', 'agreedAt' => '2026-11-21T09:15:00.000Z', 'submittedAt' => '2026-11-21T09:15:00.000Z', 'updatedAt' => '2026-11-21T09:15:00.000Z'],
            ['id' => 'sub-3', 'referenceCode' => 'NN-2026-1005', 'studentId' => 'stu-5', 'nis' => '23241005', 'programId' => 'TG', 'lpkId' => 'lpk-4', 'agreedAt' => '2026-11-22T10:45:00.000Z', 'submittedAt' => '2026-11-22T10:45:00.000Z', 'updatedAt' => '2026-11-22T10:45:00.000Z'],
            ['id' => 'sub-4', 'referenceCode' => 'NN-2026-1009', 'studentId' => 'stu-9', 'nis' => '23241009', 'programId' => 'IM_JAPAN', 'lpkId' => 'lpk-6', 'agreedAt' => '2026-11-23T13:20:00.000Z', 'submittedAt' => '2026-11-23T13:20:00.000Z', 'updatedAt' => '2026-11-23T13:20:00.000Z'],
            ['id' => 'sub-5', 'referenceCode' => 'NN-2026-1010', 'studentId' => 'stu-10', 'nis' => '23241010', 'programId' => 'SO', 'lpkId' => 'lpk-3', 'agreedAt' => '2026-11-24T11:05:00.000Z', 'submittedAt' => '2026-11-24T11:05:00.000Z', 'updatedAt' => '2026-11-24T11:05:00.000Z'],
        ];
        $insertSub = $pdo->prepare("INSERT INTO submissions (id, referenceCode, studentId, nis, programId, lpkId, agreedAt, submittedAt, updatedAt) VALUES (:id, :referenceCode, :studentId, :nis, :programId, :lpkId, :agreedAt, :submittedAt, :updatedAt)");
        foreach ($submissions as $sub) $insertSub->execute($sub);

        // Seed Settings
        $settings = [
            'isRegistrationOpen' => '1',
            'allowStudentEdit' => '0', // LOCKED by default as user requested!
            'academicYear' => '2026/2027',
            'adminPassword' => 'admin123',
        ];
        $insertSet = $pdo->prepare("INSERT INTO settings (setting_key, setting_value) VALUES (:k, :v)");
        foreach ($settings as $k => $v) $insertSet->execute(['k' => $k, 'v' => $v]);
    }

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database connection failed: ' . $e->getMessage()]);
    exit;
}
