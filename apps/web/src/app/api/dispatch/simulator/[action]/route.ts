import { NextRequest, NextResponse } from 'next/server';

const globalForSim = globalThis as unknown as {
  __fixngoDispatchSimRunning?: boolean;
};

export async function GET(
  _req: NextRequest,
  { params }: { params: { action: string } }
) {
  if (params.action === 'status') {
    return NextResponse.json({ success: true, isRunning: Boolean(globalForSim.__fixngoDispatchSimRunning) });
  }
  return NextResponse.json({ success: false, message: 'Invalid simulator action' }, { status: 404 });
}

export async function POST(
  _req: NextRequest,
  { params }: { params: { action: string } }
) {
  const { action } = params;
  const apiUrl = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL;
  if (apiUrl) {
    try {
      const res = await fetch(`${apiUrl.replace(/\/$/, '')}/api/dispatch/simulator/${action}`, {
        method: 'POST',
      });
      if (res.ok) {
        return NextResponse.json(await res.json());
      }
    } catch {
      // Fallback to local simulator toggle
    }
  }

  if (action === 'start') {
    globalForSim.__fixngoDispatchSimRunning = true;
    return NextResponse.json({ success: true, isRunning: true });
  }
  if (action === 'stop') {
    globalForSim.__fixngoDispatchSimRunning = false;
    return NextResponse.json({ success: true, isRunning: false });
  }

  return NextResponse.json({ success: false, message: `Unknown simulator action: ${action}` }, { status: 404 });
}
