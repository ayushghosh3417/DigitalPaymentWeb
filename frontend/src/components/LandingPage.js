import React from 'react';
import { motion } from 'framer-motion';
import { FaWallet, FaShieldAlt, FaChartLine, FaExchangeAlt, FaStar, FaUsers, FaLock } from 'react-icons/fa';
import { SignInButton } from '@clerk/clerk-react';

const LandingPage = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.5,
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 }
    }
  };

  return (
    <motion.div
      className="landing-page"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.header className="hero" variants={itemVariants}>
        <motion.div className="hero-content" variants={itemVariants}>
          <motion.h1 variants={itemVariants}>Secure Digital Wallet for Seamless Payments</motion.h1>
          <motion.p variants={itemVariants}>Experience the future of peer-to-peer payments with advanced security, real-time analytics, and fraud detection. Join millions of users worldwide.</motion.p>
          <motion.div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }} variants={itemVariants}>
            <SignInButton className="cta-button">Get Started Free</SignInButton>
            <button className="cta-button secondary">Learn More</button>
          </motion.div>
        </motion.div>
        <motion.div className="hero-image" variants={itemVariants}>
          <FaWallet size={200} color="#00d4ff" />
        </motion.div>
      </motion.header>

      <motion.section className="stats" variants={itemVariants}>
        <motion.div className="stat-grid" variants={containerVariants}>
          <motion.div className="stat-item" variants={itemVariants}>
            <FaUsers size={40} color="#00d4ff" />
            <h3>10M+</h3>
            <p>Active Users</p>
          </motion.div>
          <motion.div className="stat-item" variants={itemVariants}>
            <FaExchangeAlt size={40} color="#00d4ff" />
            <h3>$2B+</h3>
            <p>Transactions Processed</p>
          </motion.div>
          <motion.div className="stat-item" variants={itemVariants}>
            <FaLock size={40} color="#00d4ff" />
            <h3>99.9%</h3>
            <p>Uptime</p>
          </motion.div>
        </motion.div>
      </motion.section>

      <motion.section className="features" variants={itemVariants}>
        <motion.h2 variants={itemVariants}>Why Choose Our Wallet?</motion.h2>
        <motion.div className="feature-grid" variants={containerVariants}>
          <motion.div className="feature-card" variants={itemVariants}>
            <FaShieldAlt size={50} color="#00d4ff" />
            <h3>Advanced Security</h3>
            <p>Two-factor authentication and fraud detection to keep your money safe.</p>
          </motion.div>
          <motion.div className="feature-card" variants={itemVariants}>
            <FaExchangeAlt size={50} color="#00d4ff" />
            <h3>Instant Transfers</h3>
            <p>Send and receive money instantly with our peer-to-peer payment system.</p>
          </motion.div>
          <motion.div className="feature-card" variants={itemVariants}>
            <FaChartLine size={50} color="#00d4ff" />
            <h3>Payment Analytics</h3>
            <p>Track your spending and income with detailed analytics and charts.</p>
          </motion.div>
          <motion.div className="feature-card" variants={itemVariants}>
            <FaWallet size={50} color="#00d4ff" />
            <h3>Wallet Balance</h3>
            <p>Monitor your balance and transaction history in real-time.</p>
          </motion.div>
        </motion.div>
      </motion.section>

      <motion.section className="testimonials" variants={itemVariants}>
        <motion.h2 variants={itemVariants}>What Our Users Say</motion.h2>
        <motion.div className="testimonial-grid" variants={containerVariants}>
          <motion.div className="testimonial-card" variants={itemVariants}>
            <div className="stars">
              {[...Array(5)].map((_, i) => <FaStar key={i} color="#FFD700" />)}
            </div>
            <p>"This wallet has revolutionized how I handle my finances. The security features give me peace of mind."</p>
            <cite>- Sarah Johnson</cite>
          </motion.div>
          <motion.div className="testimonial-card" variants={itemVariants}>
            <div className="stars">
              {[...Array(5)].map((_, i) => <FaStar key={i} color="#FFD700" />)}
            </div>
            <p>"Fast, secure, and easy to use. The analytics help me understand my spending patterns."</p>
            <cite>- Michael Chen</cite>
          </motion.div>
          <motion.div className="testimonial-card" variants={itemVariants}>
            <div className="stars">
              {[...Array(5)].map((_, i) => <FaStar key={i} color="#FFD700" />)}
            </div>
            <p>"The fraud detection saved me from a potential scam. Highly recommend!"</p>
            <cite>- Emily Davis</cite>
          </motion.div>
        </motion.div>
      </motion.section>

      <motion.footer className="footer" variants={itemVariants}>
        <p>&copy; 2026 FinTech Digital Wallet. All rights reserved.</p>
        <div className="footer-links">
          <a href="#privacy">Privacy Policy</a>
          <a href="#terms">Terms of Service</a>
          <a href="#support">Support</a>
        </div>
      </motion.footer>
    </motion.div>
  );
};

export default LandingPage;