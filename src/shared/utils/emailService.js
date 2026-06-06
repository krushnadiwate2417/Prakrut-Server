const nodemailer = require('nodemailer');

let transporter = null;

function getTransporter() {
  if (!transporter && process.env.SENDING_EMAIL && process.env.SENDING_EMAIL_PASSWORD) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.SENDING_EMAIL,
        pass: process.env.SENDING_EMAIL_PASSWORD,
      },
      tls: {
        rejectUnauthorized: false
      }
    });
  }
  return transporter;
}

exports.sendInterviewInvite = async (email, candidateName, companyName, interviewTitle, inviteLink) => {
  const t = getTransporter();
  if (!t) { console.warn('⚠️  Email not configured — skipping invite email'); return; }

  return t.sendMail({
    from: `"Prakrut AI" <${process.env.SENDING_EMAIL}>`,
    to: email,
    subject: `Interview Invitation from ${companyName}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
        <h2 style="color:#6366F1;">Interview Invitation</h2>
        <p>Hello ${candidateName},</p>
        <p>You have been invited by <strong>${companyName}</strong> for an interview.</p>
        <p><strong>Interview:</strong> ${interviewTitle}</p>
        <a href="${inviteLink}" style="display:inline-block;background:#6366F1;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;margin:16px 0;">Start Interview</a>
        <p style="color:#666;font-size:14px;">This link is valid for 7 days.</p>
        <p>Best regards,<br>AI Interviewer Team</p>
      </div>
    `,
  });
};

exports.sendInterviewResult = async (email, candidateName, companyName, interviewTitle, score, feedback) => {
  const t = getTransporter();
  if (!t) { console.warn('⚠️  Email not configured — skipping result email'); return; }

  return t.sendMail({
    from: `"AI Interviewer" <${process.env.SENDING_EMAIL}>`,
    to: email,
    subject: `Interview Result - ${companyName}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
        <h2 style="color:#6366F1;">Interview Result</h2>
        <p>Hello ${candidateName},</p>
        <p>Thank you for completing the interview at <strong>${companyName}</strong>.</p>
        <p><strong>Interview:</strong> ${interviewTitle}</p>
        <p><strong>Score:</strong> ${score}%</p>
        <h3>Feedback</h3>
        <p>${feedback}</p>
        <p>Best regards,<br>AI Interviewer Team</p>
      </div>
    `,
  });
};
