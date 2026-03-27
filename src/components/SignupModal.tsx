import { useState } from 'react';
import { X } from 'lucide-react';

interface SignupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SignupModal({ isOpen, onClose }: SignupModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    pan: '',
    gstin: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!formData.mobile.trim()) {
      newErrors.mobile = 'Mobile number is required';
    } else if (!/^[6-9]\d{9}$/.test(formData.mobile)) {
      newErrors.mobile = 'Invalid mobile number';
    }

    if (!formData.pan.trim()) {
      newErrors.pan = 'PAN is required';
    } else if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(formData.pan.toUpperCase())) {
      newErrors.pan = 'Invalid PAN format';
    }

    if (formData.gstin.trim() && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(formData.gstin.toUpperCase())) {
      newErrors.gstin = 'Invalid GSTIN format';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      console.log('Form submitted:', formData);
      alert('Thank you for signing up! We will contact you shortly.');
      onClose();
      setFormData({ name: '', email: '', mobile: '', pan: '', gstin: '' });
    } catch (error) {
      console.error('Signup error:', error);
      alert('An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">Start Your Free Trial</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors duration-200"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="mb-4">
            <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-2">
              Full Name *
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`w-full px-4 py-3 bg-white border ${errors.name ? 'border-red-500' : 'border-slate-200'
                } rounded-lg focus:outline-none focus:ring-2 focus:ring-[#356C37] focus:border-transparent`}
              placeholder="Enter your full name"
            />
            {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
          </div>

          <div className="mb-4">
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
              Email Address *
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`w-full px-4 py-3 bg-white border ${errors.email ? 'border-red-500' : 'border-slate-200'
                } rounded-lg focus:outline-none focus:ring-2 focus:ring-[#356C37] focus:border-transparent`}
              placeholder="your@email.com"
            />
            {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
          </div>

          <div className="mb-4">
            <label htmlFor="mobile" className="block text-sm font-medium text-slate-700 mb-2">
              Mobile Number *
            </label>
            <input
              type="tel"
              id="mobile"
              name="mobile"
              value={formData.mobile}
              onChange={handleChange}
              className={`w-full px-4 py-3 bg-white border ${errors.mobile ? 'border-red-500' : 'border-slate-200'
                } rounded-lg focus:outline-none focus:ring-2 focus:ring-[#356C37] focus:border-transparent`}
              placeholder="9876543210"
            />
            {errors.mobile && <p className="mt-1 text-sm text-red-600">{errors.mobile}</p>}
          </div>

          <div className="mb-4">
            <label htmlFor="pan" className="block text-sm font-medium text-slate-700 mb-2">
              PAN Number *
            </label>
            <input
              type="text"
              id="pan"
              name="pan"
              value={formData.pan}
              onChange={handleChange}
              className={`w-full px-4 py-3 bg-white border ${errors.pan ? 'border-red-500' : 'border-slate-200'
                } rounded-lg focus:outline-none focus:ring-2 focus:ring-[#356C37] focus:border-transparent uppercase`}
              placeholder="ABCDE1234F"
              maxLength={10}
            />
            {errors.pan && <p className="mt-1 text-sm text-red-600">{errors.pan}</p>}
          </div>

          <div className="mb-6">
            <label htmlFor="gstin" className="block text-sm font-medium text-slate-700 mb-2">
              GSTIN (Optional)
            </label>
            <input
              type="text"
              id="gstin"
              name="gstin"
              value={formData.gstin}
              onChange={handleChange}
              className={`w-full px-4 py-3 bg-white border ${errors.gstin ? 'border-red-500' : 'border-slate-200'
                } rounded-lg focus:outline-none focus:ring-2 focus:ring-[#356C37] focus:border-transparent uppercase`}
              placeholder="22ABCDE1234F1Z5"
              maxLength={15}
            />
            {errors.gstin && <p className="mt-1 text-sm text-red-600">{errors.gstin}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-[#356C37] hover:bg-[#2d5c2f] text-white py-3 rounded-lg font-semibold transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Submitting...' : 'Start Free Trial'}
          </button>

          <p className="mt-4 text-xs text-center text-slate-500">
            By signing up, you agree to our{' '}
            <a href="/terms-of-service" className="text-[#356C37] hover:text-[#2d5c2f]">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="/privacy-policy" className="text-[#356C37] hover:text-[#2d5c2f]">
              Privacy Policy
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}
