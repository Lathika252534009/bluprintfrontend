import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, PageHeader } from '../../components';

export function PaymentMethodsPage() {
  const navigate = useNavigate();

  const launchUpiPayment = (googlePay: boolean) => {
    const vpa = import.meta.env.VITE_UPI_VPA || 'vmlathika2004@oksbi';
    const merchantName = import.meta.env.VITE_UPI_MERCHANT_NAME || 'BlueprintAI';
    const params = new URLSearchParams({
      pa: vpa,
      pn: merchantName,
      am: '100',
      cu: 'INR',
      tn: 'BlueprintAI Premium monthly subscription',
      tr: `BP${Date.now()}`,
    });

    localStorage.setItem(
      'blueprint_pending_premium_payment',
      JSON.stringify({
        amount: 100,
        currency: 'INR',
        status: 'pending',
        createdAt: new Date().toISOString(),
      })
    );

    const upiUri = `upi://pay?${params.toString()}`;
    window.location.href = googlePay ? `tez://upi/pay?${params.toString()}` : upiUri;
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        eyebrow="Payment"
        title="Choose payment method"
        description="BlueprintAI Premium - ₹100 / month"
      />

      <Card padding="lg" className="space-y-3">
        <Button fullWidth size="lg" onClick={() => launchUpiPayment(true)}>
          Google Pay
        </Button>
        <Button fullWidth size="lg" variant="secondary" onClick={() => launchUpiPayment(false)}>
          Other UPI app
        </Button>
        <Button fullWidth variant="ghost" onClick={() => navigate('/subscription')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
      </Card>
    </div>
  );
}
