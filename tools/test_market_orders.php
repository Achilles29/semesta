<?php
// Run against a disposable MariaDB instance using MARKET_TEST_SOCKET.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require_once __DIR__.'/test_republic_world_support.php';
require_once APPPATH.'models/Market_order_model.php';
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
$socket = getenv('MARKET_TEST_SOCKET');
if (!$socket) throw new RuntimeException('Set MARKET_TEST_SOCKET to a disposable MariaDB socket.');
ini_set('mysqli.default_socket', $socket);
$config = ['hostname'=>'localhost', 'username'=>getenv('MARKET_TEST_USER') ?: 'root', 'password'=>getenv('MARKET_TEST_PASSWORD') ?: ''];
function expect_market($condition, $case) {
    if (!$condition) throw new RuntimeException($case);
}
function expect_rejection($callback, $code) {
    try { $callback(); } catch (Market_order_error $e) {
        expect_market($e->getCode()===$code, $e->getMessage()); return;
    }
    throw new RuntimeException('Expected rejection '.$code);
}
$order = 'sayur-warung';
$deliver = ['order'=>$order,'action'=>'deliver'];
if (($argv[1] ?? '')==='--worker') {
    $schema = $argv[2];
    if (!preg_match('/^market_test_[a-f0-9]{12}$/D',$schema)) exit(2);
    $GLOBALS['worldTestDb'] = new WorldTestDb($config+['database'=>$schema]);
    $market = new Market_order_model();
    while (microtime(TRUE)<(float)$argv[3]) usleep(5000);
    expect_market($market->run(1,$deliver)['balance']===100035000,'Concurrent delivery');
    exit;
}
$schema = 'market_test_'.bin2hex(random_bytes(6));
$admin = new mysqli('localhost',$config['username'],$config['password']);
$admin->query("CREATE DATABASE `$schema`");
try {
    $db = new WorldTestDb($config+['database'=>$schema]);
    $GLOBALS['worldTestDb'] = $db;
    $conn = $db->conn_id;
    foreach ([
        'CREATE TABLE citizens(id INT PRIMARY KEY,is_active BOOLEAN) ENGINE=InnoDB',
        'CREATE TABLE citizen_starter_grants(citizen_id INT PRIMARY KEY,coin_balance BIGINT) ENGINE=InnoDB',
        'CREATE TABLE citizen_presence(citizen_id INT PRIMARY KEY,destination VARCHAR(32),region VARCHAR(32),x FLOAT,z FLOAT,updated_at DATETIME)',
        'CREATE TABLE world_facilities(city VARCHAR(32),id VARCHAR(32),status VARCHAR(32))',
        'CREATE TABLE world_scenes(region VARCHAR(32),scene_json TEXT)',
        file_get_contents(dirname(__DIR__).'/database/migrations/20261130_market_orders.sql'),
        'INSERT INTO citizens VALUES (1,1),(2,1)',
        'INSERT INTO citizen_starter_grants VALUES (1,100000000),(2,100000000)',
        "INSERT INTO world_facilities VALUES ('jakarta','pasar','built'),('jakarta','agro','built'),('jakarta','sembako','built')",
        "INSERT INTO citizen_presence VALUES (1,'jakarta','world',0,0,NOW())"
    ] as $sql) $conn->query($sql);
    $model = new Market_order_model();
    $parcels = json_decode(file_get_contents(FCPATH.'game-src/jakartawa-parcels.json'),TRUE);
    $go = function ($key) use ($db,$parcels) {
        [$x,$z,,$depth,$front] = $parcels[$key];
        $db->query("UPDATE citizen_presence SET region='world',x=?,z=?,updated_at=NOW() WHERE citizen_id=1",[$x,$z+$front*($depth/2+1.5)]);
    };
    $accept = ['action'=>'accept','order'=>$order];
    $collect = ['action'=>'collect','order'=>$order,'item'=>'sayur'];
    expect_rejection(fn()=>$model->run(1,$accept),409);
    $go('pasar');
    $conn->query('UPDATE citizen_presence SET updated_at=NOW()-INTERVAL 1 MINUTE');
    expect_rejection(fn()=>$model->run(1,$accept),409);
    $go('pasar');
    $model->run(1,$accept);
    $model->run(1,$accept);
    expect_rejection(fn()=>$model->run(1,['action'=>'accept','order'=>'cat-sekolah']),409);
    expect_rejection(fn()=>$model->run(1,$deliver),409);
    $go('agro');
    expect_rejection(fn()=>$model->run(1,array_merge($collect,['item'=>'benih'])),422);
    $conn->query("UPDATE citizen_presence SET region='home'");
    expect_rejection(fn()=>$model->run(1,$collect),409);
    $go('agro');
    $model->run(1,$collect);
    expect_market($model->run(1)['progress']->{$order}==='carrying','Saved parcel');
    expect_market(!(array)$model->run(2)['progress'],'Private progress');
    $go('sembako');
    $db->query('INSERT INTO world_scenes VALUES (?,?)',['jakartawa_placements',json_encode(['sembako'=>['x'=>50,'z'=>30,'front'=>-1]])]);
    expect_rejection(fn()=>$model->run(1,$deliver),409);
    $db->query('UPDATE citizen_presence SET x=50,z=? WHERE citizen_id=1',[30-$parcels['sembako'][3]/2-1.5]);
    $db->failNeedle='SET delivered_at';
    try { $model->run(1,$deliver); throw new LogicException('Missing failure'); }
    catch (RuntimeException $e) { expect_market($e->getMessage()==='Market query failed.','Unexpected fault'); }
    expect_market($model->run(1)['balance']===100000000,'Rollback after wallet write');
    $start = microtime(TRUE)+0.3;
    $workers = [];
    for ($i=0;$i<2;$i++) $workers[]=proc_open([PHP_BINARY,__FILE__,'--worker',$schema,(string)$start],[], $pipes);
    $codes = array_map('proc_close',$workers);
    expect_market($codes===[0,0],'Both workers must receive the same receipt');
    $end = $model->run(1,$deliver);
    expect_market($end['balance']===100035000 && $end['progress']->{$order}==='delivered','One payout and one receipt');
    expect_market($model->run(2)['balance']===100000000,'Other wallet unaffected');
    echo "PASS market orders, location and placements, private progress, rollback and concurrent payout.\n";
} finally {
    $admin->query("DROP DATABASE `$schema`");
}
