<?php
if (PHP_SAPI!=='cli') exit;
require_once __DIR__.'/test_republic_world_support.php';
require_once APPPATH.'models/Citizen_economy_model.php';
mysqli_report(MYSQLI_REPORT_ERROR|MYSQLI_REPORT_STRICT);
$socket=getenv('MARKET_TEST_SOCKET');
if (!$socket) throw new RuntimeException('Set MARKET_TEST_SOCKET to a disposable MariaDB socket');
ini_set('mysqli.default_socket',$socket);
$config=['hostname'=>'localhost','username'=>getenv('MARKET_TEST_USER')?:'root','password'=>getenv('MARKET_TEST_PASSWORD')?:''];
function verify($ok,$label){if(!$ok)throw new RuntimeException($label);}
function denied($fn){try{$fn();}catch(Market_order_error $e){return;}throw new RuntimeException('Expected rejection');}
function cmd($action,$other=[]){return ['action'=>$action,'key'=>bin2hex(random_bytes(16))]+$other;}
if(($argv[1]??'')==='--race'){
    $schema=$argv[2];verify(preg_match('/^economy_test_[a-f0-9]{12}$/D',$schema),'schema');
    $GLOBALS['worldTestDb']=new WorldTestDb($config+['database'=>$schema]);$model=new Citizen_economy_model();
    while(microtime(TRUE)<(float)$argv[4])usleep(2000);
    $command=isset($argv[5])?['action'=>'buy_goods','offerId'=>(int)$argv[5],'price'=>35000,'key'=>str_repeat($argv[3],32)]:cmd('buy',['unit'=>101,'revision'=>3,'price'=>50000000]);
    try{$model->run((int)$argv[3],$command);exit(0);}catch(Market_order_error $e){exit(3);}
}
$schema='economy_test_'.bin2hex(random_bytes(6));$admin=new mysqli('localhost',$config['username'],$config['password']);$admin->query("CREATE DATABASE `$schema`");
try{
    $db=new WorldTestDb($config+['database'=>$schema]);$GLOBALS['worldTestDb']=$db;$m=new Citizen_economy_model();
    foreach([
        'CREATE TABLE citizens(id BIGINT PRIMARY KEY,username VARCHAR(64),is_active BOOLEAN) ENGINE=InnoDB',
        "CREATE TABLE citizen_starter_grants(citizen_id BIGINT PRIMARY KEY,coin_balance BIGINT UNSIGNED,tool_label VARCHAR(120) DEFAULT 'Alat usaha') ENGINE=InnoDB",
        'CREATE TABLE citizen_presence(citizen_id BIGINT PRIMARY KEY,destination VARCHAR(32),region VARCHAR(32),x DOUBLE,z DOUBLE,updated_at DATETIME)',
        'CREATE TABLE world_facilities(city VARCHAR(32),id VARCHAR(32),status VARCHAR(32))',
        "INSERT INTO citizens VALUES (1,'A',1),(2,'B',1),(3,'C',1),(4,'D',1)",
        'INSERT INTO citizen_starter_grants (citizen_id,coin_balance) VALUES (1,100000000),(2,100000000),(3,100000000),(4,200)',
    ] as $sql)$db->conn_id->query($sql);
    $migration=file_get_contents(FCPATH.'database/migrations/20261130_citizen_economy.sql');
    foreach([$migration,$migration] as $sql)foreach(array_filter(array_map('trim',explode(';',$sql))) as $stmt)$db->conn_id->query($stmt);
    $residence=file_get_contents(FCPATH.'database/migrations/20261201_citizen_residences.sql');
    $db->query('UPDATE citizen_flats SET owner_id=4 WHERE unit_no IN (203,204)');
    $migrate=function()use($db,$residence){foreach(array_filter(array_map('trim',explode(';',$residence))) as $stmt)$db->conn_id->query($stmt);};
    $migrate();verify(citizen_residence_unit($db,4)===203,'Stable default for previous purchases');
    $m->run(4,cmd('reside',['unit'=>204]));$migrate();verify(citizen_residence_unit($db,4)===204,'Preserve explicit address across migration replay');
    $m->run(4,cmd('reside',['unit'=>0]));$migrate();verify(citizen_residence_unit($db,4)===0,'Explicit grant residence retained');
    $initial=$m->run(1)['belongings'];
    verify($initial['starterTool']==='Alat usaha' && !$initial['constructionKits'] && !$initial['marketDeliveries'],'Starter tool before optional modules');
    $db->conn_id->query('CREATE TABLE citizen_homes(citizen_id BIGINT PRIMARY KEY,welcome_plant INT,decoration_placed INT,mission_status VARCHAR(24))');
    $db->conn_id->query('CREATE TABLE world_projects(id VARCHAR(48) PRIMARY KEY,name VARCHAR(64))');
    $db->query("INSERT INTO world_projects VALUES ('house-01','Rumah contoh P01')");
    $db->conn_id->query('CREATE TABLE citizen_work_state(citizen_id BIGINT PRIMARY KEY,construction_kit INT,carrying_project_id VARCHAR(48))');
    $db->conn_id->query(file_get_contents(FCPATH.'database/migrations/20261130_market_orders.sql'));
    $db->query("INSERT INTO citizen_homes VALUES (1,1,0,'completed'),(2,0,0,'carrying')");
    $db->query("INSERT INTO citizen_work_state VALUES (1,1,'house-01')");
    $db->query("INSERT INTO citizen_market_orders(citizen_id,order_key,accepted_at,collected_at,reward) VALUES (1,'sayur-warung',NOW(),NOW(),35000),(2,'cat-sekolah',NOW(),NULL,50000)");
    $bag=$m->run(1)['belongings'];
    verify($bag['plantInBag']===1 && !$bag['plantOnShelf'] && !$bag['welcomeParcel'],'Awarded plant in bag');
    verify($bag['constructionKits']===1 && $bag['project']==='Rumah contoh P01','Kit tied to its project');
    verify(array_column($bag['marketDeliveries'],'item')===['Peti sayur segar'],'Collected order item');
    $other=$m->run(2)['belongings'];
    verify($other['welcomeParcel'] && !$other['plantInBag'] && !$other['constructionKits'] && !$other['marketDeliveries'],'Other account and uncollected order');
    $db->query('UPDATE citizen_homes SET welcome_plant=0,decoration_placed=1 WHERE citizen_id=1');
    $db->query('UPDATE citizen_market_orders SET delivered_at=NOW() WHERE citizen_id=1');
    $db->query('UPDATE citizen_work_state SET construction_kit=0,carrying_project_id=NULL WHERE citizen_id=1');
    $shelf=$m->run(1);
    verify($shelf['belongings']['plantOnShelf'] && !$shelf['belongings']['plantInBag'] && !$shelf['belongings']['marketDeliveries'] && !$shelf['belongings']['constructionKits'],'Shelf and finished deliveries');
    verify(!$shelf['history'] && !(array)$shelf['goods'] && $shelf['balance']===100000000,'Viewing never grants or charges');
    echo "PASS inventory views across legacy modules and accounts.\n";
    $parcels=json_decode(file_get_contents(FCPATH.'game-src/jakartawa-parcels.json'),TRUE);
    foreach(array_keys($parcels) as $site)$db->query("INSERT INTO world_facilities VALUES ('jakarta',?,'built')",[$site]);
    $go=function($id,$where)use($db,$parcels){
        if($where==='home'){$p=citizen_subsidy_door(citizen_subsidy_plot($id));$x=$p['x'];$z=$p['z'];}
        else{[$x,$z,,$depth,$front]=$parcels[$where];$z+=$front*($depth/2+1.5);}
        $db->query("REPLACE INTO citizen_presence VALUES (?,'republic','world',?,?,NOW())",[$id,$x,$z]);
    };
    $do=fn($a,$extra=[])=>$m->run(1,cmd($a,$extra));
    denied(fn()=>$do('load'));$go(1,'gudang');$do('load');denied(fn()=>$do('load'));$go(1,'pasar');
    $unload=cmd('unload');$m->run(1,$unload);verify($m->run(1,$unload)['balance']===100250000,'Idempotent job');
    denied(fn()=>$m->run(1,array_merge($unload,['action'=>'load'])));
    $go(1,'gudang');$do('load');$go(1,'pasar');$do('unload');
    $go(1,'agro');$do('seed');$do('plant');denied(fn()=>$do('harvest'));
    $db->query('UPDATE citizen_economy SET harvest_at=UTC_TIMESTAMP()-INTERVAL 1 SECOND WHERE citizen_id=1');
    $do('harvest');denied(fn()=>$do('harvest'));$go(1,'sembako');$do('sell');
    $go(1,'bengkel');$do('kit');$do('paint',['value'=>'surya-biru']);$do('ebike');denied(fn()=>$do('ebike'));
    $go(1,'home');$do('install',['value'=>'surya-biru']);$do('upgrade');denied(fn()=>$do('upgrade'));
    $state=$m->run(1);verify($state['electric']&&$state['awning']&&$state['sign']==='surya-biru'&&(int)$state['goods']->sawi===2,'Durable equipment and improvements');
    $go(4,'bengkel');denied(fn()=>$m->run(4,cmd('ebike')));verify(!$m->run(4)['ebike'],'Purchase rolled back');
    foreach([1,2,3] as $id)$go($id,'hunian');
    $buy=cmd('buy',['unit'=>101,'revision'=>1,'price'=>45000000]);
    $db->failNeedle='INSERT INTO citizen_trade_receipts';
    try{$m->run(1,$buy);throw new LogicException('Expected database failure');}catch(RuntimeException $e){verify($e->getMessage()==='Market query failed.','Injected failure');}
    verify((int)$m->run(1)['flats'][0]['revision']===1&&$m->run(1)['balance']===$state['balance'],'Property and wallet rollback');
    $s=$m->run(1,$buy);verify($s['residenceUnit']===101,'Purchased residence selected');
    denied(fn()=>$m->run(2,cmd('reside',['unit'=>101])));denied(fn()=>$m->run(2,cmd('enter',['unit'=>101])));
    $do('enter',['unit'=>101]);$do('list',['unit'=>101,'revision'=>2,'price'=>50000000]);$start=microtime(TRUE)+.35;
    $workers=[];foreach([2,3] as $id)$workers[]=proc_open([PHP_BINARY,__FILE__,'--race',$schema,(string)$id,(string)$start],[],$pipes);
    $results=array_map('proc_close',$workers);sort($results);verify($results===[0,3],'One successful buyer');
    $end=$m->run(1);verify($end['balance']===$s['balance']+50000000,'Seller paid exactly once');
    $winner=(int)$end['flats'][0]['owner_id'];verify(!$end['residenceUnit']&&$m->run($winner)['residenceUnit']===101,'Sale transfers the address and keys');verify($m->run($winner)['balance']===50000000,'Buyer charged once');
    denied(fn()=>$do('enter',['unit'=>101]));$m->run($winner,cmd('enter',['unit'=>101]));
    $m->run($winner,cmd('list',['unit'=>101,'revision'=>4,'price'=>48000000]));
    $m->run($winner,cmd('withdraw',['unit'=>101,'revision'=>5]));
    verify($m->run(1)['flats'][0]['asking_price']===NULL,'Withdraw listing');
    echo "PASS repeatable work, crop, goods, paint/install, renovation, ebike, replay, funds, property rollback, concurrent buyers, seller payment, unit keys, withdrawal.\n";
    verify(!isset($m->run(1,NULL,0)['stall']),'Existing economy works before migration');
    $migration=file_get_contents(FCPATH.'database/migrations/20261201_citizen_stalls.sql');
    $db->conn_id->query($migration);$db->conn_id->query($migration);
    $post=cmd('offer_goods',['value'=>'sawi','price'=>35000]);
    denied(fn()=>$m->run(1,$post)); // Still at the housing office
    foreach([1,2,3,4] as $id)$go($id,'pasar');
    denied(fn()=>$do('offer_goods',['value'=>'kit','price'=>120000]));
    denied(fn()=>$do('offer_goods',['value'=>'sawi','price'=>75001]));
    $seller=$m->run(1,$post,0);$offer=(int)$seller['stall']['mine'][0]['id'];
    verify(count($m->run(1,$post,0)['stall']['mine'])===1 && $seller['goods']->sawi==1,'Deposit once');
    $buyGoods=['offerId'=>$offer,'price'=>35000];
    denied(fn()=>$do('buy_goods',$buyGoods));denied(fn()=>$m->run(4,cmd('buy_goods',$buyGoods)));
    denied(fn()=>$m->run(2,cmd('withdraw_goods',['offerId'=>$offer])));
    $db->query("INSERT INTO citizen_goods VALUES (2,'sawi',99)");
    denied(fn()=>$m->run(2,cmd('buy_goods',$buyGoods))); // Buyer cannot receive the item
    $db->query("UPDATE citizen_goods SET quantity=0 WHERE citizen_id=2 AND item='sawi'");
    $db->failNeedle='INSERT INTO citizen_trade_receipts';
    try{$m->run(2,cmd('buy_goods',$buyGoods));throw new LogicException('Expected ledger failure');}catch(RuntimeException $e){verify($e->getMessage()==='Market query failed.','Ledger failure');}
    verify(count($m->run(2,NULL,0)['stall']['offers'])===1,'Failed checkout restored listing');
    $before=[];foreach([2,3] as $id)$before[$id]=$m->run($id)['balance'];
    $workers=[];$start=microtime(TRUE)+.35;
    foreach([2,3] as $id)$workers[]=proc_open([PHP_BINARY,__FILE__,'--race',$schema,(string)$id,(string)$start,(string)$offer],[],$pipes);
    $results=array_map('proc_close',$workers);sort($results);verify($results===[0,3],'Only one buyer can take the last item');
    $win=(int)$db->query('SELECT buyer_id FROM citizen_stall_offers WHERE id=?',[$offer])->row_array()['buyer_id'];
    $paid=$m->run($win,['key'=>str_repeat((string)$win,32),'action'=>'buy_goods']+$buyGoods,0);
    verify(!$paid['stall']['offers'] && $paid['goods']->sawi==1 && $paid['balance']===$before[$win]-35000,'Replay returns purchased stock once');
    verify($m->run(1)['balance']===$seller['balance']+35000,'Seller credited once');
    $again=$m->run(1,cmd('offer_goods',['value'=>'sawi','price'=>25000]),0);
    $take=cmd('withdraw_goods',['offerId'=>(int)$again['stall']['mine'][0]['id']]);
    $db->query("UPDATE citizen_goods SET quantity=98 WHERE citizen_id=1 AND item='sawi'");
    $db->query("UPDATE citizen_economy SET harvest_at=UTC_TIMESTAMP()-INTERVAL 1 SECOND WHERE citizen_id=1");
    $go(1,'agro');denied(fn()=>$do('harvest'));$go(1,'pasar');
    $m->run(1,$take);verify($m->run(1,$take,0)['goods']->sawi==99,'Full bag has a reserved return slot');
    for($i=0;$i<3;$i++)$m->run(1,cmd('offer_goods',['value'=>'sawi','price'=>35000]));
    denied(fn()=>$do('offer_goods',['value'=>'sawi','price'=>35000]));
    foreach($m->run(1,NULL,0)['stall']['mine'] as $row)$do('withdraw_goods',['offerId'=>(int)$row['id']]);
    for($i=5;$i<12;$i++){
        $r=$m->run(1,cmd('offer_goods',['value'=>'sawi','price'=>35000]),0);
        $do('withdraw_goods',['offerId'=>(int)$r['stall']['mine'][0]['id']]);
    }
    denied(fn()=>$do('offer_goods',['value'=>'sawi','price'=>35000]));
    echo "PASS stall escrow, eligibility, location, prices, concurrency, rollback, replay, cancellation and limits.\n";
}finally{$admin->query("DROP DATABASE `$schema`");}
