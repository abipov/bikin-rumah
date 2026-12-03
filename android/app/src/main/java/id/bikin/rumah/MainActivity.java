package id.bikin.rumah;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Daftarkan plugin login Muse (kode di MuseLoginPlugin.java).
        registerPlugin(MuseLoginPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
