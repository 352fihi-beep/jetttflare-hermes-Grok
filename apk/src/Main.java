package os.secretary.hermes;

import android.app.Activity;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.SslErrorHandler;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.net.http.SslError;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;

public class Main extends Activity {
    static final String KEY = "desk";
    static final String FAIL = "That address did not open. Check it and try again.";

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        SharedPreferences prefs = getSharedPreferences("desk", MODE_PRIVATE);
        String url = prefs.getString(KEY, "");
        if (url == null || url.length() < 8) {
            showSetup(prefs, "");
            return;
        }
        open(prefs, url);
    }

    void showSetup(final SharedPreferences prefs, String problem) {
        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        col.setPadding(48, 48, 48, 48);
        TextView title = new TextView(this);
        title.setText("Hermes Secretary");
        title.setTextSize(22);
        TextView help = new TextView(this);
        help.setText("Paste the desk address once. It stays on this phone or Chromebook. This app does not boot a virtual machine.");
        col.addView(title);
        col.addView(help);
        if (problem != null && problem.length() > 0) {
            TextView note = new TextView(this);
            note.setText(problem);
            note.setPadding(0, 24, 0, 12);
            col.addView(note);
        }
        final EditText input = new EditText(this);
        input.setHint("https://");
        input.setSingleLine(true);
        String saved = prefs.getString(KEY, "");
        if (saved != null && saved.length() > 0) input.setText(saved);
        Button go = new Button(this);
        go.setText("Open");
        go.setOnClickListener(new View.OnClickListener() {
            public void onClick(View v) {
                String raw = input.getText().toString().trim();
                if (!raw.startsWith("http://") && !raw.startsWith("https://")) raw = "https://" + raw;
                prefs.edit().putString(KEY, raw).apply();
                open(prefs, raw);
            }
        });
        col.addView(input);
        col.addView(go);
        setContentView(col);
    }

    void open(final SharedPreferences prefs, String url) {
        try {
            WebView web = new WebView(this);
            web.getSettings().setJavaScriptEnabled(true);
            web.getSettings().setDomStorageEnabled(true);
            web.setWebViewClient(new WebViewClient() {
                @Override
                public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                    if (request != null && request.isForMainFrame()) showSetup(prefs, FAIL);
                }

                @Override
                public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse errorResponse) {
                    if (request != null && request.isForMainFrame() && errorResponse != null && errorResponse.getStatusCode() >= 400) {
                        showSetup(prefs, FAIL);
                    }
                }

                @Override
                public void onReceivedSslError(WebView view, SslErrorHandler handler, SslError error) {
                    handler.cancel();
                    showSetup(prefs, "That address is not a secure page. Check it and try again.");
                }

                @Override
                public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                    showSetup(prefs, "The page closed. Open it again, and stay on words if the picture was the problem.");
                    return true;
                }
            });
            web.loadUrl(url);
            setContentView(web);
        } catch (Throwable ignored) {
            showSetup(prefs, "This device could not open a page. Update Android System WebView, then try again.");
        }
    }
}
