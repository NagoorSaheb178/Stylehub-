// Beautiful email templates with attractive styling

const baseStyles = `
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      line-height: 1.6;
      color: #1a1a1a;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 40px 20px;
    }
    
    .email-container {
      max-width: 600px;
      margin: 0 auto;
      background: #ffffff;
      border-radius: 20px;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }
    
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 40px 30px;
      text-align: center;
      color: white;
    }
    
    .logo {
      font-size: 32px;
      font-weight: 700;
      margin-bottom: 10px;
      letter-spacing: -1px;
    }
    
    .tagline {
      font-size: 16px;
      opacity: 0.9;
      font-weight: 300;
    }
    
    .content {
      padding: 50px 40px;
    }
    
    .greeting {
      font-size: 28px;
      font-weight: 600;
      color: #1a1a1a;
      margin-bottom: 20px;
      line-height: 1.3;
    }
    
    .message {
      font-size: 16px;
      color: #4a5568;
      margin-bottom: 30px;
      line-height: 1.8;
    }
    
    .highlight {
      background: linear-gradient(135deg, #667eea, #764ba2);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      font-weight: 600;
    }
    
    .button {
      display: inline-block;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      text-decoration: none;
      padding: 16px 32px;
      border-radius: 12px;
      font-weight: 600;
      font-size: 16px;
      margin: 20px 0;
      box-shadow: 0 8px 16px rgba(102, 126, 234, 0.3);
      transition: all 0.3s ease;
    }
    
    .button:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 24px rgba(102, 126, 234, 0.4);
    }
    
    .order-details {
      background: #f7fafc;
      border-radius: 16px;
      padding: 30px;
      margin: 30px 0;
      border-left: 4px solid #667eea;
    }
    
    .order-item {
      display: flex;
      align-items: center;
      margin-bottom: 20px;
      padding: 20px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    }
    
    .product-image {
      width: 80px;
      height: 80px;
      border-radius: 12px;
      object-fit: cover;
      margin-right: 20px;
    }
    
    .product-info h3 {
      font-size: 18px;
      font-weight: 600;
      color: #1a1a1a;
      margin-bottom: 5px;
    }
    
    .product-info p {
      color: #718096;
      font-size: 14px;
    }
    
    .price {
      font-size: 20px;
      font-weight: 700;
      color: #667eea;
      margin-left: auto;
    }
    
    .status-badge {
      display: inline-block;
      padding: 8px 16px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .status-pending {
      background: #fed7d7;
      color: #c53030;
    }
    
    .status-processing {
      background: #bee3f8;
      color: #2b6cb0;
    }
    
    .status-shipped {
      background: #d6f5d6;
      color: #22543d;
    }
    
    .status-delivered {
      background: #c6f6d5;
      color: #22543d;
    }
    
    .status-cancelled {
      background: #fed7d7;
      color: #c53030;
    }
    
    .tracking-info {
      background: #e6fffa;
      border: 2px solid #81e6d9;
      border-radius: 12px;
      padding: 20px;
      margin: 20px 0;
      text-align: center;
    }
    
    .tracking-number {
      font-family: 'Courier New', monospace;
      font-size: 18px;
      font-weight: 700;
      color: #234e52;
      background: white;
      padding: 10px 20px;
      border-radius: 8px;
      display: inline-block;
      margin-top: 10px;
    }
    
    .footer {
      background: #1a1a1a;
      color: #a0aec0;
      padding: 40px;
      text-align: center;
    }
    
    .footer h3 {
      color: white;
      margin-bottom: 20px;
      font-size: 20px;
    }
    
    .social-links {
      margin: 20px 0;
    }
    
    .social-links a {
      color: #667eea;
      text-decoration: none;
      margin: 0 15px;
      font-weight: 500;
    }
    
    .divider {
      height: 2px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      margin: 30px 0;
      border-radius: 2px;
    }
    
    .info-box {
      background: #f0f8ff;
      border: 1px solid #bee3f8;
      border-radius: 12px;
      padding: 20px;
      margin: 20px 0;
    }
    
    .success-icon {
      width: 60px;
      height: 60px;
      background: #48bb78;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 20px;
      font-size: 24px;
      color: white;
    }
    
    .warning-icon {
      width: 60px;
      height: 60px;
      background: #ed8936;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 20px;
      font-size: 24px;
      color: white;
    }
  </style>
`;

const emailHeader = `
  <div class="header">
    <div class="logo">🎯 StyleHub</div>
    <div class="tagline">Premium E-commerce Experience</div>
  </div>
`;

const emailFooter = `
  <div class="footer">
    <h3>Stay Connected</h3>
    <div class="social-links">
      <a href="#">Instagram</a>
      <a href="#">Twitter</a>
      <a href="#">Facebook</a>
    </div>
    <p>© 2024 StyleHub. All rights reserved.</p>
    <p style="margin-top: 10px; font-size: 14px;">
      You received this email because you are a valued member of StyleHub.
    </p>
  </div>
`;

export const emailTemplates = {
  // Welcome Email Template
  welcome: (userName: string) => `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Welcome to StyleHub! 🎉</title>
      ${baseStyles}
    </head>
    <body>
      <div class="email-container">
        ${emailHeader}
        
        <div class="content">
          <div class="success-icon">🎉</div>
          <div class="greeting">Welcome to StyleHub, ${userName}! 🌟</div>
          <div class="message">
            We're absolutely <span class="highlight">thrilled</span> to have you join our community of style enthusiasts! 
            Your account has been successfully created, and you're now part of an exclusive shopping experience.
          </div>
          
          <div class="info-box">
            <h3 style="color: #667eea; margin-bottom: 15px;">🎁 Welcome Benefits</h3>
            <ul style="color: #4a5568; padding-left: 20px;">
              <li>Free shipping on your first order</li>
              <li>Early access to sales and new arrivals</li>
              <li>Exclusive member-only discounts</li>
              <li>24/7 premium customer support</li>
            </ul>
          </div>
          
          <div style="text-align: center;">
            <a href="#" class="button">Start Shopping Now ����️</a>
          </div>
          
          <div class="divider"></div>
          
          <div class="message" style="text-align: center; margin-bottom: 0;">
            Questions? We're here to help! Reply to this email or contact our support team.
          </div>
        </div>
        
        ${emailFooter}
      </div>
    </body>
    </html>
  `,

  // Sign In Notification
  signIn: (userName: string, loginTime: string, device: string) => `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Sign In Notification 🔐</title>
      ${baseStyles}
    </head>
    <body>
      <div class="email-container">
        ${emailHeader}
        
        <div class="content">
          <div class="success-icon">🔐</div>
          <div class="greeting">Hello ${userName}! 👋</div>
          <div class="message">
            We noticed you just signed in to your StyleHub account. Here are the details:
          </div>
          
          <div class="order-details">
            <h3 style="color: #667eea; margin-bottom: 20px;">📱 Login Details</h3>
            <p><strong>Time:</strong> ${loginTime}</p>
            <p><strong>Device:</strong> ${device}</p>
            <p><strong>Status:</strong> <span class="status-badge" style="background: #c6f6d5; color: #22543d;">Successful</span></p>
          </div>
          
          <div class="info-box">
            <p style="margin-bottom: 0;">
              If this wasn't you, please secure your account immediately by changing your password or contact our support team.
            </p>
          </div>
          
          <div style="text-align: center;">
            <a href="#" class="button">View Account Security 🛡️</a>
          </div>
        </div>
        
        ${emailFooter}
      </div>
    </body>
    </html>
  `,

  // Order Confirmation
  orderConfirmation: (userName: string, orderId: string, orderDetails: any) => `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Order Confirmed! 🎉</title>
      ${baseStyles}
    </head>
    <body>
      <div class="email-container">
        ${emailHeader}
        
        <div class="content">
          <div class="success-icon">✅</div>
          <div class="greeting">Order Confirmed! 🎉</div>
          <div class="message">
            Hey <span class="highlight">${userName}</span>! Your order has been successfully placed and confirmed. 
            We're already preparing your items for shipment!
          </div>
          
          <div class="order-details">
            <h3 style="color: #667eea; margin-bottom: 20px;">📦 Order Details</h3>
            <p><strong>Order ID:</strong> <span style="font-family: monospace; color: #667eea;">#${orderId.toUpperCase()}</span></p>
            <p><strong>Status:</strong> <span class="status-badge status-processing">Processing</span></p>
            
            <div class="order-item">
              <img src="${orderDetails.productImage}" alt="${orderDetails.productName}" class="product-image">
              <div class="product-info">
                <h3>${orderDetails.productName}</h3>
                <p>Quantity: ${orderDetails.quantity}</p>
                <p>Price per item: $${orderDetails.price.toFixed(2)}</p>
              </div>
              <div class="price">$${orderDetails.total.toFixed(2)}</div>
            </div>
          </div>
          
          <div class="info-box">
            <h3 style="color: #667eea; margin-bottom: 15px;">📍 Shipping Address</h3>
            <p style="margin-bottom: 0;">
              ${orderDetails.shippingAddress.street}<br>
              ${orderDetails.shippingAddress.city}, ${orderDetails.shippingAddress.state} ${orderDetails.shippingAddress.zipCode}<br>
              ${orderDetails.shippingAddress.country}
            </p>
          </div>
          
          <div style="text-align: center;">
            <a href="#" class="button">Track Your Order 📱</a>
          </div>
          
          <div class="divider"></div>
          
          <div class="message" style="text-align: center; margin-bottom: 0;">
            Estimated delivery: <strong>3-5 business days</strong> 🚚
          </div>
        </div>
        
        ${emailFooter}
      </div>
    </body>
    </html>
  `,

  // Order Status Update
  orderStatusUpdate: (userName: string, orderId: string, status: string, trackingNumber?: string) => `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Order Update 📦</title>
      ${baseStyles}
    </head>
    <body>
      <div class="email-container">
        ${emailHeader}
        
        <div class="content">
          <div class="success-icon">${status === 'shipped' ? '🚚' : status === 'delivered' ? '📦' : '⏳'}</div>
          <div class="greeting">Order Update! 📦</div>
          <div class="message">
            Hi <span class="highlight">${userName}</span>! We have an exciting update about your order:
          </div>
          
          <div class="order-details">
            <h3 style="color: #667eea; margin-bottom: 20px;">📋 Status Update</h3>
            <p><strong>Order ID:</strong> <span style="font-family: monospace; color: #667eea;">#${orderId.toUpperCase()}</span></p>
            <p><strong>New Status:</strong> <span class="status-badge status-${status}">${status.charAt(0).toUpperCase() + status.slice(1)}</span></p>
          </div>
          
          ${trackingNumber ? `
            <div class="tracking-info">
              <h3 style="color: #234e52; margin-bottom: 10px;">🔍 Tracking Information</h3>
              <p>Your order is on its way! Track your package with:</p>
              <div class="tracking-number">${trackingNumber}</div>
            </div>
          ` : ''}
          
          <div class="info-box">
            <h3 style="color: #667eea; margin-bottom: 15px;">
              ${status === 'shipped' ? '🚚 What\'s Next?' : status === 'delivered' ? '🎉 Delivered!' : '⏳ Processing'}
            </h3>
            <p style="margin-bottom: 0;">
              ${status === 'shipped' ? 'Your order is now on its way to you! Keep an eye out for delivery updates.' :
                status === 'delivered' ? 'Your order has been delivered! We hope you love your new items.' :
                'Your order is being carefully prepared and will be shipped soon.'}
            </p>
          </div>
          
          <div style="text-align: center;">
            <a href="#" class="button">
              ${status === 'delivered' ? 'Write a Review ⭐' : 'Track Order 📱'}
            </a>
          </div>
        </div>
        
        ${emailFooter}
      </div>
    </body>
    </html>
  `,

  // Order Cancellation
  orderCancellation: (userName: string, orderId: string, reason: string, refundAmount: number) => `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Order Cancelled 😔</title>
      ${baseStyles}
    </head>
    <body>
      <div class="email-container">
        ${emailHeader}
        
        <div class="content">
          <div class="warning-icon">😔</div>
          <div class="greeting">Order Cancelled</div>
          <div class="message">
            Hi <span class="highlight">${userName}</span>, we're sorry to inform you that your order has been cancelled.
          </div>
          
          <div class="order-details">
            <h3 style="color: #ed8936; margin-bottom: 20px;">📋 Cancellation Details</h3>
            <p><strong>Order ID:</strong> <span style="font-family: monospace; color: #667eea;">#${orderId.toUpperCase()}</span></p>
            <p><strong>Status:</strong> <span class="status-badge status-cancelled">Cancelled</span></p>
            <p><strong>Reason:</strong> ${reason}</p>
            <p><strong>Refund Amount:</strong> <span style="color: #48bb78; font-weight: 600;">$${refundAmount.toFixed(2)}</span></p>
          </div>
          
          <div class="info-box">
            <h3 style="color: #667eea; margin-bottom: 15px;">💰 Refund Information</h3>
            <p style="margin-bottom: 0;">
              Your refund of <strong>$${refundAmount.toFixed(2)}</strong> will be processed within 3-5 business days 
              and credited back to your original payment method.
            </p>
          </div>
          
          <div style="text-align: center;">
            <a href="#" class="button">Continue Shopping 🛍️</a>
          </div>
          
          <div class="divider"></div>
          
          <div class="message" style="text-align: center; margin-bottom: 0;">
            We apologize for any inconvenience. Our team is here to help if you have any questions!
          </div>
        </div>
        
        ${emailFooter}
      </div>
    </body>
    </html>
  `,

  // Password Reset
  passwordReset: (userName: string, resetLink: string) => `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Reset Your Password 🔐</title>
      ${baseStyles}
    </head>
    <body>
      <div class="email-container">
        ${emailHeader}
        
        <div class="content">
          <div class="warning-icon">🔐</div>
          <div class="greeting">Password Reset Request</div>
          <div class="message">
            Hi <span class="highlight">${userName}</span>, we received a request to reset your password for your StyleHub account.
          </div>
          
          <div class="info-box">
            <h3 style="color: #ed8936; margin-bottom: 15px;">🔒 Security Notice</h3>
            <p style="margin-bottom: 0;">
              If you didn't request this password reset, please ignore this email. Your password will remain unchanged.
              This link will expire in 1 hour for security reasons.
            </p>
          </div>
          
          <div style="text-align: center;">
            <a href="${resetLink}" class="button">Reset Password 🔐</a>
          </div>
          
          <div class="divider"></div>
          
          <div class="message" style="text-align: center; margin-bottom: 0;">
            Need help? Contact our support team - we're here 24/7!
          </div>
        </div>
        
        ${emailFooter}
      </div>
    </body>
    </html>
  `
};
