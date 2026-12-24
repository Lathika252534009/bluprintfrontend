package com.example.blueprint;

import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;

import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.google.android.material.button.MaterialButton;

import java.util.Collections;
import java.util.List;

public class SubscriptionActivity extends AppCompatActivity {

    private static final String PREMIUM_PRODUCT_ID = "premium_monthly";
    private static final String PREFS_NAME = "app_prefs";
    private static final String PREMIUM_KEY = "is_premium";

    private MaterialButton btnSubscribe;
    private MaterialButton btnSkipForNow;
    private BillingClient billingClient;
    private ProductDetails premiumProduct;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.subscription_layout);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            getWindow().setStatusBarColor(getResources().getColor(android.R.color.black));
        }

        btnSubscribe = findViewById(R.id.btnSubscribe);
        btnSkipForNow = findViewById(R.id.btnSkipForNow);
        setupClickListeners();
        setupBilling();
    }

    private void setupClickListeners() {
        btnSubscribe.setOnClickListener(v -> {
            showPaymentMethods();
        });

        btnSkipForNow.setOnClickListener(v -> navigateToHome());
    }

    private void showPaymentMethods() {
        setContentView(R.layout.payment_methods_layout);

        MaterialButton googlePlay = findViewById(R.id.btnGooglePlay);
        MaterialButton googlePayUpi = findViewById(R.id.btnGooglePayUpi);
        MaterialButton back = findViewById(R.id.btnPaymentBack);

        googlePlay.setOnClickListener(v -> {
            if (premiumProduct == null) {
                Toast.makeText(this, "Loading Google Play subscription...", Toast.LENGTH_SHORT).show();
                queryPremiumProduct();
                return;
            }
            launchSubscription();
        });

        googlePayUpi.setOnClickListener(v -> launchUpiPayment());
        back.setOnClickListener(v -> {
            recreate();
        });
    }

    private void launchUpiPayment() {
        Uri uri = Uri.parse("upi://pay").buildUpon()
                .appendQueryParameter("pa", "vmlathika2004@oksbi")
                .appendQueryParameter("pn", "BlueprintAI")
                .appendQueryParameter("am", "100")
                .appendQueryParameter("cu", "INR")
                .appendQueryParameter("tn", "BlueprintAI Premium monthly subscription")
                .appendQueryParameter("tr", "BP" + System.currentTimeMillis())
                .build();

        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse("tez://upi/pay?" + uri.getEncodedQuery()));
        if (intent.resolveActivity(getPackageManager()) == null) {
            intent = new Intent(Intent.ACTION_VIEW, uri);
        }
        try {
            startActivity(intent);
        } catch (Exception exception) {
            Toast.makeText(this, "No UPI payment app is available", Toast.LENGTH_LONG).show();
        }
    }

    private void setupBilling() {
        billingClient = BillingClient.newBuilder(this)
                .setListener((billingResult, purchases) -> {
                    if (billingResult.getResponseCode() == BillingClient.BillingResponseCode.OK
                            && purchases != null) {
                        handlePurchases(purchases);
                    }
                })
                .enablePendingPurchases()
                .build();

        billingClient.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(@NonNull BillingResult billingResult) {
                if (billingResult.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                    queryPremiumProduct();
                    restorePurchases();
                } else {
                    runOnUiThread(() -> Toast.makeText(
                            SubscriptionActivity.this,
                            "Google Play Billing unavailable",
                            Toast.LENGTH_SHORT).show());
                }
            }

            @Override
            public void onBillingServiceDisconnected() {
            }
        });
    }

    private void queryPremiumProduct() {
        if (billingClient == null || !billingClient.isReady()) {
            return;
        }

        QueryProductDetailsParams.Product product =
                QueryProductDetailsParams.Product.newBuilder()
                        .setProductId(PREMIUM_PRODUCT_ID)
                        .setProductType(BillingClient.ProductType.SUBS)
                        .build();
        QueryProductDetailsParams params = QueryProductDetailsParams.newBuilder()
                .setProductList(Collections.singletonList(product))
                .build();

        billingClient.queryProductDetailsAsync(params, (billingResult, productDetailsList) -> {
            if (billingResult.getResponseCode() == BillingClient.BillingResponseCode.OK
                    && productDetailsList != null
                    && !productDetailsList.isEmpty()) {
                premiumProduct = productDetailsList.get(0);
            } else {
                runOnUiThread(() -> Toast.makeText(
                        SubscriptionActivity.this,
                        "Subscription \"" + PREMIUM_PRODUCT_ID + "\" is unavailable",
                        Toast.LENGTH_LONG).show());
            }
        });
    }

    private void launchSubscription() {
        List<ProductDetails.SubscriptionOfferDetails> offers =
                premiumProduct.getSubscriptionOfferDetails();
        if (offers == null || offers.isEmpty()) {
            Toast.makeText(this, "No subscription offer is configured", Toast.LENGTH_LONG).show();
            return;
        }

        BillingFlowParams.ProductDetailsParams detailsParams =
                BillingFlowParams.ProductDetailsParams.newBuilder()
                        .setProductDetails(premiumProduct)
                        .setOfferToken(offers.get(0).getOfferToken())
                        .build();
        BillingFlowParams flowParams = BillingFlowParams.newBuilder()
                .setProductDetailsParamsList(Collections.singletonList(detailsParams))
                .build();

        BillingResult result = billingClient.launchBillingFlow(this, flowParams);
        if (result.getResponseCode() != BillingClient.BillingResponseCode.OK) {
            Toast.makeText(this, "Unable to open Google Play payment", Toast.LENGTH_SHORT).show();
        }
    }

    private void restorePurchases() {
        QueryPurchasesParams params = QueryPurchasesParams.newBuilder()
                .setProductType(BillingClient.ProductType.SUBS)
                .build();
        billingClient.queryPurchasesAsync(params, (billingResult, purchases) -> {
            if (billingResult.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                handlePurchases(purchases);
            }
        });
    }

    private void handlePurchases(List<Purchase> purchases) {
        for (Purchase purchase : purchases) {
            if (purchase.getProducts().contains(PREMIUM_PRODUCT_ID)
                    && purchase.getPurchaseState() == Purchase.PurchaseState.PURCHASED) {
                if (!purchase.isAcknowledged()) {
                    AcknowledgePurchaseParams params = AcknowledgePurchaseParams.newBuilder()
                            .setPurchaseToken(purchase.getPurchaseToken())
                            .build();
                    billingClient.acknowledgePurchase(params, billingResult -> {
                        if (billingResult.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                            saveSubscriptionState(true);
                        }
                    });
                } else {
                    saveSubscriptionState(true);
                }
            }
        }
    }

    private void saveSubscriptionState(boolean isPremium) {
        SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
        prefs.edit().putBoolean(PREMIUM_KEY, isPremium).apply();
    }

    private void navigateToHome() {
        Intent intent = new Intent(this, MainActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
        startActivity(intent);
        finish();
    }

    @Override
    protected void onDestroy() {
        if (billingClient != null) {
            billingClient.endConnection();
        }
        super.onDestroy();
    }
}
