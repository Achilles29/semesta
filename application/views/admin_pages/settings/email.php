<?php defined('BASEPATH') OR exit('No direct script access allowed'); ?>
<section class="admin-view active provider-page" id="adminView-settings/email" data-provider="smtp">
    <div class="overview-card">
        <h2>Pengiriman email</h2>
        <p>Gunakan kredensial SMTP dan alamat pengirim yang sudah diizinkan oleh penyedia email.</p>
        <form method="post" data-settings-form="smtp">
            <fieldset disabled>
                <legend>Koneksi SMTP</legend>
                <label>Host SMTP<input type="text" name="host" required placeholder="smtp.example.com"></label>
                <label>Port<input type="number" name="port" min="1" max="65535" required></label>
                <label>Enkripsi<select name="crypto"><option value="tls">STARTTLS (umumnya 587)</option><option value="ssl">TLS langsung (umumnya 465)</option></select></label>
                <label>Username SMTP<input name="username" required autocomplete="off"></label>
                <label>Password SMTP<input type="password" name="password" autocomplete="new-password"></label>
                <label>Alamat pengirim<input type="email" name="from" required></label>
                <label>Nama pengirim<input name="from_name" placeholder="Republik WkWkWk"></label>
                <small>Saat mengganti host, port, enkripsi, atau username, masukkan kembali password SMTP.</small>
            <button class="save-button">Simpan SMTP</button>
            </fieldset>
            <p role="status">Memuat konfigurasi SMTP…</p>
        </form>
    </div>
    <div class="overview-card">
        <h2>Isi email verifikasi</h2>
        <form method="post" data-settings-form="emailTemplate">
            <fieldset disabled>
                <label>Subjek email<input name="subject" maxlength="150" required></label>
                <label>Isi pesan<textarea name="body" rows="7" maxlength="4000" required></textarea></label>
                <small>Gunakan {nama} di dalam pesan untuk menyapa warga dengan nama karakternya.</small>
                <label>Teks tautan verifikasi<input name="linkLabel" maxlength="80" required></label>
                <small>Game menambahkan tautan pribadi dan keterangan masa berlaku 48 jam di bawah pesan.</small>
                <button class="save-button">Simpan isi email</button>
            </fieldset>
            <p role="status">Memuat isi email…</p>
        </form>
    </div>
    <div class="overview-card">
        <h2>Verifikasi pendaftaran</h2>
        <form method="post" data-settings-form="verification"><fieldset disabled>
            <label><input type="checkbox" name="requireEmailVerification"> Wajibkan verifikasi email untuk masuk</label>
            <p>Pengaturan ini juga berlaku bagi warga lama yang emailnya belum terverifikasi.</p>
            <button class="save-button">Simpan aturan verifikasi</button>
        </fieldset><p role="status"></p></form>
        <h3>Cara menguji email konfirmasi</h3>
        <ol><li>Simpan SMTP. Aktifkan aturan verifikasi saat siap mengujinya.</li><li>Buka game di jendela privat dan daftar dengan alamat baru yang kotak masuknya dapat Anda buka. Coba masuk sebelum klik tautan.</li><li>Periksa kotak masuk dan spam. Buka tautan dalam 48 jam, lalu masuk kembali. Jika pesan belum tiba, gunakan kirim ulang di game.</li></ol>
    </div>
</section>
