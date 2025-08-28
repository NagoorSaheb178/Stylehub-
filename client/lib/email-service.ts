// Email service for sending notifications from the frontend

interface EmailData {
  name?: string;
  email?: string;
  [key: string]: any;
}

class EmailService {
  private baseUrl = '/api/email';

  // Send welcome email for new users
  async sendWelcomeEmail(userData: { name: string; email: string }) {
    try {
      const response = await fetch(`${this.baseUrl}/welcome`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to send welcome email');
      }

      return result;
    } catch (error) {
      console.error('Error sending welcome email:', error);
      throw error;
    }
  }

  // Send sign-in notification
  async sendSignInNotification(userData: { 
    name: string; 
    email: string; 
    loginTime?: string; 
    device?: string;
  }) {
    try {
      const loginTime = userData.loginTime || new Date().toLocaleString();
      const device = userData.device || this.getDeviceInfo();

      const response = await fetch(`${this.baseUrl}/signin-notification`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...userData,
          loginTime,
          device,
        }),
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to send sign-in notification');
      }

      return result;
    } catch (error) {
      console.error('Error sending sign-in notification:', error);
      throw error;
    }
  }

  // Send order confirmation email
  async sendOrderConfirmation(orderData: {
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
  }) {
    try {
      const response = await fetch(`${this.baseUrl}/order-confirmation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to send order confirmation');
      }

      return result;
    } catch (error) {
      console.error('Error sending order confirmation:', error);
      throw error;
    }
  }

  // Send order status update
  async sendOrderStatusUpdate(updateData: {
    orderId: string;
    customerName: string;
    customerEmail: string;
    status: string;
    trackingNumber?: string;
  }) {
    try {
      const response = await fetch(`${this.baseUrl}/order-status-update`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to send order status update');
      }

      return result;
    } catch (error) {
      console.error('Error sending order status update:', error);
      throw error;
    }
  }

  // Send order cancellation email
  async sendOrderCancellation(cancellationData: {
    orderId: string;
    customerName: string;
    customerEmail: string;
    reason: string;
    refundAmount: number;
  }) {
    try {
      const response = await fetch(`${this.baseUrl}/order-cancellation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(cancellationData),
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to send order cancellation');
      }

      return result;
    } catch (error) {
      console.error('Error sending order cancellation:', error);
      throw error;
    }
  }

  // Send password reset email
  async sendPasswordReset(resetData: {
    name: string;
    email: string;
    resetLink: string;
  }) {
    try {
      const response = await fetch(`${this.baseUrl}/password-reset`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(resetData),
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to send password reset email');
      }

      return result;
    } catch (error) {
      console.error('Error sending password reset email:', error);
      throw error;
    }
  }

  // Test email system
  async testEmailSystem() {
    try {
      const response = await fetch(`${this.baseUrl}/test`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to test email system');
      }

      return result;
    } catch (error) {
      console.error('Error testing email system:', error);
      throw error;
    }
  }

  // Get device information for login notifications
  private getDeviceInfo(): string {
    const userAgent = navigator.userAgent;
    
    // Browser detection
    let browser = 'Unknown Browser';
    if (userAgent.includes('Chrome')) browser = 'Chrome';
    else if (userAgent.includes('Firefox')) browser = 'Firefox';
    else if (userAgent.includes('Safari')) browser = 'Safari';
    else if (userAgent.includes('Edge')) browser = 'Edge';
    
    // OS detection
    let os = 'Unknown OS';
    if (userAgent.includes('Windows')) os = 'Windows';
    else if (userAgent.includes('Mac')) os = 'macOS';
    else if (userAgent.includes('Linux')) os = 'Linux';
    else if (userAgent.includes('Android')) os = 'Android';
    else if (userAgent.includes('iOS')) os = 'iOS';
    
    // Device type
    let device = 'Desktop';
    if (/Mobi|Android/i.test(userAgent)) device = 'Mobile';
    else if (/Tablet|iPad/i.test(userAgent)) device = 'Tablet';
    
    return `${browser} on ${os} (${device})`;
  }
}

// Create singleton instance
export const emailService = new EmailService();

// Export types for use in components
export type { EmailData };
