<?php
// Offline controller contracts; SMTP is unavailable and no provider request is made.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
define('BASEPATH', __DIR__); define('FCPATH', dirname(__DIR__) . '/');
class CI_Controller { public $session, $db, $semesta, $output, $load, $input, $config; }
require FCPATH . 'application/controllers/Api.php';
require FCPATH . 'application/helpers/avatar_v15_helper.php';
class AuthOutput { public $status=200,$body=''; function set_header($s){return $this;} function set_content_type(...$args){return $this;} function set_status_header($s){$this->status=$s;return $this;} function set_output($s){$this->body=$s;return $this;} }
class AuthSession { public $values=array(),$regenerated=FALSE; function userdata($k){return $this->values[$k]??NULL;} function set_userdata($k,$v){$this->values[$k]=$v;} function unset_userdata($k){unset($this->values[$k]);} function sess_regenerate($v){$this->regenerated=TRUE;} }
class AuthDb { public $conn_id=TRUE,$active=1; function table_exists($n){return TRUE;} function select($v){return $this;} function where($k,$v){return $this;} function get($n){return $this;} function row_array(){return array('is_active'=>$this->active);} function count_all_results($t){return 1;} function field_exists($f,$t){return TRUE;} }
class AuthRepo {
    public $row=NULL,$required='0';
    function find_citizen_by_username($u){return $this->row && $this->row['username']===$u?$this->row:NULL;}
    function find_citizen_by_email($e){return $this->row && $this->row['email']===$e?$this->row:NULL;}
    function find_citizen_by_verification_hash($h){return $this->row && ($this->row['verification_token_hash']??NULL)===$h && strtotime($this->row['verification_expires_at'])>time()?$this->row:NULL;}
    function create_citizen($r){$this->row=$r+array('id'=>9,'is_active'=>1);return 9;}
    function get_citizen_profile($id){$r=$this->row;unset($r['password_hash']);return $r;}
    function update_citizen($id,$r){$this->row=array_replace($this->row,$r);return TRUE;}
    function get_app_setting($k,$d=NULL){return $k==='require_email_verification'?$this->required:$d;}
}
class AuthLoad { public $view=NULL; function helper($n){} function view($name,$data){$this->view=$data;return $data;} }
class AuthInput { public $query=array(); function get($k,...$args){return $this->query[$k]??NULL;} }
class AuthConfig { function load(...$args){} function item(...$args){return '';} }
function check_auth($ok,$message){if(!$ok)throw new RuntimeException($message);}
function api_fixture(){
    $a=(new ReflectionClass('Api'))->newInstanceWithoutConstructor();$a->output=new AuthOutput();$a->session=new AuthSession();$a->db=new AuthDb();$a->semesta=new AuthRepo();$a->load=new AuthLoad();$a->config=new AuthConfig();$a->input=new AuthInput();return $a;
}
function action($a,$payload){$a->output=new AuthOutput();$fn=new ReflectionMethod('Api','citizen_action');$fn->setAccessible(TRUE);$fn->invoke($a,$payload);return $a->output;}
foreach(array('SEMESTA_SMTP_HOST','SEMESTA_SMTP_USER','SEMESTA_SMTP_PASSWORD','SEMESTA_MAIL_FROM','SEMESTA_ADMIN_USERNAME','SEMESTA_ADMIN_PASSWORD_HASH') as $key)putenv($key.'=');
putenv('SEMESTA_AUTH_CONFIG_FILE='.__DIR__.'/nonexistent-auth-fixture.php');
$preset=json_decode(file_get_contents(FCPATH.'game-src/avatar-v15-presets.json'),TRUE)[0]['config'];
$registration=array('action'=>'register','username'=>'fixture','email'=>'fixture@example.invalid','password'=>'fixture-password-123','displayName'=>'Fixture Warga','gender'=>'laki-laki','occupation'=>'petani','avatar'=>'petani','house'=>'rumah-kayu','avatarConfig'=>$preset);
$a=api_fixture();check_auth(action($a,$registration)->status===201,'Valid registration failed');
check_auth($a->semesta->row['email_verified']===0,'Gate-disabled registration falsely verified email');
check_auth($a->session->regenerated && $a->session->userdata('citizen_id')===9,'Registration did not rotate and establish session');
check_auth(action($a,array('action'=>'login','username'=>'fixture@example.invalid','password'=>'fixture-password-123'))->status===200,'Email login should work with gate off');
$a->semesta->required='1';check_auth(action($a,array('action'=>'login','username'=>'fixture','password'=>'fixture-password-123'))->status===403,'Unverified login bypassed required verification');
$a->semesta->required='0';check_auth(action($a,array('action'=>'login','username'=>'fixture','password'=>'incorrect-password'))->status===401,'Wrong password accepted');
check_auth(action($a,$registration)->status===409,'Duplicate registration accepted');
foreach(array('gender','occupation','avatarConfig') as $field){$bad=$registration;unset($bad[$field]);$b=api_fixture();check_auth(action($b,$bad)->status===422 && !$b->semesta->row,'Missing onboarding field was stored: '.$field);}
$b=api_fixture();$b->semesta->required='1';check_auth(action($b,$registration)->status===503 && !$b->semesta->row,'SMTP-unavailable registration created trapped account');
$a->semesta->row['verification_token_hash']='oldhash';$a->semesta->row['verification_expires_at']='2027-01-01 00:00:00';
check_auth(action($a,array('action'=>'resend','email'=>'fixture@example.invalid'))->status===503,'Unconfigured SMTP should be reported');
check_auth($a->semesta->row['verification_token_hash']==='oldhash','Failed resend invalidated old token');
check_auth(action($a,array('action'=>'resend','email'=>'fixture@example.invalid'))->status===429,'Resend cooldown missing');
$bad=$registration;$bad['email']=array('bad');check_auth(action(api_fixture(),$bad)->status===422,'Malformed payload should be rejected');
$a->session->set_userdata('citizen_id',9);$a->db->active=0;check_auth(action($a,array('action'=>'update_avatar','avatarConfig'=>$preset))->status===403,'Inactive citizen changed avatar');
function base_url($p=''){return 'http://localhost/project/'.$p;}
function site_url($p=''){return base_url($p);}
function redirect($url){$GLOBALS['fixture_redirect']=$url;return $url;}
function invoke_auth($a,$method){$a->output=new AuthOutput();$fn=new ReflectionMethod('Api',$method);$fn->setAccessible(TRUE);$fn->invoke($a,'GET');}
putenv('SEMESTA_GOOGLE_CLIENT_ID=fixture-client');putenv('SEMESTA_GOOGLE_CLIENT_SECRET=fixture-secret');
$g=api_fixture();invoke_auth($g,'google_sso');
parse_str(parse_url($GLOBALS['fixture_redirect'],PHP_URL_QUERY),$query);
check_auth($query['state']===$g->session->userdata('google_oauth_state') && strlen($query['state'])===64,'OAuth state missing');
check_auth($query['redirect_uri']==='http://localhost/project/api?resource=google_sso&action=callback','OAuth redirect differs from callback endpoint');
$g->input->query=array('action'=>'callback','state'=>'invalid');invoke_auth($g,'google_sso');
check_auth($g->output->status===400 && !$g->session->userdata('google_oauth_state'),'OAuth mismatch was not rejected and consumed');
foreach(array('expired','cancelled') as $case){
    $g=api_fixture();$g->session->set_userdata('google_oauth_state','fixture-state');$g->session->set_userdata('google_oauth_started',time()-($case==='expired'?601:0));
    $g->input->query=array('action'=>'callback','state'=>'fixture-state','error'=>'access_denied');invoke_auth($g,'google_sso');
    check_auth($g->output->status===400 && !$g->session->userdata('google_oauth_state'),'Expired/cancelled OAuth should fail before network');
}
$v=api_fixture();$v->semesta->row=$a->semesta->row;$token=str_repeat('a',64);$v->input->query=array('token'=>$token);
$v->semesta->row['verification_token_hash']=hash('sha256',$token);$v->semesta->row['verification_expires_at']=date('Y-m-d H:i:s',time()+3600);
invoke_auth($v,'verify_email');check_auth($v->semesta->row['email_verified']===1 && $v->semesta->row['verification_token_hash']===NULL,'Email token was not verified and consumed');
invoke_auth($v,'verify_email');check_auth($v->output->status===400,'Email token replay succeeded');
echo "PASS offline auth: registration, email login, password rejection, verification gate, required profile, duplicate identity, unavailable mail, resend cooldown, malformed input, inactive account.\n";
echo "PASS offline OAuth: random state, matching callback URI, state mismatch/expiry/cancellation; email verification consumes token and rejects replay. No provider requests.\n";

// Exercise the settings controller with the real encryption library and a disposable settings store.
define('APPPATH', FCPATH.'application/');
define('MB_ENABLED', extension_loaded('mbstring'));
require FCPATH.'system/libraries/Encryption.php';
function is_php($version) { return version_compare(PHP_VERSION, $version, '>='); }
function log_message($level, $message) {}
class SettingsRepo extends AuthRepo {
    public $settings = array();
    function replace_app_setting($key, $previous, $value) {
        if (($this->settings[$key] ?? NULL) !== $previous) return 0;
        $this->settings[$key] = $value;
        return 1;
    }
    function get_app_setting($key, $default=NULL) { return $this->settings[$key] ?? $default; }
    function set_app_setting($key, $value) { $this->settings[$key] = $value; return TRUE; }
}
class SettingsConfig extends AuthConfig {
    public $key;
    function item(...$args) { return $this->key; }
}
class SettingsLoad extends AuthLoad {
    function library($name) {}
}
function settings_request($api, $method, $payload=NULL) {
    $api->output = new AuthOutput();
    $fn = new ReflectionMethod('Api','mail_settings');
    $fn->setAccessible(TRUE);
    $fn->invoke($api, $method, $payload);
    return json_decode($api->output->body, TRUE);
}
foreach (array('SEMESTA_GOOGLE_CLIENT_ID','SEMESTA_GOOGLE_CLIENT_SECRET','SEMESTA_SMTP_PORT','SEMESTA_SMTP_CRYPTO','SEMESTA_MAIL_FROM_NAME') as $key) putenv($key.'=');
$api = api_fixture();
$api->semesta = new SettingsRepo();
$api->config = new SettingsConfig();
$api->config->key = bin2hex(random_bytes(32));
$api->load = new SettingsLoad();
$api->encryption = new CI_Encryption(array('key'=>$api->config->key));
settings_request($api,'GET');
check_auth($api->output->status === 401, 'Guest could read provider settings');
$api->session->set_userdata('semesta_admin',TRUE);
$initial = settings_request($api,'GET');
$gate = array('csrfToken'=>$initial['csrfToken'],'section'=>'verification','requireEmailVerification'=>TRUE);
settings_request($api,'POST',$gate);
check_auth($api->output->status === 422, 'Verification enabled before SMTP was configured');
$google = array('section'=>'google','fields'=>array('client_id'=>'fixture.apps.googleusercontent.com','client_secret'=>'fixture-oauth-private'));
settings_request($api,'POST',$google);
check_auth($api->output->status === 403 && !$api->semesta->settings, 'Missing CSRF accepted');
$google['revision'] = $initial['revision']['google'];
$google['csrfToken'] = $initial['csrfToken'];
$after = settings_request($api,'POST',$google);
check_auth($after['googleSsoConfigured'] && $after['googleHasSecret'] && !isset($after['google']['client_secret']), 'Google status invalid');
check_auth(strpos($api->output->body,'fixture-oauth-private') === FALSE, 'Google secret returned');
$mail = array('section'=>'smtp','revision'=>$initial['revision']['smtp'],'csrfToken'=>$initial['csrfToken'],'fields'=>array('host'=>'smtp.example.invalid','port'=>'587','crypto'=>'tls','username'=>'sample','password'=>'fixture-mail-private','from'=>'mail@example.invalid','from_name'=>'Republik'));
$after = settings_request($api,'POST',$mail);
check_auth($after['smtpConfigured'] && $after['googleSsoConfigured'] && !$after['requireEmailVerification'], 'Provider save changed other settings');
$stored = $api->semesta->settings['auth_provider_smtp'];
check_auth(strpos($stored,'fixture-mail-private') === FALSE && strpos($api->output->body,'fixture-mail-private') === FALSE, 'Plaintext mail secret exposed');
settings_request($api,'POST',$mail);
check_auth($api->output->status === 409, 'Stale provider edit overwrote a newer configuration');
$mail['revision'] = $after['revision']['smtp'];
$mail['fields']['password'] = '';
$mail['fields']['from_name'] = 'Republik Warga';
$after = settings_request($api,'POST',$mail);
$roundtrip = json_decode($api->encryption->decrypt($api->semesta->settings['auth_provider_smtp']),TRUE);
check_auth($roundtrip['password'] === 'fixture-mail-private' && $roundtrip['from_name'] === 'Republik Warga', 'Edit lost saved password');
$mail['fields']['host'] = 'other.example.invalid';
settings_request($api,'POST',$mail);
check_auth($api->output->status === 422, 'New connection reused old secret');
$verified = settings_request($api,'POST',$gate);
check_auth($verified['requireEmailVerification'] && $verified['googleSsoConfigured'], 'Verification switch failed after configuring SMTP');
invoke_auth($api,'auth_options');
$options = json_decode($api->output->body, TRUE);
check_auth($options['emailDeliveryAvailable'] && $options['googleAvailable'] && count($options) === 4, 'Player options did not use saved configuration');
echo "PASS admin provider settings: authorization, CSRF, encrypted save/reload, secret retention/redaction, independent services and player readiness.\n";

// Capture the message produced by the normal registration and resend paths, without SMTP.
class VerificationMailFixture {
    public $title, $html, $plain, $count=0;
    function initialize($options) {}
    function from($address, $name) {}
    function to($recipient) {}
    function subject($subject) { $this->title=$subject; }
    function message($body) { $this->html=$body; }
    function set_alt_message($body) { $this->plain=$body; }
    function send($clear) { $this->count++; return TRUE; }
}
$fields = array('subject'=>'Selamat datang di Republik', 'body'=>"Halo {nama},\nYuk aktifkan akunmu!", 'linkLabel'=>'Aktifkan & masuk');
$edit = array('section'=>'emailTemplate','csrfToken'=>$initial['csrfToken'],'revision'=>$initial['revision']['emailTemplate'],'fields'=>$fields);
check_auth($initial['emailTemplate']['subject']==='Verifikasi email Republik WkWkWk','Default subject missing');
$custom = settings_request($api,'POST',$edit);
check_auth($custom['emailTemplate']===$fields && $custom['requireEmailVerification'] && $custom['smtpConfigured'],'Template save changed other settings');
check_auth(settings_request($api,'GET')['emailTemplate']===$fields,'Template failed to reload');
settings_request($api,'POST',$edit);
check_auth($api->output->status===409,'Stale copy overwrote template');
$edit['revision']=$custom['revision']['emailTemplate'];
$edit['fields']['subject']="Baris satu\nBaris dua";
settings_request($api,'POST',$edit);
check_auth($api->output->status===422,'Multiline subject accepted');
$api->email = new VerificationMailFixture();
$registration['displayName']='Rani & Dodi';
check_auth(action($api,$registration)->status===201,'Register with custom message failed');
$notice = json_decode($api->output->body, TRUE);
check_auth($notice['verificationRequired'] && strpos($notice['message'],'folder Spam')!==FALSE, 'Missing spam guidance after email registration');
check_auth($api->email->title===$fields['subject'] && strpos($api->email->html,'Rani &amp; Dodi')!==FALSE
    && strpos($api->email->html,'Aktifkan &amp; masuk')!==FALSE && strpos($api->email->plain,'48 jam')!==FALSE,'Custom verification message lost text or escaping');
preg_match('/token=([a-f0-9]{64})/',$api->email->plain,$firstToken);
check_auth(isset($firstToken[1]) && hash('sha256',$firstToken[1])===$api->semesta->row['verification_token_hash'],'Message link differs from registration token');
check_auth(action($api,array('action'=>'resend','email'=>$registration['email']))->status===200 && $api->email->count===2,'Resend with custom template failed');
check_auth(strpos($api->email->plain,$firstToken[1])===FALSE && strpos($api->email->plain,'Yuk aktifkan akunmu!')!==FALSE,'Resend did not use fresh link with saved copy');
echo "PASS verification email editor: defaults, save/reload, conflict, single-line subject, registration/resend message capture, personalization, link and expiry.\n";
