// Gửi email thông báo qua EmailJS REST API (phía server).
// Cần bật "Allow EmailJS API for non-browser applications" trong EmailJS > Account > Security,
// và (khuyến nghị) đặt EMAILJS_PRIVATE_KEY.
export async function notifyAdmin(message) {
  const {
    EMAILJS_SERVICE_ID: serviceId,
    EMAILJS_TEMPLATE_ID: templateId,
    EMAILJS_PUBLIC_KEY: publicKey,
    EMAILJS_PRIVATE_KEY: privateKey,
  } = process.env;

  if (!serviceId || !templateId || !publicKey) return;

  try {
    const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        accessToken: privateKey || undefined,
        template_params: {
          to_name: 'Admin',
          message,
          time: new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }),
        },
      }),
    });
    if (!res.ok) console.error('EmailJS lỗi', res.status, await res.text());
  } catch (err) {
    console.error('Không gửi được email thông báo:', err.message);
  }
}
