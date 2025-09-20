// Bangladesh Localization for PharmaFlow CRM
export const BANGLADESH_LOCALIZATION = {
  // Language and Regional Settings
  locale: 'bn-BD',
  timezone: 'Asia/Dhaka',
  currency: {
    code: 'BDT',
    symbol: '৳',
    name: 'Bangladeshi Taka',
    format: '৳#,##0.00'
  },

  // Date and Time Formats
  dateFormats: {
    short: 'DD/MM/YYYY',
    long: 'dddd, DD MMMM YYYY',
    time: 'hh:mm A',
    datetime: 'DD/MM/YYYY hh:mm A'
  },

  // Number Formatting
  numberFormats: {
    decimalSeparator: '.',
    thousandSeparator: ',',
    currencyPosition: 'before' // ৳100 vs 100৳
  },

  // Pharmaceutical Industry Terms
  pharmaceutical: {
    drug: 'ঔষধ',
    medicine: 'ওষুধ',
    prescription: 'প্রেসক্রিপশন',
    dosage: 'ডোজ',
    manufacturer: 'উৎপাদক',
    distributor: 'বিতরণকারী',
    pharmacy: 'ফার্মেসি',
    patient: 'রোগী',
    doctor: 'ডাক্তার',
    batch: 'ব্যাচ',
    expiry: 'মেয়াদ উত্তীর্ণ',
    registration: 'নিবন্ধন'
  },

  // DGDA Specific Terms
  dgda: {
    directorate: 'ডিরেক্টরেট জেনারেল অফ ড্রাগ অ্যাডমিনিস্ট্রেশন',
    license: 'লাইসেন্স',
    approval: 'অনুমোদন',
    compliance: 'সম্মতি',
    audit: 'অডিট',
    inspection: 'পরিদর্শন',
    regulation: 'নিয়মন',
    standard: 'মান'
  },

  // Business Terms
  business: {
    invoice: 'চালান',
    receipt: 'রসিদ',
    payment: 'পেমেন্ট',
    order: 'অর্ডার',
    delivery: 'ডেলিভারি',
    stock: 'স্টক',
    inventory: 'ইনভেন্টরি',
    supplier: 'সাপ্লায়ার',
    customer: 'কাস্টমার'
  },

  // Error Messages
  errors: {
    invalidDrugCode: 'অবৈধ ঔষধ কোড',
    expiredLicense: 'মেয়াদ উত্তীর্ণ লাইসেন্স',
    paymentFailed: 'পেমেন্ট ব্যর্থ হয়েছে',
    networkError: 'নেটওয়ার্ক ত্রুটি',
    validationError: 'যাচাইকরণ ত্রুটি'
  },

  // Success Messages
  success: {
    paymentSuccessful: 'পেমেন্ট সফল হয়েছে',
    orderPlaced: 'অর্ডার সফলভাবে গৃহীত হয়েছে',
    registrationComplete: 'নিবন্ধন সম্পন্ন হয়েছে'
  },

  // Bangladesh Divisions and Districts
  geography: {
    divisions: [
      'ঢাকা',
      'চট্টগ্রাম',
      'খুলনা',
      'রাজশাহী',
      'বরিশাল',
      'সিলেট',
      'রংপুর',
      'ময়মনসিংহ'
    ],
    majorCities: [
      'ঢাকা',
      'চট্টগ্রাম',
      'খুলনা',
      'রাজশাহী',
      'বরিশাল',
      'সিলেট',
      'কুমিল্লা',
      'নারায়ণগঞ্জ'
    ]
  },

  // Payment Methods (Bangladesh specific)
  paymentMethods: {
    cash: 'নগদ',
    card: 'কার্ড',
    mobileBanking: 'মোবাইল ব্যাংকিং',
    bankTransfer: 'ব্যাংক ট্রান্সফার',
    sslcommerz: 'SSLCommerz',
    bkash: 'বিকাশ',
    nagad: 'নগদ',
    rocket: 'রকেট'
  },

  // SMS Templates
  smsTemplates: {
    orderConfirmation: 'আপনার অর্ডার #{orderId} নিশ্চিত করা হয়েছে। মোট: ৳{amount}',
    paymentReminder: 'পেমেন্ট মনে রাখবেন: ৳{amount} বাকি আছে',
    deliveryUpdate: 'আপনার অর্ডার ডেলিভারি হচ্ছে',
    expiryAlert: 'ঔষধের মেয়াদ শেষ হতে চলেছে: {drugName}'
  },

  // Regulatory Compliance Messages
  compliance: {
    auditRequired: 'অডিট প্রয়োজন',
    licenseRenewal: 'লাইসেন্স নবায়ন প্রয়োজন',
    inspectionDue: 'পরিদর্শন নির্ধারিত',
    complianceCheck: 'সম্মতি পরীক্ষা'
  }
};

// Helper functions for localization
export class BangladeshLocalization {
  static formatCurrency(amount: number): string {
    return BANGLADESH_LOCALIZATION.currency.format.replace('#,##0.00', amount.toLocaleString('bn-BD'));
  }

  static formatDate(date: Date): string {
    // Using a simple format for now - in production, use a proper date library
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  static getPharmaceuticalTerm(english: string): string {
    return (BANGLADESH_LOCALIZATION.pharmaceutical as any)[english] || english;
  }

  static getErrorMessage(errorKey: string): string {
    return (BANGLADESH_LOCALIZATION.errors as any)[errorKey] || errorKey;
  }

  static getSuccessMessage(successKey: string): string {
    return (BANGLADESH_LOCALIZATION.success as any)[successKey] || successKey;
  }
}

export default BANGLADESH_LOCALIZATION;