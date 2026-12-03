<?php
defined('BASEPATH') OR exit('No direct script access allowed');

function verification_email_defaults()
{
    return array(
        'subject' => 'Verifikasi email Republik WkWkWk',
        'body' => "Halo {nama},\n\nKlik tautan ini untuk mengaktifkan akun warga:",
        'linkLabel' => 'Verifikasi email',
    );
}

function verification_email_fields($input)
{
    $fields = array();
    foreach (array('subject'=>150, 'body'=>4000, 'linkLabel'=>80) as $field=>$limit) {
        $value = $input[$field] ?? NULL;
        if (!is_string($value)) return NULL;
        $value = str_replace("\r\n", "\n", $value);
        $controls = $field === 'body' ? '/[\x00-\x09\x0B-\x1F\x7F]/' : '/[[:cntrl:]]/';
        if (preg_match($controls, $value)) return NULL;
        $value = trim($value);
        if ($value === '' || mb_strlen($value, 'UTF-8') > $limit) return NULL;
        $fields[$field] = $value;
    }
    return $fields;
}

function verification_email_template($stored)
{
    return verification_email_fields(json_decode((string)$stored, TRUE)) ?? verification_email_defaults();
}
