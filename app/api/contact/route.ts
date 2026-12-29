import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(request: Request) {
  let locale = 'vi';

  try {
    const body = await request.json();
    locale = body?.locale === 'en' ? 'en' : 'vi';
    const isVi = locale === 'vi';
    const langTag = locale.toUpperCase();

    const name = String(body?.name || '').trim();
    const email = String(body?.email || '').trim();
    const phone = String(body?.phone || '').trim();
    const message = String(body?.message || '').trim();

    if (!name || !email || !message) {
      return NextResponse.json(
        {
          success: false,
          message: isVi
            ? 'Vui lòng điền đầy đủ Họ tên, Email và Nội dung liên hệ.'
            : 'Please fill in all required fields (Name, Email, and Message).',
        },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        {
          success: false,
          message: isVi
            ? 'Địa chỉ email không hợp lệ.'
            : 'Please enter a valid email address.',
        },
        { status: 400 }
      );
    }

    const smtpUser = process.env.SMTP_EMAIL;
    const smtpPass = process.env.SMTP_PASSWORD;

    if (!smtpUser || !smtpPass) {
      console.error('Thiếu cấu hình biến môi trường SMTP_EMAIL hoặc SMTP_PASSWORD');
      return NextResponse.json(
        {
          success: false,
          message: isVi
            ? 'Hệ thống gửi email đang bảo trì. Vui lòng liên hệ trực tiếp cskh@vpem.vn.'
            : 'Email service is temporarily unavailable. Please contact cskh@vpem.vn directly.',
        },
        { status: 500 }
      );
    }

    // Cấu hình SMTP Gmail với tài khoản xác thực chính thức
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safePhone = escapeHtml(phone || (isVi ? 'Không cung cấp' : 'Not provided'));
    const safeMessage = escapeHtml(message);

    // Nội dung Email gửi về hệ thống cskh@vpem.vn (from chuẩn SMTP + replyTo khách hàng)
    const mailOptions = {
      from: `"VPEM Website" <${smtpUser}>`,
      replyTo: `"${safeName}" <${email}>`,
      to: 'cskh@vpem.vn',
      subject: `[VPEM WEB - ${langTag}] Có liên hệ mới từ ${safeName}`,
      html: `
        <h2 style="color: #FF6C0E;">Bạn có một yêu cầu liên hệ mới từ website VPEM (${langTag})</h2>
        <p><strong>Khách hàng / Đối tác:</strong> ${safeName}</p>
        <p><strong>Email:</strong> ${safeEmail}</p>
        <p><strong>Số điện thoại:</strong> ${safePhone}</p>
        <div style="background-color: #f8fafc; padding: 15px; border-radius: 8px; margin-top: 20px; border-left: 4px solid #80BC00;">
          <p><strong>Nội dung:</strong></p>
          <p style="white-space: pre-wrap;">${safeMessage}</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json(
      {
        success: true,
        message: isVi
          ? 'Email đã được gửi thành công'
          : 'Your message has been sent successfully',
      },
      { status: 200 }
    );
  } catch (error) {
    const isVi = locale === 'vi';
    console.error('Lỗi gửi email:', error);
    return NextResponse.json(
      {
        success: false,
        message: isVi ? 'Không thể gửi email' : 'Failed to send email',
      },
      { status: 500 }
    );
  }
}
