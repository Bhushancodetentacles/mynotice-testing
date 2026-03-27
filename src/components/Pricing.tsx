import { Link } from "react-router-dom";
import { Check, Shield } from "lucide-react";

export default function Pricing() {
  const plans = [
    {
      id: "gst-notice-alerts",
      name: "GST Notice Alerts",
      price: "499",
      period: "year / GSTIN",
      description: "Perfect for businesses with GST registration",
      features: [
        "GST portal monitoring",
        "Instant Email alerts",
        "WhatsApp notifications",
        "Notice PDF downloads",
        "365 days protection",
        "Dashboard access (Coming soon)",
      ],
      popular: false,
    },
    {
      id: "income-tax-alerts",
      name: "Income Tax Alerts",
      price: "499",
      period: "year / PAN",
      description: "Ideal for professionals and individuals",
      features: [
        "Income Tax portal monitoring",
        "Instant Email alerts",
        "WhatsApp notifications",
        "Notice PDF downloads",
        "365 days protection",
        "Dashboard access (Coming soon)",
      ],
      popular: false,
    },
    {
      id: "gst-it-combo",
      name: "GST + Income Tax alert",
      price: "799",
      period: "year / PAN / GSTIN",
      description: "Complete protection for your business",
      features: [
        "GST+ Income Tax monitoring",
        "Instant Email alerts",
        "WhatsApp notifications",
        "Notice PDF downloads",
        "365 days protection",
        "Dashboard access (Coming soon)",
        "Multi- GSTIN Protection Available  ",
      ],
      popular: true,
    },
    {
      id: "tax-notice-support",
      name: "Tax Notice Support",
      price: "999",
      period: "per notice / PAN / GSTIN",
      description: "For those who have already received a tax notice",
      features: [
        "Review of the tax notice received",
        "Consultation session with a tax professional",
        "Clear explanation of the issue involved",
        "Guidance on documents & information required",
        "Advice on available options and next steps",
      ],
      note: "Drafting, filing, or representation charged at actuals*",
      popular: false,
    },
  ];

  return (
    <section id="pricing" className="py-20 bg-gray-50">
      <div className="container mx-auto px-6 text-brand-primary">
        <div className="text-center mb-20 ">
          <div className="inline-flex items-center space-x-2 bg-[#356C37]/5 border border-[#356C37]/10 rounded-full px-5 py-2 mb-8 shadow-sm">
            <Shield className="w-4 h-4 text-[#356C37]" />
            <span className="text-xs font-heading font-black uppercase tracking-[0.3em] text-[#356C37]">
              Simple Pricing
            </span>
          </div>
          <h2 className="text-2xl md:text-5xl font-bold text-[#1a1a1a] mb-8 tracking-tight leading-[1.1]">
            Simple, Transparent Pricing
          </h2>
          <p className="text-xl text-slate-500 max-w-3xl mx-auto leading-relaxed font-medium">
            Choose how you stay protected. 365 days of protection at under ₹2 a day.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 xl:gap-10">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`bg-white rounded-2xl shadow-lg overflow-hidden ${plan.popular ? "ring-2 ring-[#356C37] transform scale-105" : ""
                }`}
            >
              {plan.popular && (
                <div className="bg-[#356C37] text-white text-center py-2 text-sm font-semibold">
                  MOST POPULAR
                </div>
              )}

              <div className="px-4 py-8">
                <h3 className="text-2xl font-heading font-bold text-slate-900 mb-2">
                  {plan.name}
                </h3>
                <p className="text-slate-600 mb-6 h-12">{plan.description}</p>

                <div className="mb-6">
                  {/* Price Display */}
                  <div className="mb-3">
                    {plan.price === "GST + IT Combo" ? (
                      <span className="text-4xl font-bold text-slate-900">
                        Contact Us
                      </span>
                    ) : (
                      <div className="flex items-baseline gap-1">
                        <span className="text-4xl font-heading font-bold text-slate-900">
                          ₹{plan.price}
                        </span>
                        <span className="text-lg text-slate-600">
                          /{plan.period.includes('/') ? plan.period.split(' / ')[0] : plan.period}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* PAN/GSTIN Badges */}
                  {(plan.period.includes('PAN') || plan.period.includes('GSTIN')) && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {plan.period.includes('PAN') && (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-yellow-50 text-yellow-700 border border-yellow-200">
                          per PAN
                        </span>
                      )}
                      {plan.period.includes('GSTIN') && (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-green-50 text-green-700 border border-green-200">
                          per GSTIN
                        </span>
                      )}
                    </div>
                  )}

                  {/* Tax Info */}
                  <div className="text-xs text-slate-500">
                    Inclusive of all taxes
                  </div>
                </div>

                <Link
                  to={`/checkout?plan=${plan.id}`}
                  className={`block w-full text-center py-3 px-3 rounded-lg font-heading font-semibold transition-all duration-200 ${plan.popular
                    ? "bg-[#356C37] hover:bg-[#2d5c2f] text-white shadow-lg hover:shadow-xl"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-900"
                    }`}
                >
                  {plan.id === "tax-notice-support"
                    ? "Get Expert Help"
                    : "Get Protected For 365 Days"}
                </Link>

                <ul className="mt-8 space-y-4">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start">
                      <Check className="w-5 h-5 text-[#356C37] mr-3 flex-shrink-0 mt-0.5" />
                      <span className="text-slate-700">{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* Note section for special plans */}
                {plan.note && (
                  <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                    <p className="text-sm text-amber-800 italic">
                      <span className="font-semibold">Note:</span> {plan.note}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* <div className="mt-12 text-center">
          <p className="text-slate-600">
            All plans include a 14-day free trial. No credit card required. Cancel anytime.
          </p>
        </div> */}
      </div>
    </section>
  );
}
