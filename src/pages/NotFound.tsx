import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function NotFound() {
    return (
        <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
            {/* Background decoration */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-24 -left-24 w-96 h-96 bg-[#356C37]/5 rounded-full blur-3xl"></div>
                <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-[#FFAC33]/5 rounded-full blur-3xl"></div>
            </div>

            <div className="relative z-10 max-w-lg w-full">

                <div className="error">
                    <div className="number">4</div>
                    <div className="illustration">
                        <div className="circle"></div>
                        <div className="clip">
                            <div className="paper">
                                <div className="face">
                                    <div className="eyes">
                                        <div className="eye eye-left"></div>
                                        <div className="eye eye-right"></div>
                                    </div>
                                    <div className="rosyCheeks rosyCheeks-left"></div>
                                    <div className="rosyCheeks rosyCheeks-right"></div>
                                    <div className="mouth"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="number">4</div>
                </div>

                <h2 className="text-3xl font-bold text-slate-900 my-11">
                    Oops! Page Not Found
                </h2>

                {/* <p className="text-slate-600 mb-10 text-lg leading-relaxed">
                    Oops! The page you're looking for seems to have vanished into thin air.
                    Maybe it was never there, or has been moved to a new location.
                </p> */}

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-4">
                    <Link
                        to="/"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#356C37] text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-[#2d5c2f] transition-all hover:scale-105 shadow-lg shadow-[#356C37]/20"
                    >
                        <Home className="w-5 h-5" />
                        Go to Homepage
                    </Link>

                    {/* <button
                        onClick={() => window.history.back()}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-slate-100 text-slate-700 px-8 py-4 rounded-2xl font-bold text-lg hover:bg-slate-200 transition-all"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        Go Back
                    </button> */}
                </div>

                {/* Footer Info */}
                <div className="mt-16 pt-8 border-t border-slate-100">
                    <p className="text-slate-400 text-sm">
                        Lost your way? If you think this is a mistake, please contact our support at{' '}
                        <a href="mailto:info@mynoticealert.com" className="text-[#356C37] font-semibold hover:underline">
                            info@mynoticealert.com
                        </a>
                    </p>
                </div>
            </div>
        </div>
    );
}
