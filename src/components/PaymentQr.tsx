type PaymentQrProps = {
  amountInr: number;
  reference?: string;
};

export function PaymentQr({ amountInr, reference }: PaymentQrProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center text-slate-900">
      <h3 className="text-sm font-bold">Pay by UPI QR</h3>
      <img
        src="/payment-qr.jpeg"
        alt="UPI payment QR code for AUM Capital"
        className="mx-auto mt-3 w-full max-w-xs rounded-xl"
      />
      <p className="mt-3 text-xs font-semibold">Pay ₹{amountInr.toLocaleString('en-IN')}</p>
      <p className="mt-1 text-[11px] text-slate-600">
        Payee: AUM Capital · UPI ID: aumcapital.bi@okicici
      </p>
      {reference && (
        <p className="mt-1 text-[11px] text-slate-600">
          Add reference <strong>{reference}</strong> in the UPI note.
        </p>
      )}
      <p className="mt-2 text-[11px] text-amber-800">
        Payment is verified manually by our team.
      </p>
    </div>
  );
}
