<?php
defined('BASEPATH') OR exit('No direct script access allowed');
require_once APPPATH.'models/Citizen_trade_model.php';
require_once APPPATH.'helpers/citizen_starter_helper.php';
require_once APPPATH.'models/Citizen_stall_operations.php';

class Citizen_economy_model extends Citizen_trade_model
{
    use Citizen_stall_operations;

    // Positive amounts pay the worker, negative amounts debit the buyer.
    const TASKS = [
        'load'=>['Ambil muatan gudang','gudang',0],
        'unload'=>['Serahkan muatan pasar','pasar',250000],
        'seed'=>['Beli benih sawi','agro',-15000],
        'plant'=>['Tanam benih sawi','agro',0],
        'harvest'=>['Panen tiga ikat sawi','agro',0],
        'sell'=>['Jual satu ikat sawi','sembako',25000],
        'kit'=>['Beli kayu dan cat','bengkel',-100000],
        'paint'=>['Lukis papan','bengkel',0],
        'install'=>['Pasang papan di teras','home',0],
        'upgrade'=>['Bangun kanopi teras','home',-3500000],
        'ebike'=>['Beli sepeda listrik','bengkel',-7500000],
        'ride'=>['Pilih kendaraan','',0],
    ];
    const DESIGNS = ['daun-hijau','daun-biru','surya-hijau','surya-biru'];

    private function need($condition,$message) {
        if (!$condition) throw new Market_order_error($message,409);
    }
    private function goods($id,$item,$delta) {
        $this->query('INSERT IGNORE INTO citizen_goods (citizen_id,item,quantity) VALUES (?,?,0)',[$id,$item]);
        $row=$this->query('SELECT quantity FROM citizen_goods WHERE citizen_id=? AND item=? FOR UPDATE',[$id,$item])->row_array();
        $qty=(int)$row['quantity']+$delta;
        $this->need($qty>=0,'Barang yang diperlukan belum ada di tas.');
        $reserved=0;
        if ($delta>0 && $this->db->table_exists('citizen_stall_offers')) {
            $offers=$this->query("SELECT COUNT(*) AS reserved FROM citizen_stall_offers WHERE seller_id=? AND item=? AND status='open'",[$id,$item])->row_array();
            $reserved=(int)$offers['reserved'];
        }
        $this->need($qty+$reserved<=99,'Kapasitas 99 untuk barang ini sudah penuh, termasuk titipan lapak.');
        $this->query('UPDATE citizen_goods SET quantity=? WHERE citizen_id=? AND item=?',[$qty,$id,$item]);
    }
    private function receipt($id,$key,$hash,$label,$amount) {
        $this->query('INSERT INTO citizen_trade_receipts (citizen_id,request_key,fingerprint,description,amount,created_at) VALUES (?,?,?,?,?,UTC_TIMESTAMP(6))',[$id,$key,$hash,$label,$amount]);
    }
    private function money($id,$delta) {
        $row=$this->query('SELECT coin_balance FROM citizen_starter_grants WHERE citizen_id=? FOR UPDATE',[$id])->row_array();
        $this->need($row && (int)$row['coin_balance']+$delta>=0,'Saldo Koin Republik belum mencukupi.');
        if ($delta) $this->query('UPDATE citizen_starter_grants SET coin_balance=coin_balance+? WHERE citizen_id=?',[$delta,$id]);
    }
    private function task($id,$action,$value,$player) {
        [$label,$where,$amount]=self::TASKS[$action];
        if ($where==='home') {
            $door=citizen_subsidy_door(citizen_subsidy_plot($id,citizen_world_placements($this->db)));
            $this->check_point($id,$door['x'],$door['z']);
        } elseif ($where) $this->check_location($id,$where);
        switch ($action) {
        case 'load':
        case 'unload':
            $load=$action==='load';
            $this->need((bool)$player['cargo']!==$load,$load?'Kirim muatan aktif ke pasar dahulu.':'Ambil muatan di gudang dahulu.');
            $this->query('UPDATE citizen_economy SET cargo=? WHERE citizen_id=?',[(int)$load,$id]);
            break;
        case 'seed': case 'kit': $this->goods($id,$action,1); break;
        case 'plant':
            $this->need(!$player['harvest_at'],'Petak sawi masih terisi.');
            $this->goods($id,'seed',-1);
            $this->query('UPDATE citizen_economy SET harvest_at=UTC_TIMESTAMP()+INTERVAL 2 MINUTE WHERE citizen_id=?',[$id]);
            break;
        case 'harvest':
            $this->need($player['harvest_at'] && (int)$player['seconds_left']<=0,'Sawi belum siap panen.');
            $this->goods($id,'sawi',3);
            $this->query('UPDATE citizen_economy SET harvest_at=NULL WHERE citizen_id=?',[$id]);
            break;
        case 'sell': $this->goods($id,'sawi',-1); break;
        case 'paint': case 'install':
            $this->need(in_array($value,self::DESIGNS,TRUE),'Pilih motif dan warna papan.');
            if ($action==='paint') {
                $this->goods($id,'kit',-1);$this->goods($id,$value,1);
            } else {
                $this->need($player['installed_sign']!==$value,'Papan ini sudah terpasang.');
                $this->goods($id,$value,-1);
                if ($player['installed_sign']) $this->goods($id,$player['installed_sign'],1);
                $this->query('UPDATE citizen_economy SET installed_sign=? WHERE citizen_id=?',[$value,$id]);
            }
            break;
        case 'upgrade':
            $this->need(!$player['awning'],'Kanopi sudah dibangun.');
            $this->query('UPDATE citizen_economy SET awning=1 WHERE citizen_id=?',[$id]);break;
        case 'ebike':
            $this->need(!$player['ebike'],'Sepeda listrik sudah dimiliki.');
            $this->query('UPDATE citizen_economy SET ebike=1,electric_selected=1 WHERE citizen_id=?',[$id]);break;
        case 'ride':
            $this->need(in_array($value,['bicycle','electric'],TRUE) && ($value==='bicycle'||$player['ebike']),'Kendaraan belum dimiliki.');
            $this->query('UPDATE citizen_economy SET electric_selected=? WHERE citizen_id=?',[(int)($value==='electric'),$id]);break;
        }
        $this->money($id,$amount);
        return [$label,$amount];
    }
    private function set_residence($id, $unit) {
        $this->query('INSERT INTO citizen_residences (citizen_id,unit_no) VALUES (?,?) ON DUPLICATE KEY UPDATE unit_no=VALUES(unit_no)',[$id,$unit]);
    }

    private function flat($id,$action,$unit,$rev,$price,$flat,$hash) {
        $this->need($flat && (int)$flat['revision']===$rev,'Penawaran sudah berubah. Periksa kembali unit dan harganya.');
        $owner=(int)$flat['owner_id'];
        $amount=0;
        if ($action==='buy') {
            $this->need($owner!==$id && $flat['asking_price']!==NULL && (int)$flat['asking_price']===$price,'Unit sudah terjual atau harganya berubah.');
            $amount=-$price;$label='Beli hunian JR-'.$unit;
            $this->money($id,$amount);
            if ($owner) {
                $this->money($owner,$price);
                $this->query('UPDATE citizen_residences SET unit_no=0 WHERE citizen_id=? AND unit_no=?',[$owner,$unit]);
                $this->receipt($owner,'sale-'.$unit.'-'.$rev,$hash,'Penjualan hunian JR-'.$unit,$price);
            }
            $this->query('UPDATE citizen_flats SET owner_id=?,asking_price=NULL,revision=revision+1 WHERE unit_no=?',[$id,$unit]);
            $this->set_residence($id,$unit);
        } else {
            $this->need($owner===$id,'Hanya pemilik yang dapat mengatur unit.');
            if ($action==='list') $this->need($price>=1000000 && $price<=500000000,'Harga jual harus 1 juta hingga 500 juta koin.');
            else $this->need($flat['asking_price']!==NULL,'Unit belum ditawarkan.');
            $label=($action==='list'?'Tawarkan':'Batalkan penawaran').' JR-'.$unit;
            $this->query('UPDATE citizen_flats SET asking_price=?,revision=revision+1 WHERE unit_no=?',[$action==='list'?$price:NULL,$unit]);
        }
        return [$label,$amount];
    }
    private function player($id) {
        return $this->query('SELECT *,TIMESTAMPDIFF(SECOND,UTC_TIMESTAMP(),harvest_at) AS seconds_left FROM citizen_economy WHERE citizen_id=?',[$id])->row_array();
    }
    // These items remain owned by the subsystem that grants, places or delivers them.
    private function belongings($id,$wallet) {
        $home=$this->db->table_exists('citizen_homes')
            ? $this->query('SELECT welcome_plant,decoration_placed,mission_status FROM citizen_homes WHERE citizen_id=?',[$id])->row_array() : NULL;
        $work=$this->db->table_exists('citizen_work_state')
            ? $this->query('SELECT w.construction_kit,p.name AS project_name FROM citizen_work_state w LEFT JOIN world_projects p ON p.id=w.carrying_project_id WHERE w.citizen_id=?',[$id])->row_array() : NULL;
        $orders=$this->db->table_exists('citizen_market_orders')
            ? $this->query('SELECT order_key FROM citizen_market_orders WHERE citizen_id=? AND collected_at IS NOT NULL AND delivered_at IS NULL ORDER BY accepted_at',[$id])->result_array() : [];
        $deliveries=[];
        if ($orders) {
            $catalog=json_decode(file_get_contents(FCPATH.'game-src/market-orders.json'),TRUE,512,JSON_THROW_ON_ERROR);
            foreach ($orders as $row) {
                $order=$catalog[$row['order_key']]??NULL;
                if ($order) $deliveries[]=['item'=>$order['goods'][$order['item']],'customer'=>$order['customer'],'destination'=>$order['destination']];
            }
        }
        return [
            'starterTool'=>$wallet['tool_label'],
            'plantInBag'=>(int)($home['welcome_plant']??0),
            'plantOnShelf'=>!empty($home['decoration_placed']),
            'welcomeParcel'=>($home['mission_status']??'')==='carrying',
            'constructionKits'=>(int)($work['construction_kit']??0),
            'project'=>$work['project_name']??NULL,
            'marketDeliveries'=>$deliveries
        ];
    }

    private function snapshot($id) {
        $p=$this->player($id) ?: [];
        $wallet=$this->query('SELECT coin_balance,tool_label FROM citizen_starter_grants WHERE citizen_id=?',[$id])->row_array();
        $this->need($wallet,'Lengkapi profil untuk mengaktifkan dompet warga.');
        $goods=$this->query('SELECT item,quantity FROM citizen_goods WHERE citizen_id=? AND quantity>0',[$id])->result_array();
        $flats=$this->query('SELECT f.*,c.username FROM citizen_flats f LEFT JOIN citizens c ON c.id=f.owner_id ORDER BY f.unit_no')->result_array();
        $history=$this->query('SELECT description,amount,created_at FROM citizen_trade_receipts WHERE citizen_id=? ORDER BY created_at DESC LIMIT 12',[$id])->result_array();
        return ['citizenId'=>$id,'balance'=>(int)$wallet['coin_balance'],'cargo'=>!empty($p['cargo']),'harvestIn'=>empty($p['harvest_at'])?NULL:max(0,(int)$p['seconds_left']),
            'electric'=>!empty($p['electric_selected']),'ebike'=>!empty($p['ebike']),'awning'=>!empty($p['awning']),'sign'=>$p['installed_sign']??'',
            'residenceUnit'=>citizen_residence_unit($this->db,$id),'belongings'=>$this->belongings($id,$wallet),'goods'=>(object)array_column($goods,'quantity','item'),'tasks'=>self::TASKS,'designs'=>self::DESIGNS,'flats'=>$flats,'history'=>$history];
    }
    public function run($id,$cmd=NULL,$marketPage=NULL) {
        $debug=$this->db->db_debug;$this->db->db_debug=FALSE;
        try {
            $stall=in_array($cmd['action']??NULL,['offer_goods','buy_goods','withdraw_goods'],TRUE);
            if ($stall && !$this->db->table_exists('citizen_stall_offers')) throw new Market_order_error('Lapak warga belum tersedia.',503);
            if (!$this->db->trans_begin()) throw new RuntimeException('Economy transaction unavailable');
            if ($cmd!==NULL) {
                $action=$cmd['action']??'';$key=$cmd['key']??'';$value=$cmd['value']??'';
                $unit=$cmd['unit']??0;$rev=$cmd['revision']??0;$price=$cmd['price']??0;
                $property=in_array($action,['buy','list','withdraw','enter','reside'],TRUE);
                $offerId=$cmd['offerId']??0;
                if ($stall && (!is_int($offerId)||$offerId<0||($action==='offer_goods')!==($offerId===0))) throw new Market_order_error('Nomor titipan tidak valid.',422);
                if (!is_string($action)||!is_string($key)||!preg_match('/^[a-f0-9-]{32,36}$/D',$key)||!is_string($value)||!is_int($unit)||!is_int($rev)||!is_int($price)||(!$property&&!$stall&&!isset(self::TASKS[$action])))
                    throw new Market_order_error('Perintah ekonomi tidak valid.',422);
                $hash=hash('sha256',json_encode([$action,$unit,$rev,$price,$value]));
                if ($stall) {
                    $hash=hash('sha256',json_encode([$action,$offerId,$value,$price]));
                }
                // Lock the offer before the participating accounts, in a stable order.
                $offer=$stall && $offerId?$this->query('SELECT * FROM citizen_stall_offers WHERE id=? FOR UPDATE',[$offerId])->row_array():NULL;
                $flat=$property?$this->query('SELECT * FROM citizen_flats WHERE unit_no=? FOR UPDATE',[$unit])->row_array():NULL;
                $ids=[$id];
                if ($action==='buy'&&!empty($flat['owner_id'])) $ids[]=(int)$flat['owner_id'];
                if ($action==='buy_goods' && $offer) $ids[]=(int)$offer['seller_id'];
                sort($ids,SORT_NUMERIC);
                foreach (array_unique($ids) as $person) {
                    $owner=$this->query('SELECT is_active FROM citizens WHERE id=? FOR UPDATE',[$person])->row_array();
                    $this->need($owner && $owner['is_active'],'Akun transaksi tidak aktif.');
                }
                $past=$this->query('SELECT fingerprint FROM citizen_trade_receipts WHERE citizen_id=? AND request_key=?',[$id,$key])->row_array();
                if ($past) $this->need(hash_equals($past['fingerprint'],$hash),'Nomor transaksi sudah digunakan.');
                if (!$past || $action==='enter') {
                    $this->query('INSERT IGNORE INTO citizen_economy (citizen_id) VALUES (?)',[$id]);
                    if ($property && $action!=='reside') $this->check_location($id,'hunian',$action==='enter');
                    if ($action==='enter') {
                        $this->need($flat && (int)$flat['owner_id']===$id,'Kunci unit ini milik warga lain.');
                    } elseif ($stall) {
                        [$label,$amount]=$this->stall_action($id,$action,$value,$price,$offer,$hash);
                        $this->receipt($id,$key,$hash,$label,$amount);
                    } elseif ($action==='reside') {
                        $this->need($unit===0 || ($flat && (int)$flat['owner_id']===$id),'Pilih rumah milikmu sendiri.');
                        $this->set_residence($id,$unit);
                        $this->receipt($id,$key,$hash,'Alamat pulang · '.($unit?'JR-'.$unit:'Rumah jatah'),0);
                    } else {
                        [$label,$amount]=$property?$this->flat($id,$action,$unit,$rev,$price,$flat,$hash):$this->task($id,$action,$value,$this->player($id));
                        $this->receipt($id,$key,$hash,$label,$amount);
                    }
                }
            } else {
                $owner=$this->query('SELECT is_active FROM citizens WHERE id=?',[$id])->row_array();
                $this->need($owner && $owner['is_active'],'Akun warga tidak aktif.');
            }
            $result=$this->snapshot($id);
            if ($marketPage!==NULL && $this->db->table_exists('citizen_stall_offers')) {
                $result['stall']=$this->stall_board($id,max(0,min(1000000,(int)$marketPage)));
            }
            if (!$this->db->trans_status()||!$this->db->trans_commit()) throw new RuntimeException('Economy commit failed');
            return $result;
        } catch(Throwable $e) { $this->db->trans_rollback();throw $e; }
        finally { $this->db->db_debug=$debug; }
    }
}
