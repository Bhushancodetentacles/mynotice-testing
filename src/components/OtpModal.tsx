import { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, Smartphone } from 'lucide-react';
import Modal from './Modal';
import { useScrollLock } from '../hooks/useScrollLock';

interface OtpModalProps {
    isOpen: boolean;
    onClose: () => void;
    mobileNumber: string;
    otp: string[];
    onChange: (index: number, value: string) => void;
    onVerify: () => void;
    onResend: () => void;
    timer: number;
    isVerifying: boolean;
    error?: string;
    devOtp?: string; // For development mode - displays the OTP
}

export default function OtpModal({
    isOpen,
    onClose,
    mobileNumber,
    otp,
    onChange,
    onVerify,
    onResend,
    timer,
    isVerifying,
    error,
    devOtp
}: OtpModalProps) {
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    // Lock body scroll when OTP modal is open
    useScrollLock(isOpen);

    // Auto-focus first input when modal opens
    useEffect(() => {
        if (isOpen) {
            setTimeout(() => {
                inputRefs.current[0]?.focus();
            }, 100);
        }
    }, [isOpen]);

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handleInputChange = (index: number, value: string) => {
        // Only allow numbers
        if (!/^\d*$/.test(value)) return;

        onChange(index, value);

        // Auto-focus next input
        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Verify Number"
            className="max-w-[calc(100vw-2rem)] sm:max-w-md"
        >
            <div className="p-5 sm:p-8">
                <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-[#356C37]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Smartphone className="w-8 h-8 text-[#356C37]" />
                    </div>
                    <p className="text-slate-600">
                        Enter the 6-digit code sent to
                    </p>
                    <p className="font-semibold text-slate-900 text-lg mt-1">
                        +91 {mobileNumber}
                    </p>
                </div>

                {/* Development Mode - Show OTP */}
                {devOtp && import.meta.env.MODE === 'development' && (
                    <div className="mb-6 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-4">
                        <p className="text-xs text-amber-600 font-semibold uppercase tracking-wide mb-2">
                            🛠️ Development Mode
                        </p>
                        <p className="text-sm text-slate-600 mb-2">
                            Your OTP is:
                        </p>
                        <div className="bg-white border-2 border-amber-300 rounded-lg py-2 px-4 text-center">
                            <span className="text-2xl font-bold tracking-[0.5em] text-amber-700">
                                {devOtp}
                            </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-2">
                            In production, this will be sent via WhatsApp
                        </p>
                    </div>
                )}

                {/* OTP Inputs */}
                <div className="flex gap-2 sm:gap-3 justify-center mb-8">
                    {otp.map((digit, idx) => (
                        <input
                            key={idx}
                            ref={el => inputRefs.current[idx] = el}
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            maxLength={1}
                            value={digit}
                            onChange={(e) => handleInputChange(idx, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(idx, e)}
                            className="w-10 h-12 sm:w-12 sm:h-14 text-center text-xl sm:text-2xl font-bold border border-slate-200 rounded-lg sm:rounded-xl focus:border-[#356C37] focus:ring-4 focus:ring-[#356C37]/10 outline-none transition-all"
                        />
                    ))}
                </div>

                {error && (
                    <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center text-red-500 text-sm mb-6"
                    >
                        {error}
                    </motion.p>
                )}

                {/* Verify Button */}
                <button
                    onClick={onVerify}
                    disabled={isVerifying || otp.some(d => !d)}
                    className="w-full bg-[#356C37] hover:bg-[#2d5c2f] text-white py-3.5 rounded-xl font-semibold transition-all duration-200 shadow-lg shadow-[#356C37]/20 disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-2"
                    type="button"
                >
                    {isVerifying ? (
                        <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            Verifying...
                        </>
                    ) : (
                        'Verify OTP'
                    )}
                </button>

                {/* Resend Timer */}
                <div className="mt-6 text-center">
                    <button
                        type="button"
                        onClick={onResend}
                        disabled={timer > 0}
                        className={`text-sm font-medium flex items-center justify-center gap-2 mx-auto ${timer > 0
                            ? 'text-slate-400 cursor-not-allowed'
                            : 'text-[#356C37] hover:underline'
                            }`}
                    >
                        <RefreshCw className={`w-4 h-4 ${timer > 0 ? 'animate-spin' : ''}`} />
                        {timer > 0 ? `Resend code in ${timer}s` : 'Resend Code'}
                    </button>
                </div>
            </div>
        </Modal>
    );
}
