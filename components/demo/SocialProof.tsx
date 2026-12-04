'use client';

import { useState, useEffect } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import Image from 'next/image';
import { useLanguage } from '@/context/LanguageContext';

interface Testimonial {
  name: string;
  role: string;
  company: string;
  image: string;
  text: string;
}

const testimonialMeta = [
  { name: 'Sarah Chen', roleKey: 'sp.role1', company: 'TechCorp', image: '/images/user1.jpg', textKey: 'sp.q1' },
  { name: 'Marcus Rodriguez', roleKey: 'sp.role2', company: 'DesignStudio', image: '/images/user2.jpg', textKey: 'sp.q2' },
  { name: 'Priya Patel', roleKey: 'sp.role3', company: 'StartupHub', image: '/images/user3.jpg', textKey: 'sp.q3' },
] as const;

const clientLogos = ['TechCorp', 'DesignStudio', 'StartupHub', 'InnovateLab', 'GlobalTech'];

export default function SocialProof() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const { t, dir } = useLanguage();

  const testimonials: Testimonial[] = testimonialMeta.map((m) => ({
    name: m.name,
    role: t(m.roleKey),
    company: m.company,
    image: m.image,
    text: t(m.textKey),
  }));

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  return (
    <section className="py-20 bg-gradient-to-b from-black to-smart-charcoal">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-6">{t('sp.title')}</h2>
          <p className="text-xl text-smart-silver/80">{t('sp.subtitle')}</p>
        </div>

        {/* Testimonials Carousel */}
        <div className="relative mb-16">
          <div className="overflow-hidden">
            <div
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(${dir === 'rtl' ? '' : '-'}${currentIndex * 100}%)` }}
            >
              {testimonials.map((testimonial, index) => (
                <div key={index} className="min-w-full px-4">
                  <div className="sw-card testimonial-card p-8 rounded-2xl relative z-10">
                    <div className="flex items-center mb-6">
                      <div className="relative w-16 h-16 rounded-full overflow-hidden mr-4 rtl:mr-0 rtl:ml-4 flex-shrink-0">
                        <Image
                          src={testimonial.image}
                          alt={testimonial.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <h4 className="font-semibold text-white">{testimonial.name}</h4>
                        <p className="text-sw-text-muted">{testimonial.role}, {testimonial.company}</p>
                      </div>
                    </div>
                    <p className="text-lg mb-4 text-sw-text-secondary">{testimonial.text}</p>
                    <div className="flex text-smart-amber">
                      ★★★★★
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation Buttons */}
          <button
            onClick={prevSlide}
            className="absolute left-0 top-1/2 -translate-y-1/2 bg-sw-teal/10 hover:bg-sw-teal/20 text-sw-teal dark:text-white p-3 rounded-full transition-colors z-10"
            aria-label="Previous testimonial"
          >
            <FaChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-0 top-1/2 -translate-y-1/2 bg-sw-teal/10 hover:bg-sw-teal/20 text-sw-teal dark:text-white p-3 rounded-full transition-colors z-10"
            aria-label="Next testimonial"
          >
            <FaChevronRight className="w-5 h-5" />
          </button>

          {/* Indicators */}
          <div className="flex justify-center gap-2 mt-6">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  index === currentIndex ? 'bg-smart-teal' : 'bg-gray-300 dark:bg-white/30'
                }`}
                aria-label={`Go to testimonial ${index + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Client Logos */}
        <div className="mt-16 text-center">
          <p className="text-smart-silver/60 mb-8">{t('sp.trustedBy')}</p>
          <div className="flex flex-wrap justify-center items-center gap-8 opacity-60">
            {clientLogos.map((logo, index) => (
              <div key={index} className="text-2xl font-bold">
                {logo}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

