import { NextRequest, NextResponse } from 'next/server';

const globalForDemo = globalThis as unknown as {
  __fixngoDemoGpsRunning?: boolean;
};

function getGpsRunning(): boolean {
  return Boolean(globalForDemo.__fixngoDemoGpsRunning);
}

function setGpsRunning(running: boolean) {
  globalForDemo.__fixngoDemoGpsRunning = running;
}

async function tryProxy(action: string, method: 'GET' | 'POST') {
  const apiUrl = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) return null;
  try {
    const res = await fetch(`${apiUrl.replace(/\/$/, '')}/api/automation/demo/${action}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    });
    if (res.ok) {
      return await res.json();
    }
  } catch {
    // Fallback to local state
  }
  return null;
}

export async function GET(
  _req: NextRequest,
  { params }: { params: { action: string } }
) {
  const { action } = params;
  const proxied = await tryProxy(action, 'GET');
  if (proxied) return NextResponse.json(proxied);

  if (action === 'gps-status') {
    return NextResponse.json({ success: true, isRunning: getGpsRunning() });
  }

  return NextResponse.json({ success: false, message: `Unknown demo action: ${action}` }, { status: 404 });
}

export async function POST(
  _req: NextRequest,
  { params }: { params: { action: string } }
) {
  const { action } = params;
  const proxied = await tryProxy(action, 'POST');
  if (proxied) return NextResponse.json(proxied);

  switch (action) {
    case 'start-gps':
      setGpsRunning(true);
      return NextResponse.json({ success: true, isRunning: true, message: 'GPS simulator started' });
    case 'stop-gps':
      setGpsRunning(false);
      return NextResponse.json({ success: true, isRunning: false, message: 'GPS simulator stopped' });
    case 'reset-data':
      setGpsRunning(false);
      return NextResponse.json({ success: true, isRunning: false, message: 'Demo baseline restored' });
    case 'emergency-job':
      return NextResponse.json({
        success: true,
        orderNumber: `WO-2026-${Math.floor(800 + Math.random() * 199)}`,
        priority: 'EMERGENCY',
        message: 'Emergency AC Breakdown job dispatched',
      });
    case 'overdue-reminders':
      return NextResponse.json({
        success: true,
        overdueCount: 3,
        message: 'Overdue reminders dispatched',
      });
    case 'fast-forward-rental':
      return NextResponse.json({
        success: true,
        contractNumber: 'RC-2026-0005',
        message: 'Rental fast-forwarded to off-hire due state',
      });
    default:
      return NextResponse.json({ success: false, message: `Unknown demo action: ${action}` }, { status: 404 });
  }
}
