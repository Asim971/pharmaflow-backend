import * as crypto from 'crypto';
import * as CryptoJS from 'crypto-js';

export interface EncryptionConfig {
  algorithm: string;
  keyLength: number;
}

export class EncryptionService {
  private config: EncryptionConfig;
  private encryptionKey: string;
  private auditKey: string;

  constructor(encryptionKey: string, auditKey: string) {
    this.encryptionKey = encryptionKey;
    this.auditKey = auditKey;
    this.config = {
      algorithm: 'aes-256-cbc',
      keyLength: 32
    };
  }

  // AES-256-CBC encryption for sensitive data
  encryptData(data: string): { encryptedData: string; iv: string } {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(this.config.algorithm, Buffer.from(this.encryptionKey, 'hex'), iv);

    let encrypted = cipher.update(data, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    return {
      encryptedData: encrypted,
      iv: iv.toString('hex')
    };
  }

  // AES-256-CBC decryption
  decryptData(encryptedData: string, iv: string): string {
    const decipher = crypto.createDecipheriv(this.config.algorithm, Buffer.from(this.encryptionKey, 'hex'), Buffer.from(iv, 'hex'));

    let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  }

  // Hash sensitive data (one-way encryption)
  hashData(data: string): string {
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  // Generate secure random tokens
  generateSecureToken(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex');
  }

  // Encrypt audit data with separate key
  encryptAuditData(data: any): string {
    return CryptoJS.AES.encrypt(JSON.stringify(data), this.auditKey).toString();
  }

  // Decrypt audit data
  decryptAuditData(encryptedData: string): any {
    const bytes = CryptoJS.AES.decrypt(encryptedData, this.auditKey);
    return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
  }

  // Field-level encryption for database columns
  encryptField(value: any): { encrypted: string; iv: string } {
    const data = JSON.stringify(value);
    const result = this.encryptData(data);
    return {
      encrypted: result.encryptedData,
      iv: result.iv
    };
  }

  // Field-level decryption
  decryptField(encrypted: string, iv: string): any {
    const decrypted = this.decryptData(encrypted, iv);
    return JSON.parse(decrypted);
  }

  // Generate encryption keys
  static generateEncryptionKey(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  // Validate encryption key format
  static validateEncryptionKey(key: string): boolean {
    return /^[a-f0-9]{64}$/.test(key); // 32 bytes = 64 hex characters
  }

  // Healthcare data masking
  maskHealthcareData(data: any): any {
    const masked = { ...data };

    const sensitiveFields = [
      'patientName', 'patientId', 'contactNumber', 'email',
      'address', 'dateOfBirth', 'medicalRecordNumber'
    ];

    sensitiveFields.forEach(field => {
      if (masked[field]) {
        if (typeof masked[field] === 'string') {
          masked[field] = this.maskString(masked[field]);
        }
      }
    });

    return masked;
  }

  private maskString(value: string): string {
    if (value.length <= 4) return '*'.repeat(value.length);
    return value.substring(0, 2) + '*'.repeat(value.length - 4) + value.substring(value.length - 2);
  }
}

export default EncryptionService;