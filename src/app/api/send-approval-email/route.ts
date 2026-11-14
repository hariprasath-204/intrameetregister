import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { INITIAL_EVENT_CONFIG } from '../../../lib/initialData';

export async function POST(req: Request) {
  try {
    const { teamName, emails, leaderName, registrationId } = await req.json();

    if (!emails || !Array.isArray(emails) || emails.length === 0) {
      return NextResponse.json({ error: 'No emails provided' }, { status: 400 });
    }

    const validEmails = emails
      .map((e: any) => String(e).trim())
      .filter((e: string) => Boolean(e && e.includes('@')));

    if (validEmails.length === 0) {
      return NextResponse.json({ error: 'No valid recipient email addresses' }, { status: 400 });
    }

    // Clean, professional approval email
    const emailHtml = `
      <div style="background-color: #0d0f1a; padding: 30px 15px; font-family: 'Georgia', serif; color: #e2e8f0;">
        <div style="max-width: 600px; margin: 0 auto; background: #fdf6e2; border: 4px solid #10b981; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.8); overflow: hidden; color: #2b1f14;">
          
          <!-- Header Banner -->
          <div style="background: linear-gradient(135deg, #064e3b, #0b1a13); padding: 24px; text-align: center; border-bottom: 3px double #10b981;">
            <div style="font-size: 34px; margin-bottom: 6px;">🎉 🏆 ⚡</div>
            <h1 style="margin: 0; color: #6ee7b7; font-family: 'Times New Roman', serif; font-size: 24px; letter-spacing: 2px; text-transform: uppercase;">
              REGISTRATION APPROVED
            </h1>
            <p style="margin: 6px 0 0; color: #cbd5e1; font-size: 13px; font-style: italic;">
              Codathon 2K26 · Dept. of Computer Application · Ayya Nadar Janaki Ammal College (Autonomous), Sivakasi
            </p>
          </div>

          <!-- Body -->
          <div style="padding: 30px 28px; line-height: 1.7; font-size: 15px;">
            <p style="font-size: 17px; font-weight: bold; color: #047857; margin-top: 0;">
              Congratulations ${leaderName ? `${leaderName} &amp; Team` : `Team ${teamName}`}!
            </p>

            <p>
              We are delighted to inform you that your registration and payment for <strong>Codathon 2K26</strong> have been <strong>OFFICIALLY VERIFIED AND APPROVED</strong>!
            </p>

            <!-- Pass ID Box -->
            <div style="background: #022c22; border: 2px solid #10b981; border-radius: 10px; padding: 18px; color: #ffffff; margin: 20px 0; text-align: center;">
              <div style="font-size: 11px; color: #a7f3d0; letter-spacing: 2px; font-weight: bold;">OFFICIAL ENTRY PASS ID</div>
              <div style="font-size: 28px; font-weight: 900; color: #6ee7b7; letter-spacing: 2px; margin-top: 4px; font-family: monospace;">
                ${registrationId || 'VERIFIED'}
              </div>
              <div style="font-size: 13px; color: #34d399; margin-top: 6px; font-weight: bold; letter-spacing: 1px;">
                STATUS: APPROVED
              </div>
            </div>

            <!-- Event Details -->
            <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin: 20px 0;">
              <tr>
                <td style="padding: 6px 0; color: #047857; width: 130px; font-weight: bold;">Team Name:</td>
                <td style="padding: 6px 0; color: #2b1f14; font-weight: bold;">${teamName}</td>
              </tr>
              ${leaderName ? `
              <tr>
                <td style="padding: 6px 0; color: #047857; font-weight: bold;">Team Leader:</td>
                <td style="padding: 6px 0; color: #2b1f14; font-weight: bold;">${leaderName}</td>
              </tr>` : ''}
              <tr>
                <td style="padding: 6px 0; color: #047857; font-weight: bold;">Venue:</td>
                <td style="padding: 6px 0; color: #2b1f14; font-weight: 600;">${INITIAL_EVENT_CONFIG.venue}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #047857; font-weight: bold;">Date:</td>
                <td style="padding: 6px 0; color: #2b1f14; font-weight: 600;">${INITIAL_EVENT_CONFIG.dates}</td>
              </tr>
            </table>

            <div style="background: #ecfdf5; border: 1px solid #a7f3d0; padding: 14px 18px; border-radius: 8px; color: #065f46; font-size: 13.5px; margin: 20px 0;">
              <strong>Instructions:</strong>
              <ul style="margin: 6px 0 0; padding-left: 20px;">
                <li>Visit the website and open <strong>Registration Status</strong>.</li>
                <li>Enter your Pass ID: <code>${registrationId}</code>.</li>
                <li>Download your official PDF Pass and show it at the desk on tournament day.</li>
              </ul>
            </div>

            <p style="font-style: italic; color: #5c4826; margin-top: 24px; text-align: center;">
              "Great things are achieved by hard work, dedication, and teamwork."<br>
              — <strong>Codathon 2K26 Committee</strong>
            </p>
          </div>

          <!-- Footer -->
          <div style="background: #e6dac3; border-top: 1px solid #8c6d3b; padding: 14px 24px; text-align: center; font-size: 11px; color: #6b5735;">
            Codathon 2K26 Committee · Ayya Nadar Janaki Ammal College (Autonomous) · Sivakasi, Tamil Nadu<br>
            For assistance: <a href="mailto:softtech.admin.st@gmail.com" style="color: #047857; font-weight: bold;">softtech.admin.st@gmail.com</a>
          </div>
        </div>
      </div>
    `;

    const emailUser = process.env.EMAIL_USER || 'softtech.admin.st@gmail.com';
    const emailPass = process.env.EMAIL_PASS || process.env.GMAIL_APP_PASSWORD || 'qwtewigmqvrqlugf';

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: emailUser,
        pass: emailPass,
      },
    });

    await transporter.sendMail({
      from: `"Codathon 2K26 - ANJAC" <${emailUser}>`,
      to: validEmails.join(', '),
      subject: `🎉 Codathon 2K26 — Registration Approved (Pass ID: ${registrationId || teamName})`,
      html: emailHtml,
    });

    console.log(`Approval email successfully sent to: ${validEmails.join(', ')}`);

    return NextResponse.json({
      success: true,
      recipients: validEmails,
    });
  } catch (err: any) {
    console.error('Send approval email route error:', err);
    return NextResponse.json({ error: err.message || 'Dispatch failed' }, { status: 500 });
  }
}
