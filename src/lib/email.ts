import nodemailer from 'nodemailer';
import { INITIAL_EVENT_CONFIG } from './initialData';

const emailUser = process.env.EMAIL_USER || 'softtech.admin.st@gmail.com';
const emailPass = process.env.EMAIL_PASS || process.env.GMAIL_APP_PASSWORD || 'qwtewigmqvrqlugf';

function createTransporter() {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: emailUser,
      pass: emailPass,
    },
  });
}

/**
 * Send registration received confirmation email to all members
 */
export async function sendRegistrationReceivedEmail(params: {
  registrationId: string;
  college: string;
  department: string;
  members: Array<{ name: string; email: string; phone?: string; rollNo?: string }>;
  leaderName?: string;
  leaderRollNo?: string;
  transactionId?: string;
  amount?: number;
}) {
  const { registrationId, college, department, members, leaderName = '', leaderRollNo = '', transactionId = '', amount = 0 } = params;
  const resolvedLeaderRoll = leaderRollNo || members[0]?.rollNo || '';

  const recipientEmails = members
    .map((m) => m.email?.trim())
    .filter((e): e is string => Boolean(e && e.includes('@')));

  if (recipientEmails.length === 0) {
    console.warn('sendRegistrationReceivedEmail: No recipient emails found');
    return false;
  }

  const emailHtml = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <title>Codathon 2K26 Registration Confirmation</title>
  </head>
  <body style="margin: 0; padding: 24px 10px; background-color: #060814; font-family: 'Georgia', 'Times New Roman', serif; color: #1a1612;">
    <div style="max-width: 620px; margin: 0 auto; background: #faf4e3; border: 3px double #8c6d3b; border-radius: 12px; box-shadow: 0 12px 40px rgba(0,0,0,0.85); overflow: hidden;">
      
      <!-- Header -->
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

      <!-- Letter Body -->
      <div style="padding: 30px 26px; line-height: 1.7; font-size: 14.5px; color: #2b1f14;">
        <p style="font-size: 17px; font-weight: bold; color: #8b0000; margin-top: 0; text-transform: uppercase;">
          Dear Team Members,
        </p>

        <p>
          We are pleased to inform you that your team's registration for <strong>Codathon 2K26</strong> has been received and logged!
        </p>

        <!-- Pass ID & Leader Credentials Box -->
        <div style="background: #101426; border: 2px solid #ffd700; border-radius: 10px; padding: 20px; color: #ffffff; margin: 24px 0; text-align: center;">
          <div style="font-size: 11px; color: #d4af37; letter-spacing: 2px; font-weight: bold;">TEAM ID</div>
          <div style="font-size: 28px; font-weight: 900; color: #ffd700; letter-spacing: 2px; margin-top: 4px; font-family: monospace;">
            ${registrationId}
          </div>
          <div style="margin-top: 14px; padding-top: 12px; border-top: 1px dashed rgba(212, 175, 55, 0.45); font-size: 14px; line-height: 1.8;">
            ${leaderName ? `<div><span style="color: #cbd5e1;">Team Leader:</span> <strong style="color: #ffffff;">${leaderName}</strong></div>` : ''}
            <div><span style="color: #cbd5e1;">Leader Team ID:</span> <strong style="color: #ffd700; font-family: monospace;">${registrationId}</strong></div>
            <div><span style="color: #cbd5e1;">Password:</span> <strong style="color: #ffd700; font-family: monospace;">${resolvedLeaderRoll}</strong></div>
          </div>
          <div style="font-size: 12px; color: ${amount > 0 ? '#f59e0b' : '#34d399'}; margin-top: 10px; font-weight: bold;">
            ${amount > 0 ? '⏳ STATUS: PAYMENT PENDING ADMIN VERIFICATION' : '⚡ STATUS: REGISTRATION CONFIRMED (FREE ENTRY)'}
          </div>
        </div>

        <table style="width: 100%; border-collapse: collapse; font-size: 13.5px; margin-bottom: 20px;">
          <tr>
            <td style="padding: 6px 0; color: #8c6d3b; width: 140px; font-weight: bold;">College:</td>
            <td style="padding: 6px 0; color: #2b1f14; font-weight: 600;">${college} — ${department}</td>
          </tr>
          ${amount > 0 ? `
          <tr>
            <td style="padding: 6px 0; color: #8c6d3b; font-weight: bold;">UTR / Ref ID:</td>
            <td style="padding: 6px 0; color: #2b1f14; font-weight: 600;">${transactionId}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #8c6d3b; font-weight: bold;">Amount:</td>
            <td style="padding: 6px 0; color: #2b1f14; font-weight: 600;">₹${amount}</td>
          </tr>
          ` : `
          <tr>
            <td style="padding: 6px 0; color: #8c6d3b; font-weight: bold;">Registration Fee:</td>
            <td style="padding: 6px 0; color: #15803d; font-weight: 700;">Free (No Fee)</td>
          </tr>
          `}
          <tr>
            <td style="padding: 6px 0; color: #8c6d3b; font-weight: bold;">Venue:</td>
            <td style="padding: 6px 0; color: #2b1f14; font-weight: 600;">${INITIAL_EVENT_CONFIG.venue}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #8c6d3b; font-weight: bold;">Date:</td>
            <td style="padding: 6px 0; color: #2b1f14; font-weight: 600;">${INITIAL_EVENT_CONFIG.dates}</td>
          </tr>
        </table>

        <!-- Participants -->
        <div style="background: rgba(140, 109, 59, 0.1); border-left: 4px solid #d4af37; padding: 12px 16px; margin: 18px 0; border-radius: 4px;">
          <div style="font-size: 12px; font-weight: bold; color: #8c6d3b; margin-bottom: 6px;">TEAM MEMBERS:</div>
          ${members
            .map(
              (m) =>
                `<div style="font-size: 13px; margin-bottom: 4px;">• <strong>${m.name}</strong> ${
                  m.rollNo ? `(Roll No: <strong>${m.rollNo}</strong>)` : ''
                } — ${m.email}</div>`
            )
            .join('')}
        </div>

        <p style="font-size: 13px; color: #5c4826;">
          ${amount > 0
            ? 'Your payment screenshot and UTR are being verified by our administrators. Once approved, you will receive another email confirming your entry pass!'
            : 'Your team registration is confirmed! Please keep your Team ID and Password (Team Leader Roll No) handy for event day.'}
        </p>

        <p style="font-style: italic; color: #5c4826; margin-top: 24px; text-align: center;">
          — <strong>Codathon 2K26 Organizing Committee</strong>
        </p>
      </div>

      <!-- Footer -->
      <div style="background: #e6dac3; border-top: 2px solid #8c6d3b; padding: 14px 20px; text-align: center; font-size: 11px; color: #5c4826;">
        Department of Computer Application (UG &amp; PG) • Ayya Nadar Janaki Ammal College (Autonomous), Sivakasi<br>
        For queries: <a href="mailto:softtech.admin.st@gmail.com" style="color: #8b0000; font-weight: bold;">softtech.admin.st@gmail.com</a>
      </div>

    </div>
  </body>
  </html>
  `;

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"Codathon 2K26 - ANJAC" <${emailUser}>`,
      to: recipientEmails.join(', '),
      subject: `⚡ Codathon 2K26 Registration Confirmed — Team ID: ${registrationId}`,
      html: emailHtml,
    });
    console.log(`Registration email sent to: ${recipientEmails.join(', ')}`);
    return true;
  } catch (err: any) {
    console.error('sendRegistrationReceivedEmail error:', err.message);
    return false;
  }
}

/**
 * Send approval confirmation email to team members when admin marks payment as verified
 */
export async function sendApprovalEmail(params: {
  registrationId: string;
  teamName: string;
  college: string;
  leaderName: string;
  recipientEmails: string[];
}) {
  const { registrationId, teamName, college, leaderName, recipientEmails } = params;

  const validEmails = recipientEmails
    .map((e) => e?.trim())
    .filter((e): e is string => Boolean(e && e.includes('@')));

  if (validEmails.length === 0) {
    console.warn('sendApprovalEmail: No recipient emails found');
    return false;
  }

  const emailHtml = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <title>Codathon 2K26 Entry Pass Approved</title>
  </head>
  <body style="margin: 0; padding: 24px 10px; background-color: #060814; font-family: 'Georgia', 'Times New Roman', serif; color: #1a1612;">
    <div style="max-width: 620px; margin: 0 auto; background: #faf4e3; border: 3px double #10b981; border-radius: 12px; box-shadow: 0 12px 40px rgba(0,0,0,0.85); overflow: hidden;">
      
      <!-- Header -->
      <div style="background: linear-gradient(135deg, #064e3b, #022c22); padding: 26px 20px; text-align: center; border-bottom: 3px double #10b981;">
        <div style="font-size: 34px; margin-bottom: 6px;">🎉 🏆 ⚡</div>
        <h1 style="margin: 0; color: #6ee7b7; font-family: 'Times New Roman', serif; font-size: 24px; letter-spacing: 2px; text-transform: uppercase;">
          ENTRY APPROVED!
        </h1>
        <p style="margin: 6px 0 0; color: #f1f5f9; font-size: 13px; font-weight: bold; letter-spacing: 1px;">
          CODATHON 2K26 • ANJAC SIVAKASI
        </p>
      </div>

      <!-- Letter Body -->
      <div style="padding: 30px 26px; line-height: 1.7; font-size: 14.5px; color: #2b1f14;">
        <p style="font-size: 17px; font-weight: bold; color: #047857; margin-top: 0; text-transform: uppercase;">
          Congratulations, ${leaderName} &amp; Team!
        </p>

        <p>
          Your payment and registration details for <strong>Codathon 2K26</strong> have been <strong>OFFICIALLY VERIFIED AND APPROVED</strong>!
        </p>

        <!-- Approved Golden Pass Box -->
        <div style="background: #022c22; border: 2px solid #10b981; border-radius: 10px; padding: 20px; color: #ffffff; margin: 24px 0; text-align: center;">
          <div style="font-size: 11px; color: #a7f3d0; letter-spacing: 2px; font-weight: bold;">OFFICIAL ENTRY PASS ID</div>
          <div style="font-size: 30px; font-weight: 900; color: #6ee7b7; letter-spacing: 3px; margin-top: 4px; font-family: monospace;">
            ${registrationId}
          </div>
          <div style="font-size: 13px; color: #34d399; margin-top: 8px; font-weight: bold;">
            STATUS: APPROVED
          </div>
        </div>

        <table style="width: 100%; border-collapse: collapse; font-size: 13.5px; margin-bottom: 20px;">
          <tr>
            <td style="padding: 6px 0; color: #047857; width: 140px; font-weight: bold;">Team ID:</td>
            <td style="padding: 6px 0; color: #2b1f14; font-weight: 600;">${registrationId}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #047857; font-weight: bold;">College:</td>
            <td style="padding: 6px 0; color: #2b1f14; font-weight: 600;">${college}</td>
          </tr>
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
          <strong>Next Steps:</strong>
          <ul style="margin: 6px 0 0; padding-left: 20px;">
            <li>Visit the website and click on <strong>Registration Status</strong>.</li>
            <li>Enter your Pass ID: <code>${registrationId}</code>.</li>
            <li>Download or print your official Golden PDF Pass to present at the registration desk.</li>
          </ul>
        </div>

        <p style="font-style: italic; color: #5c4826; margin-top: 24px; text-align: center;">
          "May your code compile on the first try!"<br>
          — <strong>Codathon 2K26 Organizing Committee</strong>
        </p>
      </div>

      <!-- Footer -->
      <div style="background: #e6dac3; border-top: 2px solid #8c6d3b; padding: 14px 20px; text-align: center; font-size: 11px; color: #5c4826;">
        Department of Computer Application (UG &amp; PG) • Ayya Nadar Janaki Ammal College (Autonomous), Sivakasi<br>
        For queries: <a href="mailto:softtech.admin.st@gmail.com" style="color: #8b0000; font-weight: bold;">softtech.admin.st@gmail.com</a>
      </div>

    </div>
  </body>
  </html>
  `;

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"Codathon 2K26 - ANJAC" <${emailUser}>`,
      to: validEmails.join(', '),
      subject: `🎉 Codathon 2K26 Pass Approved — ID: ${registrationId}`,
      html: emailHtml,
    });
    console.log(`Approval email sent to: ${validEmails.join(', ')}`);
    return true;
  } catch (err: any) {
    console.error('sendApprovalEmail error:', err.message);
    return false;
  }
}

