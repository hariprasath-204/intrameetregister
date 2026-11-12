import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { db } from '../../../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { INITIAL_EVENT_CONFIG } from '../../../lib/initialData';

export async function POST(req: Request) {
  try {
    const {
      registrationId,
      college,
      department,
      members,
      transactionId,
      amount,
      paymentStatus = 'pending',
    } = await req.json();

    if (!Array.isArray(members) || members.length === 0) {
      return NextResponse.json({ error: 'No member emails provided' }, { status: 400 });
    }

    // Fetch dynamic event config (venue, dates) from Firestore DB with fallback to INITIAL_EVENT_CONFIG
    let eventVenue = INITIAL_EVENT_CONFIG.venue;
    let eventDates = INITIAL_EVENT_CONFIG.dates;
    try {
      if (db) {
        const configSnap = await getDoc(doc(db, 'events', 'config'));
        if (configSnap.exists()) {
          const cfg = configSnap.data();
          if (cfg?.venue) eventVenue = cfg.venue;
          if (cfg?.dates) eventDates = cfg.dates;
        }
      }
    } catch (dbErr) {
      console.warn('Config fetch error in email route:', dbErr);
    }

    // Collect all valid emails from all 3 team members
    const recipientEmails = members
      .map((m: any) => m.email?.trim())
      .filter((e: string) => Boolean(e && e.includes('@')));

    if (recipientEmails.length === 0) {
      return NextResponse.json({ error: 'No valid recipient email addresses' }, { status: 400 });
    }

    // Build Hogwarts Acceptance / Enrolment Parchment Letter HTML
    const emailHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Codathon 2K26 Registration Confirmation</title>
    </head>
    <body style="margin: 0; padding: 24px 10px; background-color: #060814; font-family: 'Georgia', 'Times New Roman', serif; color: #1a1612;">
      <div style="max-width: 620px; margin: 0 auto; background: #faf4e3; border: 3px double #8c6d3b; border-radius: 12px; box-shadow: 0 12px 40px rgba(0,0,0,0.85); overflow: hidden;">
        
        <!-- Header Banner (Hogwarts / ANJAC) -->
        <div style="background: linear-gradient(135deg, #101426, #060913); padding: 26px 20px; text-align: center; border-bottom: 3px double #d4af37;">
          <div style="font-size: 34px; margin-bottom: 6px;">⚡ 🦉 🏆</div>
          <h1 style="margin: 0; color: #ffd700; font-family: 'Times New Roman', serif; font-size: 24px; letter-spacing: 2px; text-transform: uppercase;">
            CODATHON 2K26
          </h1>
          <p style="margin: 6px 0 0; color: #f1f5f9; font-size: 13px; font-weight: bold; letter-spacing: 1px;">
            AYYA NADAR JANAKI AMMAL COLLEGE (AUTONOMOUS), SIVAKASI
          </p>
          <p style="margin: 4px 0 0; color: #cbd5e1; font-size: 12px; font-style: italic;">
            Department of Computer Application (UG &amp; PG)
          </p>
        </div>

        <!-- Official Acceptance Letter Body -->
        <div style="padding: 30px 26px; line-height: 1.7; font-size: 14.5px; color: #2b1f14;">
          <p style="font-size: 17px; font-weight: bold; color: #8b0000; margin-top: 0; text-transform: uppercase; letter-spacing: 0.5px;">
            Dear Wizard Participants,
          </p>

          <p>
            We are pleased to inform you that your team has been officially enrolled in <strong>Codathon 2K26</strong>! Your registration entry has been sealed in the <em>Goblet of Code</em>.
          </p>

          <!-- Golden Registration Box -->
          <div style="background: #101426; border: 2px solid #ffd700; border-radius: 10px; padding: 20px; color: #ffffff; margin: 24px 0; box-shadow: 0 6px 20px rgba(0,0,0,0.4);">
            <div style="text-align: center; border-bottom: 1px solid rgba(255,215,0,0.3); padding-bottom: 12px; margin-bottom: 14px;">
              <div style="font-size: 11px; color: #d4af37; letter-spacing: 2px; font-weight: bold;">OFFICIAL REGISTRATION ID</div>
              <div style="font-size: 26px; font-weight: 900; color: #ffd700; letter-spacing: 2px; margin-top: 4px; font-family: 'Courier New', monospace;">
                ${registrationId}
              </div>
              <div style="font-size: 11px; color: #94a3b8; margin-top: 4px;">
                Show this Registration ID or present your PDF Pass at the verification desk.
              </div>
            </div>

            <table style="width: 100%; border-collapse: collapse; font-size: 13.5px;">
              <tr>
                <td style="padding: 5px 0; color: #94a3b8; width: 140px;">College / Inst:</td>
                <td style="padding: 5px 0; color: #ffffff; font-weight: 600;">${college}</td>
              </tr>
              <tr>
                <td style="padding: 5px 0; color: #94a3b8;">Department:</td>
                <td style="padding: 5px 0; color: #ffffff;">${department}</td>
              </tr>
              <tr>
                <td style="padding: 5px 0; color: #94a3b8;">Payment Ref / UTR:</td>
                <td style="padding: 5px 0; color: #60a5fa; font-family: monospace;">${transactionId || 'N/A'}</td>
              </tr>
              <tr>
                <td style="padding: 5px 0; color: #94a3b8;">Fee Paid:</td>
                <td style="padding: 5px 0; color: #4ade80; font-weight: bold;">₹${amount || 600} (${paymentStatus.toUpperCase()})</td>
              </tr>
            </table>
          </div>

          <!-- Team Members List -->
          <h3 style="color: #740001; font-size: 15px; margin: 20px 0 10px; border-bottom: 1px solid #d4af37; padding-bottom: 4px; text-transform: uppercase;">
            👥 Registered Team Members:
          </h3>
          <ol style="margin: 0; padding-left: 20px; font-size: 13.5px; line-height: 1.8;">
            ${members
              .map(
                (m: any, i: number) => `
                <li style="margin-bottom: 6px;">
                  <strong>${m.name}</strong> 
                  ${m.rollNo ? `(Roll: ${m.rollNo})` : ''} 
                  ${m.year ? `· ${m.year}` : ''}<br>
                  <span style="color: #555; font-size: 12px;">✉ ${m.email || 'N/A'} | 📞 ${m.phone || 'N/A'}</span>
                </li>`
              )
              .join('')}
          </ol>

          <!-- Instructions & PDF notice -->
          <div style="background: rgba(140, 109, 59, 0.12); border-left: 4px solid #8c6d3b; padding: 14px 16px; margin: 22px 0; font-size: 13px;">
            📌 <strong>Important Notice:</strong><br>
            • Please arrive at <strong>${eventVenue}</strong> on <strong>${eventDates}</strong>.<br>
            • You can view and download your official <strong>Registration PDF Pass</strong> anytime from the website via the <strong>Registration Status</strong> menu using your ID: <strong>${registrationId}</strong>.
          </div>

          <p style="font-style: italic; color: #5c4826; margin-top: 24px; text-align: center;">
            "Words are, in my not-so-humble opinion, our most inexhaustible source of magic."<br>
            — <strong>Codathon 2K26 Organizing Committee</strong>
          </p>
        </div>

        <!-- Footer -->
        <div style="background: #e6dac3; border-top: 2px solid #8c6d3b; padding: 14px 20px; text-align: center; font-size: 11px; color: #5c4826;">
          Department of Computer Application (UG &amp; PG) • Ayya Nadar Janaki Ammal College (Autonomous), Sivakasi<br>
          For queries, reach out to <a href="mailto:softtech.admin.st@gmail.com" style="color: #8b0000; font-weight: bold;">softtech.admin.st@gmail.com</a>
        </div>

      </div>
    </body>
    </html>
    `;

    // Attempt sending via nodemailer if SMTP credentials or Gmail App Password exist
    const emailUser = process.env.EMAIL_USER || 'softtech.admin.st@gmail.com';
    const emailPass = process.env.EMAIL_PASS || process.env.GMAIL_APP_PASSWORD;

    let emailSent = false;
    let sendResult = 'No credentials provided; preview ready';

    if (emailPass) {
      try {
        const transporter = nodemailer.createTransport({
          service: 'gmail',
          auth: {
            user: emailUser,
            pass: emailPass,
          },
        });

        await transporter.sendMail({
          from: `"Codathon 2K26 - ANJAC" <${emailUser}>`,
          to: recipientEmails.join(', '),
          subject: `⚡ Codathon 2K26 Registration Confirmed — ID: ${registrationId}`,
          html: emailHtml,
        });

        emailSent = true;
        sendResult = `Sent successfully to ${recipientEmails.length} recipients`;
      } catch (err: any) {
        console.warn('Nodemailer direct dispatch note:', err.message);
        sendResult = `Dispatch attempted: ${err.message}`;
      }
    } else {
      // Also try Resend if configured
      const resendKey = process.env.RESEND_API_KEY;
      if (resendKey) {
        try {
          await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${resendKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              from: `Codathon 2K26 <${emailUser}>`,
              to: recipientEmails,
              subject: `⚡ Codathon 2K26 Registration Confirmed — ID: ${registrationId}`,
              html: emailHtml,
            }),
          });
          emailSent = true;
          sendResult = `Sent via Resend to ${recipientEmails.length} recipients`;
        } catch (resendErr: any) {
          sendResult = `Resend attempt note: ${resendErr.message}`;
        }
      }
    }

    return NextResponse.json({
      success: true,
      emailSent,
      sendResult,
      recipients: recipientEmails,
      registrationId,
    });
  } catch (error: any) {
    console.error('Email API route error:', error);
    return NextResponse.json({ error: error.message || 'Failed to dispatch email' }, { status: 500 });
  }
}

