<?php
defined('BASEPATH') OR exit('No direct script access allowed');

function republic_city_activity($db, $includePlayers = FALSE)
{
    $centers = array('jakarta'=>array(0,0),'bandung'=>array(-1000,-430),'semarang'=>array(1450,-1450),'surabaya'=>array(1100,300),'makassar'=>array(-1150,1550));
    $counts = array_fill_keys(array_keys($centers), 0);
    $players = array();
    $rows = $db->query("SELECT p.destination,p.region,p.x,p.z,c.username,c.id FROM citizen_presence p JOIN citizens c ON c.id=p.citizen_id WHERE c.is_active=1 AND p.updated_at>DATE_SUB(NOW(), INTERVAL 20 SECOND)")->result_array();
    foreach ($rows as $row) {
        $private = $row['region'] === 'private-home';
        $x = (float)$row['x']; $z = (float)$row['z'];
        $city = $row['destination'];
        if ($private) {
            $city = 'jakarta';
            if ($includePlayers) {
                require_once APPPATH.'helpers/citizen_starter_helper.php';
                $door = citizen_subsidy_door(citizen_subsidy_plot($row['id'],$placements ?? ($placements=citizen_world_placements($db))));
                $x = $door['x']; $z = $door['z'];
            }
        } elseif (!isset($centers[$city])) {
            $nearest = INF;
            foreach ($centers as $id=>$center) {
                $distance = hypot($x-$center[0],$z-$center[1]);
                if ($distance < $nearest) { $nearest=$distance; $city=$id; }
            }
        }
        $counts[$city]++;
        if ($includePlayers) $players[] = array('id'=>(int)$row['id'],'username'=>$row['username'],'city'=>$city,'x'=>$x,'z'=>$z,'inside'=>$private,'inBuilding'=>$row['region']==='public-building');
    }
    return $includePlayers ? $players : $counts;
}
