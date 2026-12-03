package id.bikin.rumah;

import android.content.Intent;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Plugin Capacitor "MuseLogin" — membuka halaman muse.ai di WebView
 * native (MuseLoginActivity) di dalam aplikasi, full-screen.
 *
 * CARA KERJA ISOLASI (baca README_ID.md §4 untuk batasan jujurnya):
 * - Tiap karyawan punya profileId (UUID) yang dibuat sekali dan disimpan
 *   permanen di data kantor (localStorage).
 * - MuseLoginActivity jalan di proses Android TERPISAH (":museweb",
 *   lihat AndroidManifest.xml). Di dalam proses itu, sebelum WebView
 *   dibuat, dipanggil WebView.setDataDirectorySuffix(profileId) —
 *   cookie / localStorage / cache WebView karyawan itu tersimpan di
 *   direktori data terpisah per karyawan.
 * - Saat jendela ditutup, proses :museweb dimatikan (killProcess) supaya
 *   login karyawan berikutnya mulai dari proses segar dengan suffix baru.
 *   Tanpa kill ini, suffix kedua tidak bisa dipakai karena prosesnya
 *   sudah berjalan dengan suffix karyawan pertama.
 *
 * YANG TIDAK DILAKUKAN PLUGIN INI (sengaja):
 * - Tidak membaca cookie / token / password dari WebView.
 * - Tidak mengotomatisasi login, chat, atau upload ke Muse.
 * - Tidak memanggil API Muse apa pun.
 */
@CapacitorPlugin(name = "MuseLogin")
public class MuseLoginPlugin extends Plugin {

    @PluginMethod
    public void openMuse(PluginCall call) {
        String employeeId = call.getString("employeeId", "");
        String employeeName = call.getString("employeeName", "Karyawan");
        String profileId = call.getString("profileId", "");

        if (profileId == null || profileId.isEmpty()) {
            call.reject("profileId karyawan tidak ada");
            return;
        }

        Intent intent = new Intent(getContext(), MuseLoginActivity.class);
        intent.putExtra("employeeId", employeeId);
        intent.putExtra("employeeName", employeeName);
        intent.putExtra("profileId", profileId);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(intent);

        JSObject ret = new JSObject();
        ret.put("message", "Jendela Muse " + employeeName + " dibuka. Login di halaman resmi muse.ai di dalam jendela itu.");
        call.resolve(ret);
    }
}
