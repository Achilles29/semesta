<?php
defined('BASEPATH') OR exit('No direct script access allowed');

trait Citizen_stall_operations
{
    private function stall_catalog() {
        $catalog=['sawi'=>['Ikat sawi',25000,75000]];
        foreach (self::DESIGNS as $item) {
            [$motif,$warna]=explode('-',$item);
            $catalog[$item]=['Papan '.($motif==='surya'?'matahari':'daun').' '.$warna,100000,300000];
        }
        return $catalog;
    }

    private function stall_board($id,$page) {
        $offset=12*$page;
        $offers=$this->query("SELECT o.id,o.item,o.price,c.username FROM citizen_stall_offers o JOIN citizens c ON c.id=o.seller_id
            WHERE o.status='open' AND c.is_active=1 AND o.seller_id<>? ORDER BY o.id DESC LIMIT 13 OFFSET ".$offset,[$id])->result_array();
        $mine=$this->query("SELECT id,item,price FROM citizen_stall_offers WHERE seller_id=? AND status='open' ORDER BY id DESC",[$id])->result_array();
        return ['catalog'=>$this->stall_catalog(),'mine'=>$mine,'offers'=>array_slice($offers,0,12),'more'=>count($offers)>12,'page'=>$page];
    }

    private function stall_action($id,$action,$item,$price,$offer,$hash) {
        $catalog=$this->stall_catalog();
        $this->check_location($id,'pasar',TRUE);
        if ($action==='offer_goods') {
            $this->need(isset($catalog[$item]),'Barang ini belum bisa dititipkan di lapak.');
            [$label,$min,$max]=$catalog[$item];
            $this->need($price>=$min && $price<=$max,'Harga di luar rentang lapak.');
            $counts=$this->query("SELECT COUNT(*) AS recent FROM citizen_stall_offers WHERE seller_id=? AND created_at>UTC_TIMESTAMP(6)-INTERVAL 24 HOUR",[$id])->row_array();
            $this->need((int)$counts['recent']<12,'Batas 12 titipan dalam 24 jam tercapai.');
            $open=$this->query("SELECT COUNT(*) AS total FROM citizen_stall_offers WHERE seller_id=? AND status='open'",[$id])->row_array();
            $this->need((int)$open['total']<3,'Tiga tempat di lapakmu sudah terisi.');
            $this->goods($id,$item,-1);
            $this->query('INSERT INTO citizen_stall_offers (seller_id,item,price,created_at) VALUES (?,?,?,UTC_TIMESTAMP(6))',[$id,$item,$price]);
            return ['Titip '.$label.' di pasar',0];
        }

        $this->need($offer && $offer['status']==='open','Barang sudah terjual atau diambil kembali. Segarkan lapak.');
        $seller=(int)$offer['seller_id'];
        $item=$offer['item'];
        $label=$catalog[$item][0];
        if ($action==='withdraw_goods') {
            $this->need($id===$seller,'Hanya penjual yang dapat mengambil titipannya.');
            $this->query("UPDATE citizen_stall_offers SET status='withdrawn',closed_at=UTC_TIMESTAMP(6) WHERE id=?",[$offer['id']]);
            $this->goods($seller,$item,1);
            return ['Ambil kembali '.$label,0];
        }
        $this->need($id!==$seller && $price===(int)$offer['price'],'Periksa kembali penjual dan harga barang.');
        $this->money($id,-$price);
        $this->goods($id,$item,1);
        $this->money($seller,$price);
        $this->query("UPDATE citizen_stall_offers SET status='sold',buyer_id=?,closed_at=UTC_TIMESTAMP(6) WHERE id=?",[$id,$offer['id']]);
        $this->receipt($seller,'stall-sale-'.$offer['id'],$hash,'Terjual di lapak · '.$label,$price);
        return ['Beli di lapak · '.$label,-$price];
    }
}
