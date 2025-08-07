import React from 'react';
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js';

const PaypalButton = ({ amount, onSuccess }) => {
  return (
    <PayPalScriptProvider options={{
      "client-id": "AcVE9wuzaqAxYtSZOf2t1BQ_9M7UoV5SKBVt2Ignr-88I-yzxZtx28pVZrnyBK6cCxQoH_KNhcr-A0zd",
      "disable-funding": "card", // הסתר כרטיס אשראי
      "currency": "ILS" // שקלים חדשים
    }}>
      <PayPalButtons
        style={{ layout: 'vertical' }}
        forceReRender={[amount]}
        createOrder={(data, actions) => {
          return actions.order.create({
            purchase_units: [{
              amount: {
                value: amount.toString(),
                currency_code: "ILS" // שקלים חדשים
              }
            }]
          });
        }}
        onApprove={(data, actions) => {
          return actions.order.capture().then((details) => {
            alert(`✅ התשלום הצליח! תודה, ${details.payer.name.given_name}`);
            if (onSuccess) onSuccess(details);
          });
        }}
        onError={(err) => {
          console.error('❌ שגיאה בתשלום:', err);
          alert('❌ אירעה שגיאה בעת ביצוע התשלום');
        }}
      />
    </PayPalScriptProvider>
  );
};

export default PaypalButton;
