<?php
defined('BASEPATH') OR exit('No direct script access allowed');

require_once APPPATH.'models/Citizen_trade_model.php';

class Market_order_model extends Citizen_trade_model
{
    public function run($id, $payload=NULL)
    {
        $catalog=json_decode(file_get_contents(FCPATH.'game-src/market-orders.json'),TRUE,512,JSON_THROW_ON_ERROR);
        $debug=$this->db->db_debug; $this->db->db_debug=FALSE;
        try {
            if (!$this->db->trans_begin()) throw new RuntimeException('Market transaction unavailable.');
            // Serialize all three contracts for this account, including the very first acceptance.
            $owner=$this->query('SELECT is_active FROM citizens WHERE id=? FOR UPDATE',array($id))->row_array();
            if (!$owner || !(int)$owner['is_active']) throw new Market_order_error('Akun warga tidak aktif.',403);
            $wallet=$this->query('SELECT coin_balance FROM citizen_starter_grants WHERE citizen_id=? FOR UPDATE',array($id))->row_array();
            if (!$wallet) throw new Market_order_error('Lengkapi profil dan ambil paket awal warga terlebih dahulu.',409);
            $balance=(int)$wallet['coin_balance'];
            $rows=$this->query('SELECT order_key,accepted_at,collected_at,delivered_at,reward FROM citizen_market_orders WHERE citizen_id=?',array($id))->result_array();
            $progress=array();
            foreach ($rows as $row) $progress[$row['order_key']]=$row['delivered_at']?'delivered':($row['collected_at']?'carrying':'accepted');
            if ($payload!==NULL) {
                $key=$payload['order']??NULL; $action=$payload['action']??NULL;
                if (!is_string($key)||!isset($catalog[$key])||!in_array($action,array('accept','collect','deliver'),TRUE))
                    throw new Market_order_error('Pesanan atau aksi tidak dikenal.',422);
                $order=$catalog[$key]; $phase=$progress[$key]??NULL;
                // Each transition is monotonic. A repeated successful operation returns current state.
                if ($action==='accept' && !$phase) {
                    if (in_array('accepted',$progress,TRUE)||in_array('carrying',$progress,TRUE)) throw new Market_order_error('Selesaikan pesanan yang sedang dibawa.',409);
                    $this->check_location($id,'pasar');
                    $this->query('INSERT INTO citizen_market_orders (citizen_id,order_key,accepted_at,reward) VALUES (?,?,UTC_TIMESTAMP(6),?)',array($id,$key,$order['reward']));
                    $progress[$key]='accepted';
                } elseif ($action==='collect') {
                    if (!$phase) throw new Market_order_error('Ambil pesanan di pasar dahulu.',409);
                    if (($payload['item']??NULL)!==$order['item']) throw new Market_order_error('Barang itu berbeda dari yang dipesan. Coba periksa lagi.',422);
                    if ($phase==='accepted') {
                        $this->check_location($id,$order['pickup']);
                        $this->query('UPDATE citizen_market_orders SET collected_at=UTC_TIMESTAMP(6) WHERE citizen_id=? AND order_key=?',array($id,$key));
                        $progress[$key]='carrying';
                    }
                } elseif ($action==='deliver' && $phase!=='delivered') {
                    if ($phase!=='carrying') throw new Market_order_error('Ambil barang yang dipesan dahulu.',409);
                    $this->check_location($id,$order['destination']);
                    $receipt=array_column($rows,NULL,'order_key')[$key];
                    $this->query('UPDATE citizen_starter_grants SET coin_balance=coin_balance+? WHERE citizen_id=?',array((int)$receipt['reward'],$id));
                    $this->query('UPDATE citizen_market_orders SET delivered_at=UTC_TIMESTAMP(6) WHERE citizen_id=? AND order_key=?',array($id,$key));
                    $balance+=(int)$receipt['reward']; $progress[$key]='delivered';
                }
            }
            // Quotes are fixed at acceptance, even if a later build changes the pilot rates.
            foreach ($rows as $row) if (isset($catalog[$row['order_key']])) $catalog[$row['order_key']]['reward']=(int)$row['reward'];
            if (!$this->db->trans_status()||!$this->db->trans_commit()) throw new RuntimeException('Market commit failed.');
            return array('orders'=>$catalog,'progress'=>(object)$progress,'balance'=>$balance,'citizenId'=>$id);
        } catch(Throwable $error) { $this->db->trans_rollback(); throw $error; }
        finally { $this->db->db_debug=$debug; }
    }
}
