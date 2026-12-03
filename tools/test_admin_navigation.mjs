import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';

const php=process.env.PHP_BINARY || (process.platform==='win32'?'C:/xampp/php/php.exe':'php');
const views=['overview','avatars','world','active-map','shared-world','development','production','objects','ideas','citizens','visitors','settings','settings/email','settings/google'];
const bases=['http://localhost/project/','http://localhost:8080/project/','http://127.0.0.1/project/','http://localhost/','https://example.test/','http://localhost/project/index.php/'];
const routes=readFileSync('application/config/routes.php','utf8');
const controller=readFileSync('application/controllers/Admin.php','utf8');
const layout=readFileSync('application/views/admin.php','utf8');
for(const view of views){
  const method=view.replace(/[-/]/g,'_');
  assert.ok(routes.includes("$route['admin/"+view+"'] = 'admin/"+method+"';"),view+': dedicated route');
  assert.ok(controller.includes('public function '+method+'()'),view+': dedicated controller action');
  assert.ok(readFileSync('application/views/admin_pages/'+view+'.php','utf8').includes('id="adminView-'+view+'"'),view+': dedicated template');
  const direct=spawnSync(php,['index.php','admin',method],{encoding:'utf8'});
  assert.equal(direct.status,0,direct.stderr);
  assert.ok(direct.stdout.includes('/admin/'+view+'"'),view+': direct action keeps destination through admin login');
}
assert.ok(layout.includes("include __DIR__ . '/admin_pages/' . $admin_page . '.php'"),'Shared shell includes one page template');
assert.ok(!controller.includes('public function index($page'),'One index action must not render all pages');
for(const base of bases){
  for(const view of views){
    const result=spawnSync(php,['tools/render_admin_test_fixture.php',base,view],{encoding:'utf8'});
    assert.equal(result.status,0,result.stderr);
    const html=result.stdout;
    const nav=html.match(/<nav class="admin-nav"[\s\S]*?<\/nav>/)?.[0];
    assert.ok(nav,'Sidebar must render');
    for(const item of views)assert.ok(nav.includes('href="'+base+'admin/'+item+'"'),view+': '+item+' link at '+base);
    assert.deepEqual([...html.matchAll(/id="adminView-([^"]+)"/g)].map(match=>match[1]),[view],view+': only active page content should render');
    assert.match(html,new RegExp('data-admin-page="'+view+'"'));
    assert.ok(nav.includes('href="'+base+'admin/'+view+'" class="active" data-admin-view="'+view+'"'),view+': active sidebar');
    assert.ok(!nav.includes('?view='),'Sidebar must use standalone page paths');
    assert.ok(html.includes('id="adminMenuToggle"')&&html.includes('aria-expanded="false"'),'Mobile menu control');
  }
}
const source=readFileSync('game-src/admin-main.js','utf8');
assert.match(source,/const page=document\.body\.dataset\.adminPage/);
assert.match(source,/if\(page==='avatars'\)void initAvatarStudio\(\)/);
assert.match(source,/if\(page==='visitors'\)void initVisitorLogs\(\)/);
assert.doesNotMatch(source,/initAvatarStudio\(\);mountAdminCityPlanner/);
const css=readFileSync('game-src/admin.css','utf8');
assert.match(css,/admin-menu-open \.admin-nav/);
console.log('PASS admin: 14 distinct routes/actions/views, direct login destination, 6 base URLs, clean sidebar links, page-specific modules and mobile drawer.');
