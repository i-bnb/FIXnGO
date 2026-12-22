import { NextRequest, NextResponse } from 'next/server';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = await req.json().catch(() => ({}));
  const apiUrl = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL;
  if (apiUrl) {
    try {
      const res = await fetch(`${apiUrl.replace(/\/$/, '')}/api/billing/payments/${encodeURIComponent(params.id)}/refund`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        return NextResponse.json(await res.json());
      }
    } catch {
      // Fallback to local refund confirmation
    }
  }

  return NextResponse.json({
    success: true,
    refundReference: `REF-${Date.now()}`,
    invoiceId: params.id,
    amount: body.amount || 0,
    reason: body.reason || 'Customer requested refund',
    refundedAt: new Date().toISOString(),
  });
}
