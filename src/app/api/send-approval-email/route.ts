import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: Request) {
  try {
    const { teamName, house, loginId, loginPassword, emails, leaderName, registrationId } = await req.json();

    if (!emails || !Array.isArray(emails) || emails.length === 0) {
      return NextResponse.json({ error: 'No emails provided' }, { status: 400 });
    }

    const validEmails = emails
      .map((e: any) => String(e).trim())
      .filter((e: string) => Boolean(e && e.includes('@')));

    if (validEmails.length === 0) {
      return NextResponse.json({ error: 'No valid recipient email addresses' }, { status: 400 });
    }

    // Build the Harry Potter parchment letter HTML
    const emailHtml = `
      <div style="background-color: #0d0f1a; padding: 30px 15px; font-family: 'Georgia', serif; color: #e2e8f0;">
        <div style="max-width: 600px; margin: 0 auto; background: #fdf6e2; border: 4px solid #10b981; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.8); overflow: hidden; color: #2b1f14;">
          
          <!-- Header Banner -->
          <div style="background: linear-gradient(135deg, #064e3b, #0b1a13); padding: 24px; text-align: center; border-bottom: 3px double #10b981;">
            <div style="font-size: 36px; margin-bottom: 6px;">⚡ 🦉 🏆</div>
            <h1 style="margin: 0; color: #6ee7b7; font-family: 'Times New Roman', serif; font-size: 24px; letter-spacing: 2px; text-transform: uppercase;">
              ENTRY APPROVED &amp; CONFIRMED
            </h1>
            <p style="margin: 6px 0 0; color: #cbd5e1; font-size: 13px; font-style: italic;">
              Codathon 2K26 · Dept. of Computer Application · Ayya Nadar Janaki Ammal College (Autonomous), Sivakasi
            </p>
          </div>

          <!-- Body Parchment -->
          <div style="padding: 30px 28px; line-height: 1.7; font-size: 15px;">
            <p style="font-size: 17px; font-weight: bold; color: #047857; margin-top: 0;">
              Congratulations ${leaderName ? `${leaderName} &amp; Team` : `Team ${teamName}`}!
            </p>

            <p>
              We are delighted to inform you that your registration and payment for <strong>Codathon 2K26</strong> have been <strong>OFFICIALLY VERIFIED AND APPROVED</strong> by the Grand Council of Adjudicators!
            </p>

            <!-- Pass ID Box -->
            <div style="background: #022c22; border: 2px solid #10b981; border-radius: 10px; padding: 18px; color: #ffffff; margin: 20px 0; text-align: center;">
              <div style="font-size: 11px; color: #a7f3d0; letter-spacing: 2px; font-weight: bold;">OFFICIAL ENTRY PASS ID</div>
              <div style="font-size: 28px; font-weight: 900; color: #6ee7b7; letter-spacing: 2px; margin-top: 4px; font-family: monospace;">
                ${registrationId || 'VERIFIED'}
              </div>
              <div style="font-size: 12px; color: #34d399; margin-top: 6px; font-weight: bold;">
                STATUS: APPROVED FOR TOURNAMENT
              </div>
            </div>

            <!-- Credentials Box -->
            <div style="background: #111528; border: 2px solid #ffd700; border-radius: 10px; padding: 20px; color: #ffffff; margin: 24px 0; box-shadow: 0 4px 12px rgba(0,0,0,0.3);">
              <h3 style="margin: 0 0 12px; color: #ffd700; font-size: 16px; letter-spacing: 1px; border-bottom: 1px solid rgba(255,215,0,0.3); padding-bottom: 8px;">
                🗝️ OFFICIAL TEAM CREDENTIALS
              </h3>
              <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                ${leaderName ? `
                <tr>
                  <td style="padding: 6px 0; color: #94a3b8; width: 140px;">Team Leader:</td>
                  <td style="padding: 6px 0; color: #ffffff; font-weight: bold;">${leaderName}</td>
                </tr>` : ''}
                <tr>
                  <td style="padding: 6px 0; color: #94a3b8; width: 140px;">Team Name:</td>
                  <td style="padding: 6px 0; color: #ffffff; font-weight: bold;">${teamName}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #94a3b8;">Login ID / User:</td>
                  <td style="padding: 6px 0; color: #60a5fa; font-family: monospace; font-size: 16px; font-weight: bold;">${loginId}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #94a3b8;">Password:</td>
                  <td style="padding: 6px 0; color: #ffd700; font-family: monospace; font-size: 16px; font-weight: bold;">${loginPassword}</td>
                </tr>
              </table>
              <div style="margin-top: 14px; font-size: 12px; color: #cbd5e1; border-top: 1px dashed rgba(255,255,255,0.15); padding-top: 10px;">
                Use these credentials to log in at the <strong>Team Portal</strong> to view your team room and live event updates!
              </div>
            </div>

            <p style="margin-bottom: 8px;">
              Please make sure all 3 team members arrive on time at the <strong>PG Lab, Ayya Nadar Janaki Ammal College</strong> on the tournament day. You can also download your Golden PDF Pass on the website using your Pass ID.
            </p>

            <p style="font-style: italic; color: #5c4826; margin-top: 24px;">
              "Great things are achieved not by magic, but by hard work, dedication, and teamwork."<br>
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
      subject: `🎉 Codathon 2K26 Pass Approved — Credentials for Team ${teamName}`,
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
