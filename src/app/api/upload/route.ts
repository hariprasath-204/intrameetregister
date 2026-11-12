import { NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'hinheizm';
    const apiKey = process.env.CLOUDINARY_API_KEY || '686492912789164';
    const apiSecret = process.env.CLOUDINARY_API_SECRET || 'cTgvf4Lyer9Wk0G-bu563bGiAz8';

    const timestamp = Math.round(Date.now() / 1000);
    const folder = 'codathon_payments';

    // Signature calculation: sorted params "folder=...&timestamp=..." + apiSecret
    const paramsToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto.createHash('sha1').update(paramsToSign).digest('hex');

    const uploadFormData = new FormData();
    uploadFormData.append('file', file);
    uploadFormData.append('api_key', apiKey);
    uploadFormData.append('timestamp', timestamp.toString());
    uploadFormData.append('signature', signature);
    uploadFormData.append('folder', folder);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: 'POST',
      body: uploadFormData,
    });

    if (!res.ok) {
      const err = await res.json();
      console.error('Cloudinary API upload error:', err);
      return NextResponse.json({ error: err.error?.message || 'Upload failed' }, { status: 400 });
    }

    const data = await res.json();
    return NextResponse.json({ secure_url: data.secure_url });
  } catch (error: any) {
    console.error('Upload route error:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

