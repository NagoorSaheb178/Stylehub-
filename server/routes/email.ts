import { RequestHandler } from "express";
import nodemailer from 'nodemailer';
import { emailTemplates } from '../templates/emailTemplates';

// Hardcoded fallback credentials (used only if env vars are not provided)
// WARNING: Storing secrets in code is insecure. Prefer env vars in production.
const EMAIL_USER_FALLBACK = "nagoorsaheb718@gmail.com";
const EMAIL_PASS_FALLBACK = "rboq blff ppli rqvg"; // Gmail App Password

const hasEmailConfig = (): boolean => {
  return Boolean(
    (process.env.EMAIL_USER && process.env.EMAIL_PASS) ||
    (EMAIL_USER_FALLBACK && EMAIL_PASS_FALLBACK) ||
    process.env.EMAIL_SMTP_URL ||
    (process.env.EMAIL_HOST && process.env.EMAIL_PORT)
  );
};

interface OrderEmailData {
  orderId: string;
  customerName: string;
  customerEmail: string;
  productName: string;
  productImage: string;
  quantity: number;
  price: number;
  total: number;
  shippingAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
}

interface UserData {
  name: string;
  email: string;
}

// Create email transporter with enhanced configuration
const createTransporter = () => {
  // Prefer full SMTP URL if provided (e.g., smtp://user:pass@smtp.gmail.com:465)
  if (process.env.EMAIL_SMTP_URL) {
    return nodemailer.createTransport(process.env.EMAIL_SMTP_URL);
  }

  // Custom SMTP host configuration
  if (process.env.EMAIL_HOST && process.env.EMAIL_PORT) {
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT),
      secure: String(process.env.EMAIL_SECURE || '').toLowerCase() === 'true' || Number(process.env.EMAIL_PORT) === 465,
      auth: process.env.EMAIL_USER && process.env.EMAIL_PASS ? {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      } : undefined,
    });
  }

  // Default to Gmail service if only user/pass provided
  if ((process.env.EMAIL_USER && process.env.EMAIL_PASS) || (EMAIL_USER_FALLBACK && EMAIL_PASS_FALLBACK)) {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER || EMAIL_USER_FALLBACK,
        pass: process.env.EMAIL_PASS || EMAIL_PASS_FALLBACK,
      },
    });
  }

  throw new Error('Email configuration missing: set EMAIL_SMTP_URL or EMAIL_HOST/EMAIL_PORT or EMAIL_USER/EMAIL_PASS');
};

// Send welcome email for new signups
export const sendWelcomeEmail: RequestHandler = async (req, res) => {
  try {
    const { name, email }: UserData = req.body;

    if (!hasEmailConfig()) {
      throw new Error('Email configuration missing');
    }

    const transporter = createTransporter();

    const mailOptions = {
      from: `"StyleHub Team 🎯" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: '🎉 Welcome to StyleHub - Your Premium Shopping Journey Begins!',
      html: emailTemplates.welcome(name),
    };

    await transporter.sendMail(mailOptions);

    // Send notification to admin
    const adminNotification = {
      from: `"StyleHub System 📧" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      subject: '🆕 New User Registration - StyleHub',
      html: `
        <div style="font-family: Inter, sans-serif; padding: 20px; background: #f7fafc;">
          <div style="max-width: 500px; margin: 0 auto; background: white; border-radius: 12px; padding: 30px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
            <h2 style="color: #667eea; margin-bottom: 20px;">🆕 New User Registration</h2>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Registration Time:</strong> ${new Date().toLocaleString()}</p>
            <div style="margin-top: 20px; padding: 15px; background: #e6fffa; border-radius: 8px;">
              <p style="margin: 0; color: #234e52;">Welcome email has been automatically sent to the new user.</p>
            </div>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(adminNotification);

    res.json({ 
      success: true, 
      message: 'Welcome email sent successfully!' 
    });

  } catch (error) {
    console.error('Error sending welcome email:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to send welcome email',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Send sign-in notification email
export const sendSignInNotification: RequestHandler = async (req, res) => {
  try {
    const { name, email, loginTime, device } = req.body;

    if (!hasEmailConfig()) {
      throw new Error('Email configuration missing');
    }

    const transporter = createTransporter();

    const mailOptions = {
      from: `"StyleHub Security 🔐" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: '🔐 StyleHub Sign-In Notification',
      html: emailTemplates.signIn(name, loginTime, device),
    };

    await transporter.sendMail(mailOptions);

    res.json({ 
      success: true, 
      message: 'Sign-in notification sent successfully!' 
    });

  } catch (error) {
    console.error('Error sending sign-in notification:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to send sign-in notification',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Send order confirmation email with beautiful template
export const sendOrderConfirmation: RequestHandler = async (req, res) => {
  try {
    const orderData: OrderEmailData = req.body;

    if (!hasEmailConfig()) {
      throw new Error('Email configuration missing');
    }

    const transporter = createTransporter();

    // Email to customer with beautiful template
    const customerMailOptions = {
      from: `"StyleHub Orders 📦" <${process.env.EMAIL_USER}>`,
      to: orderData.customerEmail,
      subject: `🎉 Order Confirmed #${orderData.orderId.slice(-8).toUpperCase()} - StyleHub`,
      html: emailTemplates.orderConfirmation(orderData.customerName, orderData.orderId, orderData),
    };

    // Enhanced admin notification
    const adminMailOptions = {
      from: `"StyleHub System 📊" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      subject: `💰 New Order Alert #${orderData.orderId.slice(-8).toUpperCase()} - $${orderData.total}`,
      html: `
        <div style="font-family: Inter, sans-serif; padding: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
          <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.1);">
            <div style="background: linear-gradient(135deg, #48bb78 0%, #38a169 100%); padding: 30px; text-align: center; color: white;">
              <h1 style="margin: 0; font-size: 28px;">💰 New Order Received!</h1>
              <p style="margin: 10px 0 0; opacity: 0.9;">Ka-ching! Money in the bank! 🎉</p>
            </div>
            
            <div style="padding: 30px;">
              <div style="background: #f7fafc; border-radius: 12px; padding: 20px; margin-bottom: 20px;">
                <h2 style="color: #667eea; margin-bottom: 15px;">📋 Order Details</h2>
                <p><strong>Order ID:</strong> #${orderData.orderId.slice(-8).toUpperCase()}</p>
                <p><strong>Customer:</strong> ${orderData.customerName}</p>
                <p><strong>Email:</strong> ${orderData.customerEmail}</p>
                <p><strong>Total Amount:</strong> <span style="color: #48bb78; font-size: 24px; font-weight: bold;">$${orderData.total}</span></p>
              </div>
              
              <div style="display: flex; align-items: center; padding: 20px; background: white; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); margin-bottom: 20px;">
                <img src="${orderData.productImage}" alt="${orderData.productName}" style="width: 80px; height: 80px; border-radius: 12px; object-fit: cover; margin-right: 20px;">
                <div style="flex: 1;">
                  <h3 style="margin: 0 0 5px; color: #1a1a1a;">${orderData.productName}</h3>
                  <p style="margin: 0; color: #718096;">Quantity: ${orderData.quantity} × $${orderData.price}</p>
                </div>
              </div>
              
              <div style="background: #e6fffa; border: 2px solid #81e6d9; border-radius: 12px; padding: 20px;">
                <h3 style="color: #234e52; margin-bottom: 10px;">📍 Shipping Address</h3>
                <p style="margin: 0; color: #234e52;">
                  ${orderData.shippingAddress.street}<br>
                  ${orderData.shippingAddress.city}, ${orderData.shippingAddress.state} ${orderData.shippingAddress.zipCode}<br>
                  ${orderData.shippingAddress.country}
                </p>
              </div>
              
              <div style="text-align: center; margin-top: 30px;">
                <p style="color: #718096; margin: 0;">Time to process this order and make the customer happy! 🚀</p>
              </div>
            </div>
          </div>
        </div>
      `,
    };

    // Send both emails
    await Promise.all([
      transporter.sendMail(customerMailOptions),
      transporter.sendMail(adminMailOptions),
    ]);

    res.json({ 
      success: true, 
      message: 'Order confirmation emails sent successfully!' 
    });

  } catch (error) {
    console.error('Error sending order confirmation email:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to send order confirmation email',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Send order status update email
export const sendOrderStatusUpdate: RequestHandler = async (req, res) => {
  try {
    const { orderId, customerName, customerEmail, status, trackingNumber } = req.body;

    if (!hasEmailConfig()) {
      throw new Error('Email configuration missing');
    }

    const transporter = createTransporter();

    const statusSubjects = {
      pending: '⏳ Order Received',
      processing: '🔄 Order Processing', 
      shipped: '🚚 Order Shipped',
      delivered: '📦 Order Delivered',
      cancelled: '❌ Order Cancelled',
    };

    const mailOptions = {
      from: `"StyleHub Updates 📮" <${process.env.EMAIL_USER}>`,
      to: customerEmail,
      subject: `${statusSubjects[status as keyof typeof statusSubjects]} #${orderId.slice(-8).toUpperCase()}`,
      html: emailTemplates.orderStatusUpdate(customerName, orderId, status, trackingNumber),
    };

    await transporter.sendMail(mailOptions);

    // Admin notification for status updates
    const adminNotification = {
      from: `"StyleHub System 📊" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      subject: `📋 Order Status Updated - #${orderId.slice(-8).toUpperCase()}`,
      html: `
        <div style="font-family: Inter, sans-serif; padding: 20px; background: #f7fafc;">
          <div style="max-width: 500px; margin: 0 auto; background: white; border-radius: 12px; padding: 30px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
            <h2 style="color: #667eea;">📋 Order Status Updated</h2>
            <p><strong>Order ID:</strong> #${orderId.slice(-8).toUpperCase()}</p>
            <p><strong>Customer:</strong> ${customerName} (${customerEmail})</p>
            <p><strong>New Status:</strong> <span style="background: #667eea; color: white; padding: 4px 12px; border-radius: 12px; font-size: 12px;">${status.toUpperCase()}</span></p>
            ${trackingNumber ? `<p><strong>Tracking:</strong> ${trackingNumber}</p>` : ''}
            <div style="margin-top: 20px; padding: 15px; background: #e6fffa; border-radius: 8px;">
              <p style="margin: 0; color: #234e52;">Customer notification has been sent automatically.</p>
            </div>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(adminNotification);

    res.json({ 
      success: true, 
      message: 'Order status update email sent successfully!' 
    });

  } catch (error) {
    console.error('Error sending order status update email:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to send order status update email',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Send order cancellation email
export const sendOrderCancellation: RequestHandler = async (req, res) => {
  try {
    const { orderId, customerName, customerEmail, reason, refundAmount } = req.body;

    if (!hasEmailConfig()) {
      throw new Error('Email configuration missing');
    }

    const transporter = createTransporter();

    const mailOptions = {
      from: `"StyleHub Support 💔" <${process.env.EMAIL_USER}>`,
      to: customerEmail,
      subject: `😔 Order Cancelled #${orderId.slice(-8).toUpperCase()} - Refund Processing`,
      html: emailTemplates.orderCancellation(customerName, orderId, reason, refundAmount),
    };

    await transporter.sendMail(mailOptions);

    // Admin notification for cancellations
    const adminNotification = {
      from: `"StyleHub System 📊" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      subject: `💔 Order Cancelled - #${orderId.slice(-8).toUpperCase()}`,
      html: `
        <div style="font-family: Inter, sans-serif; padding: 20px; background: #f7fafc;">
          <div style="max-width: 500px; margin: 0 auto; background: white; border-radius: 12px; padding: 30px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
            <h2 style="color: #e53e3e;">💔 Order Cancelled</h2>
            <p><strong>Order ID:</strong> #${orderId.slice(-8).toUpperCase()}</p>
            <p><strong>Customer:</strong> ${customerName} (${customerEmail})</p>
            <p><strong>Reason:</strong> ${reason}</p>
            <p><strong>Refund Amount:</strong> <span style="color: #e53e3e; font-weight: bold;">$${refundAmount}</span></p>
            <div style="margin-top: 20px; padding: 15px; background: #fed7d7; border-radius: 8px;">
              <p style="margin: 0; color: #742a2a;">Customer cancellation notification has been sent. Process refund manually.</p>
            </div>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(adminNotification);

    res.json({ 
      success: true, 
      message: 'Order cancellation email sent successfully!' 
    });

  } catch (error) {
    console.error('Error sending order cancellation email:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to send order cancellation email',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Send password reset email
export const sendPasswordReset: RequestHandler = async (req, res) => {
  try {
    const { name, email, resetLink } = req.body;

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      throw new Error('Email configuration missing');
    }

    const transporter = createTransporter();

    const mailOptions = {
      from: `"StyleHub Security 🔐" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: '🔐 StyleHub Password Reset Request',
      html: emailTemplates.passwordReset(name, resetLink),
    };

    await transporter.sendMail(mailOptions);

    res.json({ 
      success: true, 
      message: 'Password reset email sent successfully!' 
    });

  } catch (error) {
    console.error('Error sending password reset email:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to send password reset email',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Test email functionality
export const testEmail: RequestHandler = async (req, res) => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      throw new Error('Email configuration missing');
    }

    const transporter = createTransporter();

    const testMailOptions = {
      from: `"StyleHub Test 🧪" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      subject: '🧪 StyleHub Email System Test',
      html: `
        <div style="font-family: Inter, sans-serif; padding: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
          <div style="max-width: 500px; margin: 0 auto; background: white; border-radius: 16px; padding: 30px; box-shadow: 0 20px 40px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 20px;">
              <h1 style="color: #667eea; margin: 0;">🧪 Email Test Successful!</h1>
            </div>
            <div style="background: #f0f8ff; border-radius: 12px; padding: 20px;">
              <h3 style="color: #667eea; margin-bottom: 15px;">✅ Email System Status</h3>
              <ul style="color: #4a5568; margin: 0; padding-left: 20px;">
                <li>SMTP Connection: Active ✅</li>
                <li>Authentication: Successful ✅</li>
                <li>Template Rendering: Working ✅</li>
                <li>Email Delivery: Successful ✅</li>
              </ul>
            </div>
            <div style="text-align: center; margin-top: 20px;">
              <p style="color: #718096; margin: 0;">Time: ${new Date().toLocaleString()}</p>
            </div>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(testMailOptions);

    res.json({ 
      success: true, 
      message: 'Test email sent successfully! Check your inbox.' 
    });

  } catch (error) {
    console.error('Error sending test email:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to send test email',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};
