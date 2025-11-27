import nodemailer from "nodemailer";

export const enviarCorreo = async (
  to: string,
  nombre: string,
  asunto: string,
  cuerpo: string
) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: `"LavaUAP 🧺" <${process.env.EMAIL_USER}>`,
      to: to,
      subject: asunto,
      html: `
        <div style="font-family: sans-serif; padding: 20px; color: #333;">
          <h2 style="color: #2563eb;">Hola, ${nombre} 👋</h2>
          <p>${cuerpo}</p>
          <hr style="border:0; border-top:1px solid #eee; margin:20px 0;">
          <p style="font-size:12px; color:#888;">Sistema Automático LavaUAP</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log("📧 Correo enviado a:", to);
  } catch (error) {
    console.error("❌ Error enviando correo:", error);
  }
};
