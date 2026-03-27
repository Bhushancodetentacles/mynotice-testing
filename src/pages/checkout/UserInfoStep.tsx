import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Phone, Mail, ArrowRight, CheckCircle2, Shield, Lock, Sparkles, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import type { UserData } from './Checkout';
import OtpModal from '../../components/OtpModal';
import { sendOtp as sendOtpService, verifyOtp as verifyOtpService, resendOtp as resendOtpService, getLastOtp } from '../../services/otp.service';

interface UserInfoStepProps {
  initialData: UserData;
  onSubmit: (data: UserData) => void;
  isAuthenticated?: boolean;
}

interface FormErrors {
  fullName?: string;
  mobile?: string;
  pan?: string;
  gstin?: string;
  email?: string;
  otp?: string;
}

const benefits = [
  { icon: Shield, title: '365 Days Protection', desc: 'Full year of monitoring' },
  { icon: Phone, title: 'Instant Alerts', desc: 'WhatsApp & Email notifications' },
  { icon: Lock, title: 'Start-to-End Notice Support', desc: 'Tax notice consultation, drafting and reply.' },
];

const testimonials = [
  {
    name: 'Aashvi M',
    role: 'Business Owner',
    location: 'Mumbai',
    initials: 'AM',
    text: 'I am women entrepreneur. Earlier I used to assume my CA will inform me if anything comes. But practically, things do get missed. Now I get alerts directly, so I stay informed. It feels more in control',
    rating: 5,
    color: 'bg-blue-500'
  },
  {
    name: 'Pooja S',
    role: 'Chartered Accountant',
    location: 'Delhi',
    initials: 'PS',
    text: 'The GST demand raised was substantial and created pressure for us. The appeal and supporting submissions were prepared after detailed review of facts and documents. The representation and professional handling made a significant reduction in demand and saved our cash flow.',
    rating: 5,
    color: 'bg-purple-500'
  },
  {
    name: 'Mayur C',
    role: 'Startup Founder',
    location: 'Bangalore',
    initials: 'MC',
    text: 'What we appreciated most was the regular updates. We were informed at every stage. From filing submissions to attending hearings and final closure. The transparency made the entire process much more manageable for us.',
    rating: 5,
    color: 'bg-orange-500'
  },
  {
    name: 'Jatin S',
    role: 'Tax Consultant',
    location: 'Pune',
    initials: 'JS',
    text: 'We almost faced a ₹2 lakh penalty because we missed a GST notice. That\'s when we found MyNotice Alert. The investment is minimal compared to the peace of mind and penalty savings. Highly recommended for any business!',
    rating: 5,
    color: 'bg-pink-500'
  },

];

export default function UserInfoStep({ initialData, onSubmit, isAuthenticated }: UserInfoStepProps) {
  const [formData, setFormData] = useState<UserData>(initialData);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  // OTP State
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isVerified, setIsVerified] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [otpTimer, setOtpTimer] = useState(0);
  const [requestId, setRequestId] = useState<string | undefined>(undefined);

  // Development mode OTP display
  const [currentOtp, setCurrentOtp] = useState<string>('');

  // Use ref for verified status to avoid closure issues
  const isVerifiedRef = useRef(false);

  // Auto-slide testimonials
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Timer Effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpTimer]);

  // Send OTP Handler
  const handleSendOtp = async () => {
    const formatError = validateField('mobile', formData.mobile);
    if (!formData.mobile || formatError) {
      setTouched(prev => ({ ...prev, mobile: true }));
      setErrors(prev => ({ ...prev, mobile: formatError }));
      return;
    }

    setIsVerifying(true);
    setErrors(prev => ({ ...prev, mobile: undefined, otp: undefined }));

    try {
      const response = await sendOtpService(formData.mobile);

      setRequestId(response.requestId);
      setShowOtpInput(true);
      setOtpTimer(60); // 60 seconds timer for resend

      // Store OTP for development mode display in modal
      if (import.meta.env.MODE === 'development') {
        const otpFromResponse = response.otp || '';
        setCurrentOtp(otpFromResponse);
      }

    } catch (error: any) {
      setErrors(prev => ({ ...prev, mobile: error.message || 'Failed to send OTP' }));
    } finally {
      setIsVerifying(false);
    }
  };

  // Verify OTP Handler
  const handleVerifyOtp = async () => {
    const otpString = otp.join('');

    if (otpString.length !== 6) {
      setErrors(prev => ({ ...prev, otp: 'Please enter complete 6-digit OTP' }));
      return;
    }

    setIsVerifying(true);
    setErrors(prev => ({ ...prev, otp: undefined }));

    try {
      const response = await verifyOtpService(formData.mobile, otpString, requestId);

      if (response.verified) {
        setIsVerified(true);
        isVerifiedRef.current = true;
        setShowOtpInput(false);
        setErrors(prev => ({ ...prev, otp: undefined, mobile: undefined }));
        setTouched(prev => ({ ...prev, mobile: true }));

        // Auto-submit after successful verification
        setTimeout(() => {
          const fakeEvent = { preventDefault: () => { } } as React.FormEvent;
          handleSubmitVerified(fakeEvent);
        }, 300);
      } else {
        setErrors(prev => ({ ...prev, otp: response.message || 'Invalid OTP' }));
      }
    } catch (error: any) {
      setErrors(prev => ({ ...prev, otp: error.message || 'Failed to verify OTP' }));
    } finally {
      setIsVerifying(false);
    }
  };

  // Resend OTP Handler
  const handleResendOtp = async () => {
    setOtp(['', '', '', '', '', '']);
    setErrors(prev => ({ ...prev, otp: undefined }));

    try {
      setIsVerifying(true);
      const response = await resendOtpService(formData.mobile);

      setRequestId(response.requestId);
      setOtpTimer(60);

      // Update OTP for development mode display
      if (import.meta.env.MODE === 'development') {
        const otpFromResponse = response.otp || '';
        setCurrentOtp(otpFromResponse);
      }

    } catch (error: any) {
      setErrors(prev => ({ ...prev, otp: error.message || 'Failed to resend OTP' }));
    } finally {
      setIsVerifying(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
  };

  const validateField = (name: keyof UserData, value: string): string | undefined => {
    switch (name) {
      case 'fullName':
        if (!value.trim()) return 'Full name is required';
        if (value.trim().length < 3) return 'Name must be at least 3 characters';
        break;
      case 'mobile':
        if (!value.trim()) return 'Mobile number is required';
        if (!/^[6-9]\d{9}$/.test(value)) return 'Enter a valid 10-digit mobile number';
        break;
      case 'pan':
        if (!value.trim()) return 'PAN number is required';
        if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(value.toUpperCase())) return 'Invalid PAN format';
        break;
      case 'gstin':
        if (value.trim() && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(value.toUpperCase())) {
          return 'Invalid GSTIN format';
        }
        break;
      case 'email':
        if (!value.trim()) return 'Email address is required';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address';
        break;
    }
    return undefined;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    let processedValue = value;

    if (name === 'pan' || name === 'gstin') {
      processedValue = value.toUpperCase();
    }

    if (name === 'mobile') {
      processedValue = value.replace(/\D/g, '').slice(0, 10);
      // Reset verification if mobile number changes
      if (isVerified) {
        setIsVerified(false);
        isVerifiedRef.current = false;
      }
      if (showOtpInput) setShowOtpInput(false);
      // Clear OTP state
      setOtp(['', '', '', '', '', '']);
      setRequestId(undefined);
      // Clear mobile errors when typing
      if (errors.mobile) {
        setErrors(prev => ({ ...prev, mobile: undefined }));
      }
    }

    setFormData(prev => ({ ...prev, [name]: processedValue }));

    if (touched[name]) {
      const error = validateField(name as keyof UserData, processedValue);
      setErrors(prev => ({ ...prev, [name]: error }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    setFocusedField(null);
    const error = validateField(name as keyof UserData, value);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleFocus = (fieldName: string) => {
    setFocusedField(fieldName);
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    let isValid = true;

    const fieldsToValidate: Array<keyof UserData> = ['fullName', 'email', 'mobile'];

    fieldsToValidate.forEach(key => {
      const error = validateField(key, formData[key]);
      if (error) {
        newErrors[key] = error;
        isValid = false;
      }
    });

    if (formData.gstin) {
      const gstinError = validateField('gstin', formData.gstin);
      if (gstinError) {
        newErrors.gstin = gstinError;
        isValid = false;
      }
    }

    if (!isVerified && !isVerifiedRef.current) {
      newErrors.mobile = 'Please verify your mobile number';
      isValid = false;
    }

    setErrors(newErrors);
    setTouched({
      fullName: true,
      mobile: true,
      email: true,
      ...(showOtpInput ? { otp: true } : {})
    });
    return isValid;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit({
        ...formData,
        pan: formData.pan.toUpperCase(),
        gstin: formData.gstin ? formData.gstin.toUpperCase() : ''
      });
    }
  };

  // Separate submit handler for after verification to avoid closure issues
  const handleSubmitVerified = (e: React.FormEvent) => {
    e.preventDefault();
    // Clear mobile error since we know it's verified
    setErrors(prev => ({ ...prev, mobile: undefined }));
    setTouched(prev => ({ ...prev, mobile: true }));

    const newErrors: FormErrors = {};
    let isValid = true;

    // Validate other fields only
    const fieldsToValidate: Array<keyof UserData> = ['fullName', 'email', 'mobile'];
    fieldsToValidate.forEach(key => {
      const error = validateField(key, formData[key]);
      if (error) {
        newErrors[key] = error;
        isValid = false;
      }
    });

    if (formData.gstin) {
      const gstinError = validateField('gstin', formData.gstin);
      if (gstinError) {
        newErrors.gstin = gstinError;
        isValid = false;
      }
    }

    if (isValid) {
      onSubmit({
        ...formData,
        pan: formData.pan.toUpperCase(),
        gstin: formData.gstin ? formData.gstin.toUpperCase() : ''
      });
    } else {
      setErrors(newErrors);
      setTouched({
        fullName: true,
        mobile: true,
        email: true,
      });
    }
  };

  const goToTestimonial = (index: number) => {
    setCurrentTestimonial(index);
  };

  const prevTestimonial = () => {
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const nextTestimonial = () => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
  };

  const getInputClass = (fieldName: keyof UserData) => {
    // Don't show error for mobile if it's verified
    const hasError = errors[fieldName] && touched[fieldName] && !(fieldName === 'mobile' && isVerified);
    // Mobile is valid if verified
    const isValid = (touched[fieldName] && !errors[fieldName] && formData[fieldName]) || (fieldName === 'mobile' && isVerified);
    const isFocused = focusedField === fieldName;

    return `
      w-full px-4 py-3.5 bg-white border rounded-xl
      transition-all duration-200 outline-none text-sm
      placeholder:text-slate-400
      ${hasError
        ? 'border-red-300 focus:border-red-500'
        : isValid
          ? 'border-green-300 focus:border-green-500'
          : isFocused
            ? 'border-[#356C37] ring-4 ring-[#356C37]/10'
            : 'border-slate-200 focus:border-[#356C37]'
      }
    `;
  };

  const inputFields = [
    { name: 'fullName', label: 'Full Name', type: 'text', placeholder: 'Enter your full name', icon: User, required: true, autoComplete: 'name' },
    { name: 'email', label: 'Email Address', type: 'email', placeholder: 'your@email.com', icon: Mail, required: true, autoComplete: 'email' },
    { name: 'mobile', label: 'Mobile Number', type: 'tel', placeholder: '9876543210', icon: Phone, required: true, autoComplete: 'tel', hint: 'For WhatsApp alerts' },
  ];

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto"
      >
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left: Form */}
          <div className="lg:col-span-3">
            <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-[#356C37]/10 rounded-xl flex items-center justify-center">
                  <User className="w-5 h-5 text-[#356C37]" />
                </div>
                <div>
                  <h3 className="font-bold text-[#1a1a1a]">Personal Details</h3>
                  <p className="text-sm text-slate-500">{isAuthenticated ? 'Verify your details' : 'Create your account'}</p>
                </div>
              </div>
              <div>
                <div className="space-y-4">
                  {inputFields.map((field) => (
                    <div key={field.name} className="relative">
                      <label htmlFor={field.name} className="block text-sm font-medium text-slate-700 mb-1.5">
                        {field.label}
                        {field.required && <span className="text-red-500 ml-1">*</span>}
                      </label>
                      <div className="relative">
                        <field.icon className={`
                        absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors
                        ${focusedField === field.name ? 'text-[#356C37]' : 'text-slate-400'}
                      `} />
                        <input
                          type={field.type}
                          id={field.name}
                          name={field.name}
                          value={formData[field.name as keyof UserData]}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          onFocus={() => handleFocus(field.name)}
                          className={`${getInputClass(field.name as keyof UserData)} pl-10 ${field.uppercase ? 'uppercase' : ''}`}
                          placeholder={field.placeholder}
                          autoComplete={field.autoComplete}
                          maxLength={field.maxLength}
                          disabled={field.name === 'mobile' && isVerified}
                        />

                        {/* Mobile Verification Button */}
                        {field.name === 'mobile' && !isVerified && !showOtpInput && formData.mobile.length === 10 && (
                          <button
                            type="button"
                            onClick={handleSendOtp}
                            disabled={isVerifying}
                            className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-[#356C37] text-white text-xs font-medium rounded-lg hover:bg-[#2d5c2f] disabled:opacity-50 transition-colors"
                          >
                            {isVerifying ? 'Sending...' : 'Verify'}
                          </button>
                        )}

                        {/* Verified Badge */}
                        {field.name === 'mobile' && isVerified && (
                          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-green-600 bg-green-50 px-2 py-1 rounded-lg">
                            <CheckCircle2 className="w-4 h-4" />
                            <span className="text-xs font-semibold">Verified</span>
                          </div>
                        )}

                        {touched[field.name as keyof UserData] && !errors[field.name as keyof UserData] && formData[field.name as keyof UserData] && field.name !== 'mobile' && (
                          <CheckCircle2 className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
                        )}
                      </div>
                      {/* Show error only if not verified for mobile field */}
                      {errors[field.name as keyof UserData] && touched[field.name as keyof UserData] && !(field.name === 'mobile' && isVerified) ? (
                        <p className="mt-1.5 text-xs text-red-500">{errors[field.name as keyof UserData]}</p>
                      ) : field.hint && !(field.name === 'mobile' && isVerified) ? (
                        <p className="mt-1.5 text-xs text-slate-400">{field.hint}</p>
                      ) : null}

                    </div>
                  ))}
                </div>
                {/* OTP Modal */}
                <OtpModal
                  isOpen={showOtpInput && !isVerified}
                  onClose={() => setShowOtpInput(false)}
                  mobileNumber={formData.mobile}
                  otp={otp}
                  onChange={handleOtpChange}
                  onVerify={handleVerifyOtp}
                  onResend={handleResendOtp}
                  timer={otpTimer}
                  isVerifying={isVerifying}
                  error={errors.otp}
                  devOtp={currentOtp} // Pass OTP for development mode display
                />

              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full mt-6 bg-[#356C37] hover:bg-[#2d5c2f] text-white py-3.5 rounded-xl font-semibold transition-all duration-200 shadow-lg shadow-[#356C37]/20 flex items-center justify-center gap-2"
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="mt-4 text-xs text-center text-slate-400">
                By continuing, you agree to our Terms and Privacy Policy
              </p>
            </form>
          </div>

          {/* Right: Benefits & Testimonial */}
          <div className="lg:col-span-2 space-y-4">
            {/* Benefits Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <h3 className="font-semibold text-[#1a1a1a] mb-4 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#356C37]" />
                What You Get
              </h3>

              <div className="space-y-3">
                {benefits.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 p-3 rounded-xl bg-slate-50"
                  >
                    <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center shadow-sm flex-shrink-0">
                      <item.icon className="w-4 h-4 text-[#356C37]" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-900 text-sm">{item.title}</p>
                      <p className="text-xs text-slate-500">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {/* Testimonial Slider Card */}
            <div className="bg-[#FFAC33]/10 rounded-2xl border border-[#FFAC33]/20 p-5">
              {/* Header with stars and navigation */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-[#FFAC33] fill-current" />
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={prevTestimonial}
                    className="w-7 h-7 flex items-center justify-center rounded-full bg-white/80 hover:bg-white text-slate-600 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={nextTestimonial}
                    className="w-7 h-7 flex items-center justify-center rounded-full bg-white/80 hover:bg-white text-slate-600 transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Testimonial Content */}
              <div className="relative min-h-[80px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentTestimonial}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <p className="text-sm text-slate-700 italic mb-2 leading-relaxed line-clamp-3">
                      "{testimonials[currentTestimonial].text}"
                    </p>
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 ${testimonials[currentTestimonial].color} rounded-full flex items-center justify-center text-white font-semibold text-xs`}>
                        {testimonials[currentTestimonial].initials}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 text-xs">{testimonials[currentTestimonial].name}</p>
                        {/* <p className="text-xs text-slate-500 mb-0">{testimonials[currentTestimonial].role}, {testimonials[currentTestimonial].location}</p> */}
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Dots indicator */}
              <div className="flex items-center justify-center gap-1.5 mt-0">
                {testimonials.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => goToTestimonial(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${i === currentTestimonial
                      ? 'w-6 bg-[#FFAC33]'
                      : 'w-1.5 bg-[#FFAC33]/30 hover:bg-[#FFAC33]/50'
                      }`}
                  />
                ))}
              </div>
            </div>
          </div>

        </div>
      </motion.div>
    </>
  );
}
