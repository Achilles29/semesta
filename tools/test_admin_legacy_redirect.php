<?php
if (PHP_SAPI !== 'cli') exit;
define('BASEPATH', dirname(__DIR__) . '/system/');
#[AllowDynamicProperties]
class CI_Controller {}
class AdminRedirect extends RuntimeException { public $target; public function __construct($target) { parent::__construct($target); $this->target = $target; } }
function site_url($path) { return 'https://example.test/' . $path; }
function redirect($target) { throw new AdminRedirect($target); }
require dirname(__DIR__) . '/application/controllers/Admin.php';
$admin = (new ReflectionClass('Admin'))->newInstanceWithoutConstructor();
$admin->input = new class {
    public function method($upper) { return 'GET'; }
    public function get($name, $clean) { return $_GET[$name] ?? NULL; }
};
$cases = array(
    array(array('view'=>'visitors','visitorDays'=>'30'), 'https://example.test/admin/visitors'),
    array(array('view'=>'visitors','visitorDays'=>'7','ideaQ'=>'leak'), 'https://example.test/admin/visitors?visitorDays=7'),
    array(array('view'=>'production','visitorDays'=>'30'), 'https://example.test/admin/production'),
    array(array('visitorDays'=>'30'), 'https://example.test/admin/overview'),
);
foreach ($cases as $case) {
    $_GET = $case[0];
    try { $admin->index(); throw new RuntimeException('Redirect tidak terjadi.'); }
    catch (AdminRedirect $result) { if ($result->target !== $case[1]) throw new RuntimeException('Redirect salah: ' . $result->target); }
}
echo "PASS admin legacy URLs: default visitorDays removed, nondefault filter scoped, other-page filter discarded, root clean.\n";
