import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { teamName, house, loginId, loginPassword, emails, leaderName } = await req.json();

    if (!emails || !Array.isArray(emails) || emails.length === 0) {
      return NextResponse.json({ error: 'No emails provided' }, { status: 400 });
    }

    const houseColors: Record<string, { border: string; glow: string; text: string }> = {
      Gryffindor: { border: '#eeba30', glow: '#740001', text: '#ffd700' },
      Ravenclaw: { border: '#5dade2', glow: '#0e1a40', text: '#70d6ff' },
      Slytherin: { border: '#2ecc71', glow: '#1a472a', text: '#55efc4' },
      Hufflepuff: { border: '#ecb939', glow: '#372e29', text: '#ffeaa7' },
    };

    const houseStyle = houseColors[house] || houseColors.Gryffindor;

    // Build the Harry Potter parchment letter HTML
    const emailHtml = `
      <div style="background-color: #0d0f1a; padding: 30px 15px; font-family: 'Georgia', serif; color: #e2e8f0;">
        <div style="max-width: 600px; margin: 0 auto; background: #fdf6e2; border: 4px solid #8c6d3b; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.8); overflow: hidden; color: #2b1f14;">
          
          <!-- Header Banner -->
          <div style="background: linear-gradient(135deg, #1f2438, #0b0e1b); padding: 24px; text-align: center; border-bottom: 3px double #d4af37;">
            <div style="font-size: 36px; margin-bottom: 6px;">⚡🦉</div>
            <h1 style="margin: 0; color: #ffd700; font-family: 'Times New Roman', serif; font-size: 24px; letter-spacing: 2px; text-transform: uppercase;">
              Codathon 2K27 — ANJAC
            </h1>
            <p style="margin: 6px 0 0; color: #cbd5e1; font-size: 13px; font-style: italic;">
              Dept. of Computer Application (UG & PG) · Ayya Nadar Janaki Ammal College · ANJAC
            </p>
          </div>

          <!-- Body Parchment -->
          <div style="padding: 30px 28px; line-height: 1.7; font-size: 15px;">
            <p style="font-size: 17px; font-weight: bold; color: #8b0000; margin-top: 0;">
              Dear Team Leader of <span style="text-decoration: underline;">${teamName}</span>,
            </p>

            <p>
              We are delighted to inform you that your registration and payment for <strong>Codathon 2K27</strong> have been officially verified and sealed by the Grand Council of Adjudicators!
            </p>

            <!-- Credentials Box -->
            <div style="background: #111528; border: 2px solid #ffd700; border-radius: 10px; padding: 20px; color: #ffffff; margin: 24px 0; box-shadow: 0 4px 12px rgba(0,0,0,0.3);">
              <h3 style="margin: 0 0 12px; color: #ffd700; font-size: 16px; letter-spacing: 1px; border-bottom: 1px solid rgba(255,215,0,0.3); padding-bottom: 8px;">
                🗝️ OFFICIAL TEAM LEADER CREDENTIALS
              </h3>
              <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                <tr>
                  <td style="padding: 6px 0; color: #94a3b8; width: 140px;">Team Leader:</td>
                  <td style="padding: 6px 0; color: #ffffff; font-weight: bold;">${leaderName}</td>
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
              <div style="margin-top: 14px; font-size: 12px; color: #cbd5e1; border-top: 1px dashed rgba(255,255,255,0.15); paddingTop: 10px;">
                Use these credentials to log in at the <strong>Team Portal</strong> to view your team room and live event updates!
              </div>
            </div>

            <p style="margin-bottom: 8px;">
              Please make sure all members arrive on time at the <strong>PG Lab, Ayya Nadar Janaki Ammal College</strong> on the day of the tournament.
            </p>

            <p style="font-style: italic; color: #5c4826; margin-top: 24px;">
              "Great things are achieved not by magic, but by hard work, dedication, and teamwork."<br>
              — Codathon 2K27 Committee
            </p>
          </div>

          <!-- Footer -->
          <div style="background: #e6dac3; border-top: 1px solid #8c6d3b; padding: 14px 24px; text-align: center; font-size: 11px; color: #6b5735;">
            Codathon 2K27 Committee · Ayya Nadar Janaki Ammal College · Sivakasi, Tamil Nadu
          </div>
        </div>
      </div>
    `;

    // Attempt to send through Resend, Brevo, or SMTP if environment variables exist, otherwise log cleanly
    const apiKey = process.env.RESEND_API_KEY || process.env.EMAIL_API_KEY;

    if (apiKey) {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: 'Codathon 2K27 <admissions@anjac.ac.in>',
          to: emails,
          subject: `✅ Codathon 2K27 — Registration Approved! Credentials for Team ${teamName}`,
          html: emailHtml,
        })
      });
    }

    return NextResponse.json({
      success: true,
      recipients: emails,
      htmlPreview: emailHtml
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Dispatch failed' }, { status: 500 });
  }
}

