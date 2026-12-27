import { NextResponse } from 'next/server';
import { getAdmin } from '@/lib/auth';
import { getBgJob, startBgJob } from '@/lib/bgJobs';
import { imageUrl } from '@/lib/site';
import { isFile, validateImage } from '@/lib/uploads';

export const runtime = 'nodejs';

const unauthorized = () => NextResponse.json({ error: 'Not logged in' }, { status: 401 });

// Start: admin uploads a JPG → background removal starts in the background, returns a job id.
export async function POST(req) {
  if (!(await getAdmin())) return unauthorized();
  try {
    const fd = await req.formData();
    const file = fd.get('image');
    if (!isFile(file)) return NextResponse.json({ error: 'No image received' }, { status: 400 });
    try {
      validateImage(file);
    } catch (e) {
      return NextResponse.json({ error: e.message }, { status: 400 });
    }
    const id = startBgJob(Buffer.from(await file.arrayBuffer()));
    return NextResponse.json({ id });
  } catch (e) {
    console.error('[remove-bg]', e);
    return NextResponse.json({ error: 'Could not start background removal' }, { status: 500 });
  }
}

// Status: ?id=… → { status: queued | working | done | error, url }
export async function GET(req) {
  if (!(await getAdmin())) return unauthorized();
  const job = getBgJob(req.nextUrl.searchParams.get('id'));
  if (!job) return NextResponse.json({ error: 'Job not found (server restarted?)' }, { status: 404 });
  return NextResponse.json({
    status: job.status,
    ahead: job.ahead,
    error: job.error,
    cutEdges: job.cutEdges,
    url: job.result ? imageUrl(job.result) : null,
  });
}
