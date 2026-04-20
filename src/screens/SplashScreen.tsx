import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useUser } from '../context/UserContext';

export default function SplashScreen() {
  const navigate = useNavigate();
  const { isLoggedIn } = useUser();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (isLoggedIn) {
        navigate('/home');
      } else {
        navigate('/login');
      }
    }, 2500);
    return () => clearTimeout(timer);
  }, [navigate, isLoggedIn]);

  return (
    <div className="fixed inset-0 bg-[#FF5722] flex flex-col items-center justify-center z-[100]">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="bg-white p-6 rounded-3xl shadow-2xl"
      >
        <div className="text-[#FF5722] text-4xl font-bold italic tracking-tighter">
          Shopee<span className="text-orange-600">Fake</span>
        </div>
      </motion.div>
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-8 text-white font-medium"
      >
        Đang tải...
      </motion.div>
    </div>
  );
}
