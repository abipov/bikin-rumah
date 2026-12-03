package id.bikin.rumah;

import android.annotation.SuppressLint;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;

/**
 * Jendela login Muse full-screen di dalam aplikasi (bukan popup kecil,
 * bukan Chrome eksternal).
 *
 * Activity ini jalan di proses Android terpisah ":museweb" (lihat
 * AndroidManifest.xml). Alasannya: WebView.setDataDirectorySuffix()
 * hanya boleh dipanggil SEKALI per proses, sebelum WebView pertama
 * dibuat. Dengan proses terpisah per sesi login + killProcess saat
 * ditutup, tiap karyawan mendapat direktori data WebView sendiri
 * (cookie / localStorage / IndexedDB / cache terpisah).
 *
 * BATASAN JUJUR (lihat README_ID.md §4):
 * - setDataDirectorySuffix butuh Android 8.0 (API 28) ke atas. Di HP
 *   Android 7 ke bawah (minSdk 23), suffix tidak dipakai — semua
 *   karyawan berbagi cookie WebView yang sama. Di HP modern (API 28+)
 *   isolasi per karyawan aktif.
 * - Isolasi ini BELUM teruji end-to-end dengan 2 akun Muse sungguhan
 *   di VM ini (tidak ada emulator / HP Android di sini). Mekanismenya
 *   mengikuti dokumentasi resmi Android WebView, tapi uji 2 akun
 *   bersamaan WAJIB dilakukan di HP setelah APK terinstal.
 * - Activity ini TIDAK membaca isi halaman muse.ai, cookie, atau
 *   password. Login dilakukan pengguna sendiri di halaman resmi.
 */
public class MuseLoginActivity extends AppCompatActivity {

    private WebView webView;
    private String profileId = "";

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        String employeeName = getIntent().getStringExtra("employeeName");
        if (employeeName == null) employeeName = "Karyawan";
        profileId = getIntent().getStringExtra("profileId");
        if (profileId == null) profileId = "";

        // WAJIB sebelum WebView pertama dibuat di proses ini.
        // Di proses :museweb yang segar, belum ada WebView lain.
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P && !profileId.isEmpty()) {
            try {
                WebView.setDataDirectorySuffix(profileId);
            } catch (IllegalStateException e) {
                // Suffix sudah dipakai proses ini (mis. proses :museweb belum
                // sempat mati dari login sebelumnya). Sesi tetap jalan, tapi
                // isolasi TIDAK terjamin untuk login ini — jangan diam-diam
                // lanjut seolah terisolasi: tandai di judul.
                employeeName = employeeName + " (profil berbagi!)";
            }
        }

        // ---- Layout programatik: toolbar + WebView ----
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Color.parseColor("#080D1A"));
        root.setLayoutParams(new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        LinearLayout toolbar = new LinearLayout(this);
        toolbar.setOrientation(LinearLayout.HORIZONTAL);
        toolbar.setBackgroundColor(Color.parseColor("#FF5680"));
        toolbar.setPadding(24, 24, 24, 24);

        TextView title = new TextView(this);
        title.setText("Muse — " + employeeName);
        title.setTextColor(Color.WHITE);
        title.setTextSize(17);
        title.setTypeface(title.getTypeface(), android.graphics.Typeface.BOLD);
        LinearLayout.LayoutParams titleParams = new LinearLayout.LayoutParams(
                0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        title.setLayoutParams(titleParams);
        toolbar.addView(title);

        Button closeBtn = new Button(this);
        closeBtn.setText("✕ TUTUP");
        closeBtn.setTextColor(Color.parseColor("#080D1A"));
        closeBtn.setBackgroundColor(Color.parseColor("#C6FF00"));
        closeBtn.setOnClickListener(v -> finishAndKill());
        toolbar.addView(closeBtn);
        root.addView(toolbar);

        webView = new WebView(this);
        webView.setLayoutParams(new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        // Login Meta kadang butuh cookie pihak ketiga (accounts / sso).
        CookieManager cookieManager = CookieManager.getInstance();
        cookieManager.setAcceptCookie(true);
        cookieManager.setAcceptThirdPartyCookies(webView, true);
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                // Semua link tetap di WebView ini (di dalam aplikasi).
                return false;
            }
        });
        root.addView(webView);
        setContentView(root);

        webView.loadUrl("https://muse.ai");
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            finishAndKill();
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        // Pastikan cookie sesi tersimpan ke disk sebelum activity ditutup.
        try { CookieManager.getInstance().flush(); } catch (Exception ignored) {}
    }

    @Override
    protected void onDestroy() {
        if (webView != null) { webView.destroy(); webView = null; }
        super.onDestroy();
    }

    /**
     * Tutup jendela + matikan proses :museweb supaya login karyawan
     * berikutnya mulai dari proses segar dan bisa memakai suffix
     * data-directory-nya sendiri. Menutup jendela TIDAK logout:
     * cookie tersimpan di direktori data karyawan itu.
     */
    private void finishAndKill() {
        finish();
        new Handler(Looper.getMainLooper()).postDelayed(
                () -> android.os.Process.killProcess(android.os.Process.myPid()), 300);
    }
}
