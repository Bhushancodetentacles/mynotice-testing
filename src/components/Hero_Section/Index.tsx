import { motion } from "framer-motion";

import ProductDemoVideo from "./ProductDemoVideo";

const Index = () => {
  return (
    <div className="relative overflow-hidden w-full flex justify-center lg:justify-end">
      {/* Right: Product Demo Video */}
      <motion.div
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="flex-shrink-0 w-full max-w-md lg:max-w-xl"
      >
        <ProductDemoVideo autoPlay={true} />
      </motion.div>
    </div>
  );
};

export default Index;
