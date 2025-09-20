import i18next from 'i18next';
import Backend from 'i18next-fs-backend';

// Initialize internationalization for Bangladesh pharmaceutical market
export const initializeBangladeshI18n = () => {
  i18next
    .use(Backend)
    .init({
      lng: 'bn-BD', // Bengali Bangladesh
      fallbackLng: 'en',
      debug: process.env.NODE_ENV === 'development',
      
      backend: {
        loadPath: './src/localization/translations/{{lng}}/{{ns}}.json',
      },
      
      interpolation: {
        escapeValue: false, // not needed for server-side
      },
      
      ns: [
        'pharmaceutical',
        'dgda',
        'payment',
        'sms',
        'notifications',
        'forms',
        'errors'
      ],
      
      defaultNS: 'pharmaceutical'
    } as any);
};

// Bengali pharmaceutical translations
export const BENGALI_PHARMACEUTICAL_TRANSLATIONS = {
  pharmaceutical: {
    // Core pharmaceutical terms
    drug: 'ঔষধ',
    medicine: 'ওষুধ',
    prescription: 'প্রেসক্রিপশন',
    dosage: 'ডোজ',
    manufacturer: 'উৎপাদনকারী',
    distributor: 'বিতরণকারী',
    pharmacy: 'ফার্মেসি',
    patient: 'রোগী',
    doctor: 'ডাক্তার',
    batch: 'ব্যাচ',
    expiry: 'মেয়াদ উত্তীর্ণ',
    registration: 'নিবন্ধন',
    
    // Pharmaceutical operations
    manufacturing: 'উৎপাদন',
    distribution: 'বিতরণ',
    sales: 'বিক্রয়',
    inventory: 'মজুদ',
    quality_control: 'মান নিয়ন্ত্রণ',
    storage: 'সংরক্ষণ',
    transportation: 'পরিবহন',
    
    // Drug categories
    generic: 'জেনেরিক',
    branded: 'ব্র্যান্ডেড',
    tablet: 'ট্যাবলেট',
    capsule: 'ক্যাপসুল',
    syrup: 'সিরাপ',
    injection: 'ইনজেকশন',
    ointment: 'মলম',
    
    // Business terms
    order: 'অর্ডার',
    invoice: 'চালান',
    payment: 'পেমেন্ট',
    delivery: 'ডেলিভারি',
    customer: 'গ্রাহক',
    supplier: 'সরবরাহকারী',
    
    // Status terms
    active: 'সক্রিয়',
    inactive: 'নিষ্ক্রিয়',
    pending: 'অপেক্ষমান',
    approved: 'অনুমোদিত',
    rejected: 'প্রত্যাখ্যাত',
    completed: 'সম্পূর্ণ',
    cancelled: 'বাতিল'
  },
  
  dgda: {
    // DGDA specific terms
    directorate: 'ড্রাগ অ্যাডমিনিস্ট্রেশন অধিদপ্তর',
    license: 'লাইসেন্স',
    approval: 'অনুমোদন',
    compliance: 'সম্মতি',
    audit: 'অডিট',
    inspection: 'পরিদর্শন',
    violation: 'লঙ্ঘন',
    penalty: 'জরিমানা',
    suspension: 'স্থগিতাদেশ',
    revocation: 'বাতিলকরণ',
    
    // Regulatory processes
    drug_registration: 'ঔষধ নিবন্ধন',
    license_application: 'লাইসেন্স আবেদন',
    renewal: 'নবায়ন',
    modification: 'পরিবর্তন',
    import_permit: 'আমদানি অনুমতি',
    export_permit: 'রপ্তানি অনুমতি',
    
    // Compliance status
    compliant: 'সম্মতিপূর্ণ',
    non_compliant: 'অসম্মতিপূর্ণ',
    under_review: 'পর্যালোচনাধীন',
    requires_action: 'ব্যবস্থা প্রয়োজন'
  },
  
  payment: {
    // Payment terms
    amount: 'পরিমাণ',
    currency: 'মুদ্রা',
    taka: 'টাকা',
    payment_method: 'পেমেন্ট পদ্ধতি',
    credit_card: 'ক্রেডিট কার্ড',
    debit_card: 'ডেবিট কার্ড',
    bank_transfer: 'ব্যাংক ট্রান্সফার',
    mobile_banking: 'মোবাইল ব্যাংকিং',
    
    // Bangladesh payment gateways
    bkash: 'বিকাশ',
    nagad: 'নগদ',
    rocket: 'রকেট',
    upay: 'উপায়',
    sslcommerz: 'এসএসএল কমার্স',
    
    // Payment status
    paid: 'পরিশোধিত',
    unpaid: 'অপরিশোধিত',
    partial: 'আংশিক',
    refunded: 'ফেরত',
    failed: 'ব্যর্থ'
  },
  
  sms: {
    // SMS service terms
    message: 'বার্তা',
    sender: 'প্রেরক',
    recipient: 'প্রাপক',
    delivery_status: 'ডেলিভারি স্ট্যাটাস',
    sent: 'প্রেরিত',
    delivered: 'বিতরণ',
    failed: 'ব্যর্থ',
    
    // Mobile operators
    grameenphone: 'গ্রামীণফোন',
    banglalink: 'বাংলালিংক',
    robi: 'রবি',
    airtel: 'এয়ারটেল',
    teletalk: 'টেলিটক'
  },
  
  notifications: {
    // Notification types
    info: 'তথ্য',
    warning: 'সতর্কতা',
    error: 'ত্রুটি',
    success: 'সফল',
    
    // Common messages
    order_confirmed: 'অর্ডার নিশ্চিত করা হয়েছে',
    payment_received: 'পেমেন্ট গৃহীত হয়েছে',
    delivery_scheduled: 'ডেলিভারি নির্ধারিত',
    license_expiring: 'লাইসেন্সের মেয়াদ শেষ হচ্ছে',
    compliance_alert: 'সম্মতি সতর্কতা',
    system_maintenance: 'সিস্টেম রক্ষণাবেক্ষণ'
  },
  
  forms: {
    // Form labels
    name: 'নাম',
    email: 'ইমেইল',
    phone: 'ফোন',
    address: 'ঠিকানা',
    city: 'শহর',
    postal_code: 'পোস্টাল কোড',
    country: 'দেশ',
    company: 'কোম্পানি',
    
    // Form actions
    submit: 'জমা দিন',
    cancel: 'বাতিল',
    save: 'সংরক্ষণ',
    edit: 'সম্পাদনা',
    delete: 'মুছে ফেলুন',
    search: 'খুঁজুন',
    filter: 'ফিল্টার',
    sort: 'সাজান',
    
    // Validation messages
    required: 'এই ক্ষেত্রটি আবশ্যক',
    invalid_email: 'অবৈধ ইমেইল ঠিকানা',
    invalid_phone: 'অবৈধ ফোন নম্বর',
    password_weak: 'পাসওয়ার্ড দুর্বল',
    passwords_dont_match: 'পাসওয়ার্ড মিলছে না'
  },
  
  errors: {
    // System errors
    system_error: 'সিস্টেম ত্রুটি',
    network_error: 'নেটওয়ার্ক ত্রুটি',
    timeout: 'সময় শেষ',
    unauthorized: 'অননুমোদিত',
    forbidden: 'নিষিদ্ধ',
    not_found: 'পাওয়া যায়নি',
    server_error: 'সার্ভার ত্রুটি',
    
    // Business errors
    insufficient_stock: 'অপর্যাপ্ত স্টক',
    invalid_license: 'অবৈধ লাইসেন্স',
    expired_product: 'মেয়াদোত্তীর্ণ পণ্য',
    payment_failed: 'পেমেন্ট ব্যর্থ',
    delivery_failed: 'ডেলিভারি ব্যর্থ'
  }
};

// Number formatting for Bangladesh
export const formatBangladeshNumber = (number: number): string => {
  return new Intl.NumberFormat('bn-BD', {
    style: 'decimal',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(number);
};

// Currency formatting for Bangladesh Taka
export const formatBangladeshCurrency = (amount: number): string => {
  return new Intl.NumberFormat('bn-BD', {
    style: 'currency',
    currency: 'BDT',
    currencyDisplay: 'symbol'
  }).format(amount);
};

// Date formatting for Bangladesh
export const formatBangladeshDate = (date: Date): string => {
  return new Intl.DateTimeFormat('bn-BD', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Dhaka'
  }).format(date);
};

// Phone number formatting for Bangladesh
export const formatBangladeshPhone = (phone: string): string => {
  // Remove all non-digits
  const cleaned = phone.replace(/\D/g, '');
  
  // Bangladesh mobile numbers start with 01 and have 11 digits
  if (cleaned.length === 11 && cleaned.startsWith('01')) {
    return `+880${cleaned.substring(1)}`;
  }
  
  // If already has country code
  if (cleaned.length === 13 && cleaned.startsWith('880')) {
    return `+${cleaned}`;
  }
  
  return phone; // Return original if can't format
};

// Address formatting for Bangladesh
export const formatBangladeshAddress = (address: {
  street?: string;
  area?: string;
  city?: string;
  district?: string;
  division?: string;
  postalCode?: string;
}): string => {
  const parts = [
    address.street,
    address.area,
    address.city,
    address.district,
    address.division,
    address.postalCode
  ].filter(Boolean);
  
  return parts.join(', ');
};

// Translation helper function
export const translate = (key: string, options?: any): string => {
  const result = i18next.t(key, options);
  return typeof result === 'string' ? result : key;
};

// Get current locale
export const getCurrentLocale = (): string => {
  return i18next.language || 'bn-BD';
};

// Switch language
export const switchLanguage = (lng: string): Promise<any> => {
  return i18next.changeLanguage(lng);
};