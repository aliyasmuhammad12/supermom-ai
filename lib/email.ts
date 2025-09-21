// Email service placeholder
// In production, integrate with your preferred email service (SendGrid, AWS SES, etc.)

export async function sendPasswordResetEmail(userEmail: string, resetToken: string): Promise<boolean> {
  try {
    // Create reset URL
    const resetUrl = `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/account-recovery?token=${resetToken}`;
    
    // Email content
    const emailContent = {
      to: userEmail,
      subject: 'SuperMomAI - Password Reset Request',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background-color: #f8f9fa; padding: 20px; text-align: center;">
            <h1 style="color: #8B5CF6; margin: 0;">SuperMomAI</h1>
          </div>
          
          <div style="padding: 30px 20px;">
            <h2 style="color: #333; margin-bottom: 20px;">Password Reset Request</h2>
            
            <p style="color: #666; line-height: 1.6; margin-bottom: 20px;">
              We received a request to reset your password for your SuperMomAI account. 
              If you made this request, click the button below to reset your password.
            </p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" 
                 style="background-color: #8B5CF6; color: white; padding: 12px 30px; 
                        text-decoration: none; border-radius: 6px; display: inline-block; 
                        font-weight: bold;">
                Reset Password
              </a>
            </div>
            
            <p style="color: #666; line-height: 1.6; margin-bottom: 20px;">
              This link will expire in 15 minutes for security reasons.
            </p>
            
            <p style="color: #666; line-height: 1.6; margin-bottom: 20px;">
              If you didn't request a password reset, you can safely ignore this email. 
              Your password will not be changed.
            </p>
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
            
            <p style="color: #999; font-size: 12px; line-height: 1.4;">
              If the button doesn't work, copy and paste this link into your browser:<br>
              <a href="${resetUrl}" style="color: #8B5CF6;">${resetUrl}</a>
            </p>
          </div>
          
          <div style="background-color: #f8f9fa; padding: 20px; text-align: center;">
            <p style="color: #999; font-size: 12px; margin: 0;">
              © 2024 SuperMomAI. All rights reserved.
            </p>
          </div>
        </div>
      `,
      text: `
        SuperMomAI - Password Reset Request
        
        We received a request to reset your password for your SuperMomAI account.
        
        To reset your password, visit: ${resetUrl}
        
        This link will expire in 15 minutes for security reasons.
        
        If you didn't request a password reset, you can safely ignore this email.
        
        © 2024 SuperMomAI. All rights reserved.
      `
    };

    // In production, replace this with actual email service call
    console.log('📧 Password Reset Email:', {
      to: userEmail,
      subject: emailContent.subject,
      resetUrl
    });

    // Simulate email sending delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    return true;
  } catch (error) {
    console.error('Failed to send password reset email:', error);
    return false;
  }
}
