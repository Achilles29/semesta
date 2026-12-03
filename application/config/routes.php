<?php
defined('BASEPATH') OR exit('No direct script access allowed');

/*
| -------------------------------------------------------------------------
| URI ROUTING
| -------------------------------------------------------------------------
| This file lets you re-map URI requests to specific controller functions.
|
| Typically there is a one-to-one relationship between a URL string
| and its corresponding controller class/method. The segments in a
| URL normally follow this pattern:
|
|	example.com/class/method/id/
|
| In some instances, however, you may want to remap this relationship
| so that a different class/function is called than the one
| corresponding to the URL.
|
| Please see the user guide for complete details:
|
|	https://codeigniter.com/userguide3/general/routing.html
|
| -------------------------------------------------------------------------
| RESERVED ROUTES
| -------------------------------------------------------------------------
|
| There are three reserved routes:
|
|	$route['default_controller'] = 'welcome';
|
| This route indicates which controller class should be loaded if the
| URI contains no data. In the above example, the "welcome" class
| would be loaded.
|
|	$route['404_override'] = 'errors/page_missing';
|
| This route will tell the Router which controller/method to use if those
| provided in the URL cannot be matched to a valid route.
|
|	$route['translate_uri_dashes'] = FALSE;
|
| This is not exactly a route, but allows you to automatically route
| controller and method names that contain dashes. '-' isn't a valid
| class or method name character, so it requires translation.
| When you set this option to TRUE, it will replace ALL dashes in the
| controller and method URI segments.
|
| Examples:	my-controller/index	-> my_controller/index
|		my-controller/my-method	-> my_controller/my_method
*/
$route['default_controller'] = 'game';
$route['api'] = 'api/index';
$route['admin'] = 'admin/index';
$route['admin/overview'] = 'admin/overview';
$route['admin/avatars'] = 'admin/avatars';
$route['admin/active-map'] = 'admin/active_map';
$route['admin/world'] = 'admin/world';
$route['admin/shared-world'] = 'admin/shared_world';
$route['admin/development'] = 'admin/development';
$route['admin/production'] = 'admin/production';
$route['admin/objects'] = 'admin/objects';
$route['admin/ideas'] = 'admin/ideas';
$route['admin/citizens'] = 'admin/citizens';
$route['admin/visitors'] = 'admin/visitors';
$route['admin/settings/email'] = 'admin/settings_email';
$route['admin/settings/google'] = 'admin/settings_google';
$route['admin/settings'] = 'admin/settings';
$route['admin/login'] = 'admin/legacy_login';
$route['admin/login.php'] = 'admin/legacy_login';
$route['admin/logout'] = 'admin/logout';
// REQUEST_URI remains the original asset URL after an Apache internal rewrite.
$route['(?i)(assets/game/(?:assets/.*|\.vite/.*)|(?:public|assets/game)/audio/produksi/.*|game-src/(?:production-|admin-)[^/]*|docs/(?:record|script)/.*)'] = 'admin/production_asset/$1';
$route['404_override'] = '';
$route['translate_uri_dashes'] = FALSE;
