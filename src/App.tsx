import Hero from "./components/Hero";
import Solution from "./components/Solution";
import Features from "./components/Features";
import Pricing from "./components/Pricing";
import AboutUs from "./components/AboutUs";
import FAQ from "./components/FAQ";
import Footer from "./components/Footer";
import WebsiteLoader from "./components/WebsiteLoader";
import Problem from "./components/ProblemTab";
import HowItWorks from "./components/HowItWorks";
import TestimonialsSection from "./components/TestimonialsSection";

function App() {
  return (
    <div className="min-h-screen bg-white">
      <WebsiteLoader />
      <Hero />
      <Problem />
      <Solution />
      <HowItWorks />
      <Features />
      <Pricing />
      <TestimonialsSection />
      <AboutUs />
      <FAQ />
      <Footer />
    </div>
  );
}

export default App;
