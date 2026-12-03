<?php
defined('BASEPATH') OR exit('No direct script access allowed');

/** Item identities, not job privileges. Changing profession never issues a second grant. */
function citizen_starter_tool($occupation)
{
    $tools = array(
        'pelajar'=>array('study-kit','Buku dan alat tulis'), 'mahasiswa'=>array('study-kit','Buku dan alat tulis'),
        'guru'=>array('teaching-kit','Perangkat mengajar'), 'asn'=>array('office-kit','Perangkat administrasi'),
        'tni'=>array('field-kit','Perlengkapan lapangan'), 'polri'=>array('patrol-kit','Buku patroli dan peluit'),
        'tenaga-kesehatan'=>array('care-kit','Tas pertolongan'), 'petani'=>array('farm-kit','Cangkul dan penyiram'),
        'nelayan'=>array('fishing-kit','Pancing dan kotak alat'), 'peternak'=>array('livestock-kit','Peralatan kandang'),
        'pedagang'=>array('trade-kit','Buku stok dan tas dagang'), 'pekerja-swasta'=>array('office-kit','Perangkat administrasi'),
        'buruh'=>array('work-kit','Kotak alat dan sarung tangan'), 'konstruksi'=>array('work-kit','Kotak alat dan sarung tangan'),
        'pengemudi'=>array('driver-kit','Kotak perkakas kendaraan'), 'koki'=>array('cook-kit','Peralatan masak dasar'),
        'pekerja-kreatif'=>array('art-kit','Buku sketsa dan alat gambar'),
        'pekerja-rumah-tangga'=>array('household-kit','Peralatan rumah tangga'), 'ibu-rumah-tangga'=>array('household-kit','Peralatan rumah tangga'),
        'pencari-kerja'=>array('citizen-kit','Tas dan buku warga'), 'pensiunan'=>array('citizen-kit','Tas dan buku warga'),
        'lainnya'=>array('citizen-kit','Tas dan buku warga'), 'tidak-menyebutkan'=>array('citizen-kit','Tas dan buku warga')
    );
    return $tools[$occupation] ?? array('citizen-kit','Tas dan buku warga');
}

// Parcel numbering is part of the address contract. Gaps are vacant lots,
// never a reason to move a neighbour when an account is added or removed.
function citizen_world_placements($db)
{
    if (!$db->table_exists('world_scenes')) return array();
    $row=$db->query("SELECT scene_json FROM world_scenes WHERE region='jakartawa_placements'")->row_array();
    if (!$row) return array();
    $placements=json_decode($row['scene_json'], TRUE);
    if (!is_array($placements)) throw new RuntimeException('Data posisi aset Jakartawa tidak valid.');
    return $placements;
}

function citizen_subsidy_plot($number, array $placements = array())
{
    $index = (int)$number - 1;
    static $plan;
    if ($plan === NULL) $plan = json_decode(file_get_contents(__DIR__.'/../../game-src/griya-layout.json'), TRUE);
    $pair = intdiv($index, 2);
    $street = intdiv($pair, $plan['columns']);
    $front = $index % 2 === 0 ? 1 : -1;
    $x = $plan['firstColumnX'] + $plan['lotSize'] * ($pair % $plan['columns']) + $plan['blockWidth'] * intdiv($street, $plan['lanesPerBlock']);
    $z = $plan['firstLaneZ'] + 2 * $plan['lotSize'] * ($street % $plan['lanesPerBlock']) - $front * intdiv($plan['lotSize'], 2);
    return array('number'=>(int)$number) + ($placements['subsidy-'.$number] ?? array('x'=>$x, 'z'=>$z, 'front'=>$front));
}

function citizen_subsidy_door(array $plot)
{
    return array('x'=>$plot['x'], 'z'=>$plot['z'] + 5 * $plot['front']);
}

function citizen_residence_unit($db, $citizenId)
{
    if (!$db->table_exists('citizen_residences')) return 0;
    $row = $db->query('SELECT f.unit_no FROM citizen_residences r JOIN citizen_flats f ON f.unit_no=r.unit_no AND f.owner_id=r.citizen_id WHERE r.citizen_id=?', [(int)$citizenId])->row_array();
    return (int)($row['unit_no'] ?? 0);
}
