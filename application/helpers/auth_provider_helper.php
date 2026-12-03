<?php
defined('BASEPATH') OR exit('No direct script access allowed');

function auth_provider_input($section, $fields, $current)
{
    $smtp = $section === 'smtp';
    $secret = $smtp ? 'password' : 'client_secret';
    $keys = $smtp ? array('host','port','crypto','username','password','from','from_name') : array('client_id','client_secret');
    $next = array();
    foreach ($keys as $key) {
        $value = $fields[$key] ?? NULL;
        if (!is_string($value) || strlen($value) > 2048 || preg_match('/[[:cntrl:]]/', $value)) {
            throw new InvalidArgumentException('Periksa isian '.$key.'.');
        }
        $next[$key] = $key === $secret ? $value : trim($value);
    }
    if ($next[$secret] === '') {
        $identity = $smtp ? array('host','username','port','crypto') : array('client_id');
        foreach ($identity as $key) {
            if ((string) $current[$key] !== $next[$key]) throw new InvalidArgumentException('Isi kredensial rahasia untuk koneksi baru ini.');
        }
        $next[$secret] = $current[$secret];
    }
    if ($next[$secret] === '') throw new InvalidArgumentException('Isi kredensial rahasia dari penyedia.');
    if (!$smtp) {
        if ($next['client_id'] === '') throw new InvalidArgumentException('Isi Client ID Google.');
        return $next;
    }
    if (!filter_var($next['host'], FILTER_VALIDATE_DOMAIN, FILTER_FLAG_HOSTNAME)
        || !ctype_digit($next['port']) || (int)$next['port'] < 1 || (int)$next['port'] > 65535
        || !in_array($next['crypto'], array('tls','ssl'), TRUE)) {
        throw new InvalidArgumentException('Periksa hostname, port dan enkripsi SMTP.');
    }
    if ($next['username'] === '' || !filter_var($next['from'], FILTER_VALIDATE_EMAIL)) {
        throw new InvalidArgumentException('Isi username SMTP dan alamat pengirim yang valid.');
    }
    if ($next['from_name'] === '') $next['from_name'] = 'Republik WkWkWk';
    return $next;
}
