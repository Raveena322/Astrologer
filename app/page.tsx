"use client";

import Link from "next/link";
import { Flame, Sparkles, Briefcase, Heart, BookOpen, Shield, CheckCircle, Mail, Star } from "lucide-react";
import { useEffect, useState } from "react";
import GitaQuotes from "@/components/GitaQuotes";

export default function Home() {
  const [ratingStats, setRatingStats] = useState<{ average: number; total: number } | null>(null);

  useEffect(() => {
    // Fetch rating stats
    fetch("/api/reviews")
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data) {
          setRatingStats({
            average: data.data.averageRating || 0,
            total: data.data.totalReviews || 0,
          });
        }
      })
      .catch(err => console.error("Error fetching ratings:", err));
  }, []);
  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative py-20 px-4 bg-gradient-to-br from-vedic-600 via-vedic-700 to-vedic-800 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-yellow-300 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-orange-300 rounded-full blur-3xl"></div>
        </div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center">
            <h1 className="text-5xl md:text-7xl font-bold mb-6 font-serif">
              Book Authentic Vedic Rituals
              <br />
              <span className="text-yellow-300">& Astrology Guidance</span>
            </h1>
            <p className="text-xl md:text-2xl mb-4 text-vedic-100 max-w-3xl mx-auto">
              Connect with experienced Shastri for Havan, Pooja, Katha, and personalized astrology consultations
            </p>
            {ratingStats && ratingStats.total > 0 && (
              <div className="flex items-center justify-center gap-2 mb-8">
                <div className="flex items-center gap-1 bg-yellow-400/20 px-4 py-2 rounded-full">
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  <span className="font-bold text-yellow-300">{ratingStats.average.toFixed(1)}</span>
                </div>
                <span className="text-vedic-200">
                  from {ratingStats.total}+ devotees
                </span>
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/booking" className="btn-primary text-lg">
                Book Pooja
              </Link>
              <Link href="/ask-question" className="btn-secondary text-lg bg-white text-vedic-600">
                Ask a Question
              </Link>
            </div>
          </div>
        </div>
      </section>

      <GitaQuotes />

      {/* Shastri Intro Section */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="flex-shrink-0">
              <div className="w-48 h-48 rounded-full bg-gradient-to-br from-vedic-400 to-vedic-600 flex items-center justify-center text-white text-6xl font-serif shadow-xl">
                शास्त्री
              </div>
            </div>
            <div className="flex-1">
              <h2 className="text-4xl font-bold mb-4 font-serif text-vedic-800">About Our Shastri</h2>
              <p className="text-lg text-gray-700 mb-4">
                With over <strong className="text-vedic-600">25+ years</strong> of experience in Vedic rituals and astrology, 
                our Shastri brings authentic knowledge passed down through generations.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-vedic-600">25+</div>
                  <div className="text-sm text-gray-600">Years Experience</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-vedic-600">1000+</div>
                  <div className="text-sm text-gray-600">Happy Clients</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-vedic-600">500+</div>
                  <div className="text-sm text-gray-600">Rituals Performed</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-vedic-600">24/7</div>
                  <div className="text-sm text-gray-600">Available</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-16 px-4 bg-gradient-to-b from-white to-amber-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 font-serif text-vedic-800">
              Our Services
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Authentic Vedic rituals and expert guidance for all aspects of life
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Link href="/services#havan" className="card group hover:border-vedic-500 border-2 border-transparent">
              <div className="text-5xl mb-4 text-center">🔥</div>
              <h3 className="text-2xl font-bold mb-3 text-vedic-800 group-hover:text-vedic-600">Havan & Pooja</h3>
              <p className="text-gray-600 mb-4">
                Traditional fire rituals for purification, prosperity, and spiritual growth
              </p>
              <div className="text-vedic-600 font-semibold">Learn More →</div>
            </Link>

            <Link href="/services#astrology" className="card group hover:border-vedic-500 border-2 border-transparent">
              <div className="text-5xl mb-4 text-center">🪐</div>
              <h3 className="text-2xl font-bold mb-3 text-vedic-800 group-hover:text-vedic-600">Astrology Consultation</h3>
              <p className="text-gray-600 mb-4">
                Expert guidance based on your birth chart and planetary positions
              </p>
              <div className="text-vedic-600 font-semibold">Learn More →</div>
            </Link>

            <Link href="/services#career" className="card group hover:border-vedic-500 border-2 border-transparent">
              <div className="text-5xl mb-4 text-center">💼</div>
              <h3 className="text-2xl font-bold mb-3 text-vedic-800 group-hover:text-vedic-600">Career Guidance</h3>
              <p className="text-gray-600 mb-4">
                Discover your ideal career path and overcome professional challenges
              </p>
              <div className="text-vedic-600 font-semibold">Learn More →</div>
            </Link>

            <Link href="/services#marriage" className="card group hover:border-vedic-500 border-2 border-transparent">
              <div className="text-5xl mb-4 text-center">💍</div>
              <h3 className="text-2xl font-bold mb-3 text-vedic-800 group-hover:text-vedic-600">Marriage Matching</h3>
              <p className="text-gray-600 mb-4">
                Kundli matching and compatibility analysis for harmonious relationships
              </p>
              <div className="text-vedic-600 font-semibold">Learn More →</div>
            </Link>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4 font-serif text-vedic-800">
              Why Trust Us?
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-vedic-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-vedic-600" />
              </div>
              <h3 className="text-xl font-bold mb-2">Verified Shastri</h3>
              <p className="text-gray-600">
                Identity verified with years of authentic Vedic lineage and experience
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-vedic-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-vedic-600" />
              </div>
              <h3 className="text-xl font-bold mb-2">Secure Payments</h3>
              <p className="text-gray-600">
                100% secure payment gateway. Money held securely and released only after confirmation
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-vedic-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-vedic-600" />
              </div>
              <h3 className="text-xl font-bold mb-2">Authentic Rituals</h3>
              <p className="text-gray-600">
                Traditional methods passed down through generations, performed with devotion
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 bg-gradient-to-r from-vedic-600 to-vedic-700 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-4 font-serif">
            Ready to Begin Your Spiritual Journey?
          </h2>
          <p className="text-xl mb-8 text-vedic-100">
            Book your consultation or ritual today and experience the power of authentic Vedic wisdom
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/booking" 
              className="inline-block bg-white text-vedic-600 px-8 py-4 rounded-lg font-bold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 hover:bg-vedic-50"
            >
              Book Now
            </Link>
            <Link 
              href="/services" 
              className="inline-block border-2 border-white text-white px-8 py-4 rounded-lg font-bold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 hover:bg-white hover:text-vedic-600"
            >
              View All Services
            </Link>
            <a 
              href="mailto:contact@vedicrituals.com" 
              className="inline-flex items-center justify-center gap-2 bg-vedic-500 text-white px-8 py-4 rounded-lg font-bold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 hover:bg-vedic-400 border-2 border-white"
            >
              <Mail className="w-5 h-5" />
              Email Us
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}




