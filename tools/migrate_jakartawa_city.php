<?php
// Apply the city publication and the difference between the old and new starter grants.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
define('BASEPATH', __DIR__); define('APPPATH', dirname(__DIR__) . '/application/'); define('ENVIRONMENT', 'production');
define('FCPATH',dirname(__DIR__).'/');
require APPPATH . 'config/database.php';
require APPPATH . 'helpers/citizen_identity_helper.php';
require APPPATH . 'helpers/citizen_starter_helper.php';
$c = $db['default'];
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
$m = new mysqli($c['hostname'], $c['username'], $c['password'], $c['database'], $c['port'] ?? 3306);
$m->set_charset('utf8mb4');
$m->begin_transaction();
try {
    // Use the same citizen-first lock order as the normal home endpoint.
    $missing=$m->query("SELECT c.id,c.gender,c.occupation,c.avatar_config FROM citizens c LEFT JOIN citizen_starter_grants g ON g.citizen_id=c.id WHERE c.is_active=1 AND c.account_type='citizen' AND g.citizen_id IS NULL ORDER BY c.id FOR UPDATE")->fetch_all(MYSQLI_ASSOC);
    $created=0;
    $grant=$m->prepare("INSERT INTO citizen_starter_grants (citizen_id,grant_version,coins_granted,coin_balance,occupation_at_grant,tool_id,tool_label,home_id,granted_at) VALUES (?,2,100000000,100000000,?,?,?,?,UTC_TIMESTAMP(6))");
    foreach ($missing as $citizen) {
        if (!citizen_profile_complete($citizen)) continue;
        $id=(int)$citizen['id']; $role=$citizen['occupation']; [$tool,$label]=citizen_starter_tool($role); $home='subsidy-'.$id;
        $grant->bind_param('issss',$id,$role,$tool,$label,$home); $grant->execute(); $created++;
    }
    $rows = $m->query('SELECT citizen_id,grant_version,coins_granted,coin_balance FROM citizen_starter_grants WHERE grant_version=1 FOR UPDATE')->fetch_all(MYSQLI_ASSOC);
    if ($rows) {
        foreach ($rows as $row) if ((int)$row['coins_granted'] > 100000000) throw new RuntimeException('Grant exceeds the new amount.');
        umask(0077);
        $dir = getenv('SEMESTA_BACKUP_DIR') ?: (getenv('HOME') ?: getenv('USERPROFILE') ?: sys_get_temp_dir()).'/semesta-backups';
        if (!is_dir($dir) && !mkdir($dir,0700,true)) throw new RuntimeException('Backup directory unavailable.');
        $file = tempnam($dir,'starter-v1-');
        if (!$file || dirname($file)!==realpath($dir) || !file_put_contents($file,json_encode($rows,JSON_THROW_ON_ERROR))) throw new RuntimeException('Backup failed.');
        $m->query('UPDATE citizen_starter_grants SET coin_balance=coin_balance+(100000000-coins_granted), coins_granted=100000000, grant_version=2 WHERE grant_version=1');
    }
    $world=$m->query("SELECT phase,version FROM world_state WHERE id='republic' FOR UPDATE")->fetch_assoc();
    if (!$world) throw new RuntimeException('Missing world state.');
    $ids=['masjid','gereja-kristen','gereja-katolik','pura','vihara','kelenteng','sekolah','rumah-sakit','stadion','damkar','polisi','kodim',
          'agro','pasar','gudang','bengkel','hunian','istana','dpr','kantor','apotek','sembako','taman'];
    $insert=$m->prepare("INSERT INTO world_facilities (id,city,status,published_at) VALUES (?,'jakarta','built',UTC_TIMESTAMP(6)) ON DUPLICATE KEY UPDATE status='built'");
    $added=[];
    foreach ($ids as $id) { $insert->bind_param('s',$id); $insert->execute(); if ($insert->affected_rows) $added[]=$id; }
    if ($added) {
        $m->query("UPDATE world_state SET version=version+1,published_at=UTC_TIMESTAMP(6) WHERE id='republic'");
        $version=1+(int)$world['version']; $phase=$world['phase']; $request='city-jakartawa-'.$version;
        $after=json_encode(['facilityIds'=>$added]);
        $audit=$m->prepare("INSERT INTO world_publications (world_version,action,actor_name,reason,phase,request_id,before_json,after_json,created_at) VALUES (?,'publish_facilities','Migrasi resmi','Penataan pusat kota Jakartawa',?,?,'{}',?,UTC_TIMESTAMP(6))");
        $audit->bind_param('isss',$version,$phase,$request,$after); $audit->execute();
    }
    $m->commit();
    echo count($rows)." grants upgraded, $created created, ".count($added)." facilities published.\n";
} catch (Throwable $e) { $m->rollback(); fwrite(STDERR,$e->getMessage()."\n"); exit(1); }
