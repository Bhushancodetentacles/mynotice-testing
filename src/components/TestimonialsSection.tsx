import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Star, Quote, Users, Shield, Clock, Heart } from "lucide-react";
import AnimatedNumber from "./AnimatedNumber";

const TestimonialsSection = () => {
  const testimonials = [
    {
      name: "Ganesh T",
      role: "CA & Business Owner",
      company: "Kumar Associates",
      location: "Mumbai",
      rating: 5,
      testimonial:
        "MyNotice Alert has been a game-changer for our practice. We used to manually check portals daily, which was time-consuming and error-prone. Now we get instant alerts for all our clients' notices. Haven't missed a single notice since we started using it 8 months ago!",
    },
    {
      name: "Shubhi K",
      role: "Finance Manager",
      company: "TechStart Solutions",
      location: "Bangalore",
      rating: 5,
      testimonial:
        "As a growing startup, compliance is crucial but we don't have dedicated tax staff. MyNotice Alert acts like our virtual tax assistant, ensuring we never miss important GST or Income Tax notices. The WhatsApp alerts are especially convenient!",
    },
    {
      name: "Jatin S",
      role: "Textile Business Owner",
      company: "Patel Textiles",
      location: "Surat",
      rating: 5,
      testimonial:
        "We almost faced a ₹2 lakh penalty because we missed a GST notice. That's when we found MyNotice Alert. The investment is minimal compared to the peace of mind and penalty savings. Highly recommended for any business!",
    },
    {
      name: "Aashvi M",
      role: "Medical Practitioner",
      company: "Agarwal Clinic",
      location: "Pune",
      rating: 5,
      testimonial:
        "I am women entrepreneur. Earlier I used to assume my CA will inform me if anything comes. But practically, things do get missed. Now I get alerts directly, so I stay informed. It feels more in control.",
    },
    {
      name: "Pooja S",
      role: "E-commerce Entrepreneur",
      company: "Singh Electronics",
      location: "Delhi",
      rating: 5,
      testimonial:
        "The GST demand raised was substantial and created pressure for us. The appeal and supporting submissions were prepared after detailed review of facts and documents. The representation and professional handling made a significant reduction in demand and saved our cash flow.",
    },
    {
      name: "Mayur C",
      role: "Restaurant Owner",
      company: "Gupta Family Restaurant",
      location: "Jaipur",
      rating: 5,
      testimonial:
        "What we appreciated most was the regular updates. We were informed at every stage. From filing submissions to attending hearings and final closure. The transparency made the entire process much more manageable for us.",
    },
  ];
  const stats = [
    { label: "Businesses Protected", value: 1000, suffix: "+", icon: Users },
    { label: "Notices Monitored", value: 3000, suffix: "+", icon: Shield },
    {
      label: "Uptime Guarantee",
      value: 99.9,
      suffix: "%",
      icon: Clock,
      decimals: 1,
    },
    { label: "Client Satisfaction", value: 98, suffix: "%", icon: Heart },
  ];
  return (
    <section id="testimonials" className="py-20 bg-gradient-to-br from-gray-50 to-orange-50">
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {stats.map((stat, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.1 }}
            className="text-center p-8 bg-[#356C37]/5 rounded-[2.5rem] border border-gray-100 hover:bg-white hover:shadow-xl hover:border-[#356C37]/20 transition-all duration-300 group"
          >
            <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center mx-auto mb-6 text-[#356C37] shadow-sm group-hover:scale-110 transition-transform">
              <stat.icon size={28} />
            </div>
            <div className="flex items-baseline justify-center gap-0.5 mb-2">
              <AnimatedNumber
                value={stat.value}
                suffix={stat.suffix}
                decimals={stat.decimals || 0}
                className="text-4xl font-black text-[#1a1a1a]"
              />
            </div>
            <div className="text-xs font-black text-gray-400 uppercase tracking-widest">
              {stat.label}
            </div>
          </motion.div>
        ))}
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <div className="w-16 h-16 bg-orange-500 rounded-2xl mx-auto mb-6 flex items-center justify-center">
            <Quote className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
            Trusted by Customers Across India
          </h2>
          <p className="text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
            See what our customers have to say about how MyNotice Alert has transformed their tax notice issues.

          </p>
        </motion.div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover-lift group cursor-pointer flex flex-col"
            >
              {/* Rating */}
              <div className="flex items-center space-x-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 text-yellow-400 fill-current transform transition-transform duration-200 group-hover:scale-110"
                    style={{ animationDelay: `${i * 0.1}s` }}
                  />
                ))}
              </div>

              {/* Testimonial Text */}
              <blockquote className="text-gray-700 leading-relaxed mb-6 text-sm group-hover:text-gray-800 transition-colors duration-300 flex-1">
                "{testimonial.testimonial}"
              </blockquote>

              {/* Customer Info */}
              <div className="flex items-center space-x-4 mt-auto pt-4 border-t border-gray-50">
                <div className="relative">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-base shadow-lg border-2 border-white transition-all duration-300 group-hover:scale-110 bg-gradient-to-br ${[
                    "from-orange-400 to-orange-600",
                    "from-green-500 to-green-700",
                    "from-blue-400 to-blue-600",
                    "from-purple-400 to-purple-600",
                    "from-pink-400 to-pink-600",
                    "from-teal-400 to-teal-600",
                  ][index % 6]
                    }`}>
                    {testimonial.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()}
                  </div>
                  <div className="absolute inset-0 rounded-full bg-gradient-to-t from-orange-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
                <div>
                  <div className="font-semibold text-gray-900 group-hover:text-orange-600 transition-colors duration-300">
                    {testimonial.name}
                  </div>
                  <div className="text-sm text-gray-600 group-hover:text-gray-700 transition-colors duration-300">
                    {testimonial.role}
                  </div>
                  <div className="text-xs text-orange-600 font-medium group-hover:text-orange-700 transition-colors duration-300">
                    {testimonial.company} • {testimonial.location}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="text-center mt-16"
        >
          <div className="bg-gradient-to-r from-[#356C37] to-[#2d5c2f] rounded-3xl p-8 text-white">
            <h3 className="text-2xl font-bold mb-4">
              Join 1000+ Satisfied Customers
            </h3>
            <p className="text-white/80 mb-6 max-w-2xl mx-auto">
              Start protecting your business today and experience the peace of mind that
              comes with never missing another tax notice.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/checkout"
                className="bg-white text-[#356C37] hover:bg-gray-50 font-bold px-8 py-3 rounded-xl transition-colors duration-200 inline-block"
              >
                Get Started
              </Link>
              <button
                onClick={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })}
                className="border-2 border-white text-white hover:bg-white hover:text-[#356C37] font-bold px-8 py-3 rounded-xl transition-colors duration-200"
              >
                View Pricing
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
