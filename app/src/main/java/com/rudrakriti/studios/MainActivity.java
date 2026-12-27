package com.rudrakriti.studios;

import android.app.Activity;
import android.content.Intent;
import android.content.ActivityNotFoundException;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.*;
import android.widget.*;

public final class MainActivity extends Activity {
    private static final String HOME = "https://rudrakriti.vercel.app/";
    private static final int INK = Color.rgb(29,29,27), PAPER = Color.rgb(244,240,232), ORANGE = Color.rgb(255,135,0);
    private WebView web;
    private ProgressBar progress;
    private LinearLayout offline;
    private boolean failed;
    private String lastUrl = HOME;
    private int dp(float x){ return (int)(x * getResources().getDisplayMetrics().density + .5f); }
    private GradientDrawable rounded(int color, float radius) {
        GradientDrawable shape = new GradientDrawable();
        shape.setColor(color); shape.setCornerRadius(dp(radius)); return shape;
    }
    private TextView label(String text, int size, int color, boolean bold){
        TextView v = new TextView(this);
        v.setText(text); v.setTextColor(color); v.setTextSize(size);
        v.setTypeface(Typeface.DEFAULT, bold ? Typeface.BOLD : Typeface.NORMAL);
        return v;
    }
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        getWindow().setStatusBarColor(PAPER);
        getWindow().setNavigationBarColor(INK);
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
        LinearLayout root = new LinearLayout(this); root.setOrientation(LinearLayout.VERTICAL); root.setBackgroundColor(PAPER);
        setContentView(root);
        LinearLayout bar = new LinearLayout(this); bar.setGravity(Gravity.CENTER_VERTICAL); bar.setPadding(dp(16),dp(8),dp(12),dp(8));
        root.addView(bar,new LinearLayout.LayoutParams(-1,dp(68)));
        ImageView emblem=new ImageView(this); emblem.setImageResource(R.drawable.studio_symbol); emblem.setScaleType(ImageView.ScaleType.FIT_CENTER);
        bar.addView(emblem,new LinearLayout.LayoutParams(dp(42),dp(42)));
        ImageView logo = new ImageView(this); logo.setImageResource(R.drawable.studio_wordmark); logo.setScaleType(ImageView.ScaleType.FIT_CENTER); logo.setContentDescription("Rudrakriti");
        LinearLayout.LayoutParams logoParams = new LinearLayout.LayoutParams(0,dp(46),1f); logoParams.leftMargin=dp(6); logoParams.rightMargin=dp(14); bar.addView(logo,logoParams);
        TextView share = label("Share ↗",14,INK,true);
        share.setBackground(rounded(ORANGE,30)); share.setGravity(Gravity.CENTER); share.setPadding(dp(16),0,dp(16),0);
        share.setContentDescription("Share Rudrakriti website link");
        bar.addView(share,new LinearLayout.LayoutParams(-2,dp(44))); share.setOnClickListener(v -> shareLink());
        progress = new ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal); progress.setMax(100);
        progress.setProgressTintList(android.content.res.ColorStateList.valueOf(ORANGE));
        root.addView(progress,new LinearLayout.LayoutParams(-1,dp(3)));
        FrameLayout frame = new FrameLayout(this); root.addView(frame,new LinearLayout.LayoutParams(-1,0,1));
        web = new WebView(this); web.setBackgroundColor(INK); frame.addView(web,new FrameLayout.LayoutParams(-1,-1));
        WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setSafeBrowsingEnabled(true);
        s.setUseWideViewPort(true); s.setLoadWithOverviewMode(true); s.setSupportMultipleWindows(false); s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request){
                if (!request.isForMainFrame()) return false;
                Uri uri=request.getUrl();
                if (isStudio(uri)) return false;
                String scheme=uri.getScheme();
                if ("https".equals(scheme)||"http".equals(scheme)||"tel".equals(scheme)||"mailto".equals(scheme)||"whatsapp".equals(scheme)){
                    Intent open = new Intent("tel".equals(scheme)?Intent.ACTION_DIAL:Intent.ACTION_VIEW,uri);
                    try{startActivity(open);}catch(ActivityNotFoundException e){Toast.makeText(MainActivity.this,"No app is available for this link.",Toast.LENGTH_SHORT).show();}
                }
                return true;
            }
            @Override public void onPageStarted(WebView view,String url,android.graphics.Bitmap favicon){
                if(isStudio(Uri.parse(url))) lastUrl=url;
                failed=false; if(offline!=null) offline.setVisibility(View.GONE); progress.setVisibility(View.VISIBLE);
            }
            @Override public void onPageFinished(WebView view,String url){progress.setVisibility(View.GONE); if(!failed && offline!=null) offline.setVisibility(View.GONE);}
            @Override public void onReceivedError(WebView view,WebResourceRequest req,WebResourceError err){if(req.isForMainFrame()) showOffline();}
            @Override public void onReceivedHttpError(WebView view,WebResourceRequest req,WebResourceResponse response){if(req.isForMainFrame() && response.getStatusCode()>=400) showOffline();}
        });
        web.setWebChromeClient(new WebChromeClient(){@Override public void onProgressChanged(WebView view,int value){progress.setProgress(value);if(value>=100)progress.setVisibility(View.GONE);}});
        offline = new LinearLayout(this); offline.setOrientation(LinearLayout.VERTICAL); offline.setGravity(Gravity.CENTER); offline.setPadding(dp(30),dp(24),dp(30),dp(24)); offline.setBackgroundColor(INK);
        TextView heading=label("You're offline",28,PAPER,true); offline.addView(heading);
        TextView message=label("Connect to the internet to explore the studio.",15,PAPER,false); message.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams copyParams=new LinearLayout.LayoutParams(-1,-2);copyParams.topMargin=dp(12);offline.addView(message,copyParams);
        TextView retry=label("Try again",15,INK,true);retry.setGravity(Gravity.CENTER);retry.setBackground(rounded(ORANGE,24));
        LinearLayout.LayoutParams retryParams=new LinearLayout.LayoutParams(dp(150),dp(48));retryParams.topMargin=dp(24);offline.addView(retry,retryParams);
        retry.setOnClickListener(v->{offline.setVisibility(View.GONE);web.loadUrl(lastUrl);});
        offline.setVisibility(View.GONE);frame.addView(offline,new FrameLayout.LayoutParams(-1,-1));
        if(state==null || web.restoreState(state)==null) web.loadUrl(HOME);
    }
    private boolean isStudio(Uri uri){return "https".equals(uri.getScheme()) && "rudrakriti.vercel.app".equalsIgnoreCase(uri.getHost());}
    private void showOffline(){failed=true;progress.setVisibility(View.GONE);offline.setVisibility(View.VISIBLE);}
    private void shareLink(){
        String current=web.getUrl(); String link=(current!=null&&isStudio(Uri.parse(current)))?current:HOME;
        Intent send=new Intent(Intent.ACTION_SEND);send.setType("text/plain");
        send.putExtra(Intent.EXTRA_SUBJECT,"Rudrakriti – Digital Arts & Designs");
        send.putExtra(Intent.EXTRA_TEXT,"Rudrakriti – Digital Arts & Designs\n"+link);
        startActivity(Intent.createChooser(send,"Share Rudrakriti"));
    }
    @Override public void onBackPressed(){if(offline.getVisibility()==View.VISIBLE){finish();}else if(web.canGoBack()){web.goBack();}else{super.onBackPressed();}}
    @Override protected void onSaveInstanceState(Bundle state){web.saveState(state);super.onSaveInstanceState(state);}
    @Override protected void onPause(){web.onPause();super.onPause();}
    @Override protected void onResume(){super.onResume();if(web!=null)web.onResume();}
    @Override protected void onDestroy(){if(web!=null){((ViewGroup)web.getParent()).removeView(web);web.destroy();}super.onDestroy();}
}
