<?php
// One-time publication approved by the owner: the 12 buildings shown completed
// become real Jakartawa buildings. Safe to rerun; never changes an existing row.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
define('BASEPATH', __DIR__); define('APPPATH', dirname(__DIR__) . '/application/'); define('ENVIRONMENT', 'production');
require APPPATH . 'config/database.php';
$cfg = $db['default'];
$ids = array('masjid','gereja-kristen','gereja-katolik','pura','vihara','kelenteng','sekolah','rumah-sakit','stadion','damkar','polisi','kodim');
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
try {
    $conn = new mysqli($cfg['hostname'], $cfg['username'], $cfg['password'], $cfg['database'], $cfg['port'] ?? 3306);
    $conn->set_charset('utf8mb4');
    // CREATE TABLE IF NOT EXISTS still requires CREATE privilege on MySQL. The
    // server app user can seed a table prepared separately by the DB admin.
    if (!$conn->query("SHOW TABLES LIKE 'world_facilities'")->num_rows) {
        $conn->query("CREATE TABLE world_facilities (id VARCHAR(64) NOT NULL PRIMARY KEY, city VARCHAR(24) NOT NULL, status VARCHAR(16) NOT NULL, published_at DATETIME(6) NOT NULL, KEY idx_world_facility_city (city,status)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
    }
    $conn->begin_transaction();
    $world = $conn->query("SELECT phase,version FROM world_state WHERE id='republic' FOR UPDATE")->fetch_assoc();
    if (!$world) throw new RuntimeException('World state is missing.');
    $stmt = $conn->prepare("INSERT IGNORE INTO world_facilities (id,city,status,published_at) VALUES (?,'jakarta','built',UTC_TIMESTAMP(6))");
    $added = 0;
    foreach ($ids as $id) { $stmt->bind_param('s', $id); $stmt->execute(); $added += $stmt->affected_rows; }
    $stmt->close();
    if ($added) {
        $conn->query("UPDATE world_state SET version=version+1,published_at=UTC_TIMESTAMP(6) WHERE id='republic'");
        $version = (int)$world['version'] + 1;
        $reason = 'Keputusan pemilik: 12 fasilitas yang selesai dalam konten aktif kini dibangun di dunia jelajah.';
        $requestId = 'migration-jakartawa-civic-' . $version;
        $before = json_encode(array('facilityRowsAdded'=>0));
        $after = json_encode(array('facilityRowsAdded'=>$added,'facilityIds'=>$ids));
        $audit = $conn->prepare("INSERT INTO world_publications (world_version,action,actor_name,reason,phase,project_id,request_id,before_json,after_json,created_at) VALUES (?,'publish_facilities','Migrasi resmi',?,?,NULL,?,?,?,UTC_TIMESTAMP(6))");
        $audit->bind_param('isssss', $version, $reason, $world['phase'], $requestId, $before, $after);
        $audit->execute(); $audit->close();
    }
    $conn->commit(); $conn->close();
    echo "Jakartawa facilities ready: $added added, 12 expected. Five economy parcels remain unbuilt. Existing world progress and facility rows preserved.\n";
} catch (Throwable $error) {
    if (isset($conn)) $conn->rollback();
    fwrite(STDERR, "Facility migration failed. Check world schema and database privileges; rerun after repair.\n"); exit(1);
}
