<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Market_order_error extends RuntimeException {}

abstract class Citizen_trade_model extends CI_Model
{
    protected function query($sql, $args=array())
    {
        $result = $this->db->query($sql,$args);
        if ($result === FALSE) throw new RuntimeException('Market query failed.');
        return $result;
    }

    protected function check_location($id, $facility, $allowDoor=FALSE)
    {
        require_once APPPATH.'helpers/citizen_starter_helper.php';
        $published = $this->query("SELECT id FROM world_facilities WHERE city='jakarta' AND status='built' AND id=?",array($facility))->row_array();
        if (!$published) throw new Market_order_error('Fasilitas belum tersedia.',409);
        $parcels = json_decode(file_get_contents(FCPATH.'game-src/jakartawa-parcels.json'),TRUE,512,JSON_THROW_ON_ERROR);
        list($x,$z,$width,$depth,$front) = $parcels[$facility];
        $placed = citizen_world_placements($this->db)[$facility] ?? NULL;
        if ($placed) { $x=$placed['x']; $z=$placed['z']; $front=$placed['front']; }
        $doorZ=$allowDoor?$z+$front*($depth*.325+1.4):NULL;
        $this->check_point($id,$x,$z+$front*($depth/2+1.5),$doorZ);
    }

    protected function check_point($id,$x,$z,$doorZ=NULL)
    {
        $point = $this->query("SELECT x,z FROM citizen_presence WHERE citizen_id=? AND destination IN ('republic','jakarta') AND region='world' AND updated_at>=DATE_SUB(NOW(),INTERVAL 20 SECOND)",array($id))->row_array();
        if (!$point || (hypot($point['x']-$x,$point['z']-$z)>7 && ($doorZ===NULL || hypot($point['x']-$x,$point['z']-$doorZ)>3)))
            throw new Market_order_error('Dekati loket luar yang ditandai di peta.',409);
    }

}
