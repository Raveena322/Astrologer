import Link from "next/link";
import { Phone, Mail, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-vedic-900 text-white py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-2xl font-bold mb-4 font-serif">🕉️ Vedic Rituals</h3>
            <p className="text-vedic-200">
              Authentic Vedic rituals and astrology guidance for your spiritual journey.
            </p>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-vedic-200">
              <li>
                <Link href="/" className="hover:text-white transition">Home</Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-white transition">Services</Link>
              </li>
              <li>
                <Link href="/booking" className="hover:text-white transition">Book Pooja</Link>
              </li>
              <li>
                <Link href="/ask-question" className="hover:text-white transition">Ask Question</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">Support</h4>
            <ul className="space-y-2 text-vedic-200">
              <li>
                <Link href="/trust" className="hover:text-white transition">Trust & Security</Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-white transition">My Dashboard</Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white transition">Admin Portal</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">Contact</h4>
            <ul className="space-y-3 text-vedic-200">
              <li className="flex items-center space-x-2">
                <Phone className="w-5 h-5" />
                <span>8307002049</span>
              </li>
              <li className="flex items-center space-x-2">
                <Mail className="w-5 h-5" />
                <span>contact@vedicrituals.com</span>
              </li>
              <li className="flex items-center space-x-2">
                <MapPin className="w-5 h-5" />
                <span>Haryana</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-vedic-800 mt-8 pt-8 text-center text-vedic-300">
          <p>&copy; {new Date().getFullYear()} Vedic Rituals. Raveena Choudhary - All rights reserved.</p>
          <p className="mt-2 text-sm">100% Secure Payments | SSL Encrypted 🔒</p>
        </div>
      </div>
    </footer>
  );
}




