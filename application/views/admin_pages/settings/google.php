<?php defined('BASEPATH') OR exit('No direct script access allowed'); ?>
<section class="admin-view active provider-page" id="adminView-settings/google" data-provider="google">
    <div class="overview-card">
        <h2>Koneksi Google SSO</h2>
        <form method="post" data-settings-form="google"><fieldset disabled>
            <legend>Klien OAuth aplikasi web</legend>
            <label>Client ID<input name="client_id" required autocomplete="off" placeholder="…apps.googleusercontent.com"></label>
            <label>Client Secret<input type="password" name="client_secret" autocomplete="new-password"></label>
            <small>Ambil kedua nilai dari klien web yang sama di Google Cloud. Jika mengganti Client ID, isi juga Client Secret pasangan barunya.</small>
            <button class="save-button">Simpan Google SSO</button>
        </fieldset><p role="status">Memuat konfigurasi Google…</p></form>
    </div>
    <div class="overview-card">
        <h2>Panduan Google SSO</h2>
        <ol>
            <li>Pilih atau buat proyek game di <a href="https://console.cloud.google.com/auth/overview" target="_blank" rel="noopener noreferrer">Google Auth Platform</a>. Jika muncul <b>Get started</b>, klik untuk mulai.</li>
            <li>Di <b>Branding</b>, isi nama aplikasi <b>Republik WkWkWk</b> dan pilih Gmail pengelola sebagai <b>User support email</b>. Isi juga email kontak pengembang. Pilih audiens <b>External</b> agar warga bisa memakai Gmail pribadi. Untuk uji awal, tambahkan Gmail penguji melalui <b>Audience → Test users → Add users</b> jika tersedia.</li>
            <li>Di <b>Clients → Create client</b>, pilih <b>Web application</b>. Beri nama <b>Republik WkWkWk Web</b>. Pada <b>Authorized redirect URIs → Add URI</b>, tempel alamat lengkap berikut, termasuk bagian setelah tanda tanya.
                <code><?= html_escape(site_url('api?resource=google_sso&action=callback')); ?></code>
                Kolom <b>Authorized JavaScript origins</b> boleh kosong untuk alur login server ini. Klik <b>Create</b>.</li>
            <li>Salin <b>Client ID</b> dan <b>Client Secret</b> saat Google menampilkannya. Isi keduanya di formulir pada halaman ini, lalu klik <b>Simpan Google SSO</b>. Simpan Client Secret hanya di panel admin atau di tempat penyimpanan rahasia Anda.</li>
        </ol>
        <h3>Uji masuk sebagai warga</h3>
        <p>Buka game di jendela privat. Klik <b>Lanjutkan dengan Google</b> dan pilih Gmail penguji. Pada akun warga baru, lengkapi profil dan catat nomor warga. Keluar, lalu masuk lagi dengan Gmail yang sama. Nomor warga dan profil harus sama. Setelah pengujian berhasil, gunakan <b>Audience → Publish app</b> jika aplikasi masih dalam status Testing dan siap dibuka untuk umum.</p>
        <p>Jika Google menampilkan <code>redirect_uri_mismatch</code> buka kembali klien yang Client ID-nya dipakai game, lalu cocokkan alamat di <b>Authorized redirect URIs</b> dengan alamat di atas hingga karakter terakhir.</p>
        <a href="https://developers.google.com/identity/protocols/oauth2/web-server">Panduan OAuth untuk aplikasi web dari Google</a>
    </div>
</section>
