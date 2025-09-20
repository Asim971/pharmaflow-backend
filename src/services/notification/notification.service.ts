import { BangladeshSMSService } from '../sms/bangladesh-sms.service';
import { PharmaceuticalUser } from '../../models/user';

export interface NotificationTemplate {
  templateId: string;
  templateName: string;
  subject?: string;
  smsTemplate: string;
  emailTemplate?: string;
}

export interface WelcomeNotificationData {
  businessName?: string;
  userType: string;
}

export interface KYCNotificationData {
  status: 'pending' | 'verified' | 'rejected';
  documentType?: string;
  rejectionReason?: string;
}

export interface VerificationNotificationData {
  verificationType: 'email' | 'phone' | 'dgda';
  verificationCode?: string;
}

export class NotificationService {
  private smsService: BangladeshSMSService;

  constructor(smsService: BangladeshSMSService) {
    this.smsService = smsService;
  }

  async sendWelcomeNotification(user: PharmaceuticalUser, notificationData: WelcomeNotificationData): Promise<void> {
    const smsTemplate = this.getWelcomeSMSTemplate(user.primaryRole || 'default');
    const message = this.formatSMSTemplate(smsTemplate, notificationData);

    await this.smsService.sendSMS({
      to: user.phone,
      message,
      senderId: 'PharmaFlow'
    });
  }

  async sendKYCStatusNotification(user: PharmaceuticalUser, kycData: KYCNotificationData): Promise<void> {
    const smsTemplate = this.getKYCSMSTemplate(kycData.status);
    const message = this.formatSMSTemplate(smsTemplate, kycData);

    await this.smsService.sendSMS({
      to: user.phone,
      message,
      senderId: 'PharmaFlow'
    });
  }

  async sendAccountVerificationNotification(user: PharmaceuticalUser, verificationData: VerificationNotificationData): Promise<void> {
    const smsTemplate = this.getVerificationSMSTemplate(verificationData.verificationType);
    const message = this.formatSMSTemplate(smsTemplate, verificationData);

    await this.smsService.sendSMS({
      to: user.phone,
      message,
      senderId: 'PharmaFlow'
    });
  }

  private getWelcomeSMSTemplate(userRole: string): string {
    const templates: Record<string, string> = {
      'pharmaceutical_company': 'Welcome {businessName}! Your pharmaceutical company account has been created. Please complete KYC verification.',
      'distributor': 'Welcome {businessName}! Your distributor account has been created. Access our pharmaceutical distribution network.',
      'retailer': 'Welcome {businessName}! Your retail pharmacy account has been created. Start managing your inventory.',
      'healthcare_professional': 'Welcome! Your healthcare professional account has been created. Access pharmaceutical resources.',
      'regulatory_officer': 'Welcome! Your regulatory officer account has been created. Access DGDA compliance tools.',
      'default': 'Welcome to PharmaFlow! Your {userType} account has been created successfully.'
    };

    return (templates[userRole] || templates['default']) as string;
  }

  private getKYCSMSTemplate(status: string): string {
    const templates: Record<string, string> = {
      'pending': 'Your KYC verification is pending. We will notify you once reviewed.',
      'verified': 'Congratulations! Your KYC verification has been approved. You can now access all features.',
      'rejected': 'Your KYC verification was rejected. Reason: {rejectionReason}. Please resubmit with correct documents.'
    };

    return templates[status] || 'Your KYC status has been updated.';
  }

  private getVerificationSMSTemplate(verificationType: string): string {
    const templates: Record<string, string> = {
      'email': 'Please verify your email address. Use code: {verificationCode}',
      'phone': 'Please verify your phone number. Use code: {verificationCode}',
      'dgda': 'Your DGDA certification verification code: {verificationCode}'
    };

    return templates[verificationType] || 'Your verification code: {verificationCode}';
  }

  private formatSMSTemplate(template: string, data: any): string {
    let message = template;

    // Replace placeholders with actual data
    Object.keys(data).forEach(key => {
      const placeholder = `{${key}}`;
      const value = data[key] || '';
      message = message.replace(new RegExp(placeholder, 'g'), value);
    });

    return message;
  }
}
