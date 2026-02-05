import Link from "next/link";
import { Clock, MapPin, IndianRupee, Calendar } from "lucide-react";

const services = [
  {
    id: "havan",
    name: "Havan & Pooja",
    icon: "🔥",
    description: "Traditional fire rituals for purification, prosperity, and spiritual growth. Performed with authentic Vedic mantras and offerings.",
    duration: "1-2 hours",
    mode: "On-location / Online",
    price: 2999,
    features: [
      "Authentic Vedic mantras",
      "Sacred fire ceremony",
      "Prasad distribution",
      "Digital certificate"
    ]
  },
  {
    id: "astrology",
    name: "Astrology Consultation",
    icon: "🪐",
    description: "Comprehensive birth chart analysis and planetary guidance for all aspects of life.",
    duration: "30-45 mins",
    mode: "Online / Phone",
    price: 999,
    features: [
      "Birth chart analysis",
      "Planetary positions",
      "Dasha predictions",
      "Remedial suggestions"
    ]
  },
  {
    id: "career",
    name: "Career Guidance",
    icon: "💼",
    description: "Discover your ideal career path based on your birth chart and overcome professional challenges.",
    duration: "30 mins",
    mode: "Online",
    price: 499,
    features: [
      "Career path analysis",
      "Best timing for changes",
      "Remedies for success",
      "Written report"
    ]
  },
  {
    id: "marriage",
    name: "Marriage Matching",
    icon: "💍",
    description: "Kundli matching and compatibility analysis for harmonious relationships and successful marriages.",
    duration: "45 mins",
    mode: "Online",
    price: 1499,
    features: [
      "Kundli matching (Guna Milan)",
      "Compatibility analysis",
      "Mangal Dosha check",
      "Detailed report"
    ]
  },
  {
    id: "health",
    name: "Health Consultation",
    icon: "🌿",
    description: "Astrological insights into health issues and remedies for physical and mental well-being.",
    duration: "30 mins",
    mode: "Online",
    price: 499,
    features: [
      "Health chart analysis",
      "Remedial measures",
      "Dietary suggestions",
      "Gemstone recommendations"
    ]
  },
  {
    id: "education",
    name: "Education Guidance",
    icon: "📚",
    description: "Find the best educational path and timing for academic success based on your horoscope.",
    duration: "30 mins",
    mode: "Online",
    price: 499,
    features: [
      "Education chart analysis",
      "Best subjects/courses",
      "Exam timing guidance",
      "Success remedies"
    ]
  },
];

export default function ServicesPage() {
  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4 font-serif text-vedic-800">
            Our Services
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Authentic Vedic rituals and expert guidance for all aspects of your life
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service) => (
            <div key={service.id} className="card hover:border-vedic-500 border-2 border-transparent">
              <div className="text-6xl mb-4 text-center">{service.icon}</div>
              <h2 className="text-2xl font-bold mb-3 text-vedic-800">{service.name}</h2>
              <p className="text-gray-600 mb-4">{service.description}</p>
              
              <div className="space-y-2 mb-6">
                <div className="flex items-center text-gray-700">
                  <Clock className="w-5 h-5 mr-2 text-vedic-600" />
                  <span>{service.duration}</span>
                </div>
                <div className="flex items-center text-gray-700">
                  <MapPin className="w-5 h-5 mr-2 text-vedic-600" />
                  <span>{service.mode}</span>
                </div>
                <div className="flex items-center text-gray-700">
                  <IndianRupee className="w-5 h-5 mr-2 text-vedic-600" />
                  <span className="text-2xl font-bold text-vedic-600">₹{service.price.toLocaleString()}</span>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="font-semibold mb-2 text-vedic-800">Includes:</h3>
                <ul className="space-y-1">
                  {service.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center text-sm text-gray-600">
                      <span className="text-vedic-600 mr-2">✓</span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={`/booking?service=${service.id}`}
                className="btn-primary w-full text-center block"
              >
                Request Booking
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-16 bg-gradient-to-r from-vedic-500 to-vedic-600 rounded-xl p-8 text-white text-center">
          <h2 className="text-3xl font-bold mb-4 font-serif">Need Custom Service?</h2>
          <p className="text-xl mb-6 text-vedic-100">
            Contact us for special rituals, festival packages, or personalized consultations
          </p>
          <Link href="/ask-question" className="btn-secondary bg-white text-vedic-600 hover:bg-vedic-50">
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}




