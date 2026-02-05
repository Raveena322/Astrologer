import { Shield, CheckCircle, Lock, Award, Users, Clock, Mail, Phone } from "lucide-react";

export default function TrustPage() {
  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4 font-serif text-vedic-800">
            Trust & Security
          </h1>
          <p className="text-xl text-gray-600">
            Your trust is our foundation. Here's why you can rely on us.
          </p>
        </div>

        {/* Trust Badges */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="card text-center">
            <div className="w-16 h-16 bg-vedic-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-vedic-600" />
            </div>
            <h3 className="text-xl font-bold mb-2">Verified Shastri</h3>
            <p className="text-gray-600">
              Identity verified with authentic Vedic lineage and years of experience
            </p>
          </div>

          <div className="card text-center">
            <div className="w-16 h-16 bg-vedic-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-vedic-600" />
            </div>
            <h3 className="text-xl font-bold mb-2">100% Secure Payments</h3>
            <p className="text-gray-600">
              SSL encrypted transactions. Money held securely and released only after confirmation
            </p>
          </div>

          <div className="card text-center">
            <div className="w-16 h-16 bg-vedic-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Award className="w-8 h-8 text-vedic-600" />
            </div>
            <h3 className="text-xl font-bold mb-2">Authentic Rituals</h3>
            <p className="text-gray-600">
              Traditional methods passed down through generations, performed with devotion
            </p>
          </div>
        </div>

        {/* Detailed Trust Information */}
        <div className="space-y-8">
          <div className="card">
            <h2 className="text-2xl font-bold mb-4 text-vedic-800 flex items-center">
              <CheckCircle className="w-6 h-6 mr-2 text-vedic-600" />
              Identity Verification
            </h2>
            <ul className="space-y-2 text-gray-700">
              <li className="flex items-start">
                <span className="text-vedic-600 mr-2">✓</span>
                <span>Shastri identity verified with government-issued ID</span>
              </li>
              <li className="flex items-start">
                <span className="text-vedic-600 mr-2">✓</span>
                <span>25+ years of documented experience in Vedic rituals</span>
              </li>
              <li className="flex items-start">
                <span className="text-vedic-600 mr-2">✓</span>
                <span>Authentic Vedic lineage and traditional training</span>
              </li>
              <li className="flex items-start">
                <span className="text-vedic-600 mr-2">✓</span>
                <span>Certified from recognized Vedic institutions</span>
              </li>
            </ul>
          </div>

          <div className="card">
            <h2 className="text-2xl font-bold mb-4 text-vedic-800 flex items-center">
              <Lock className="w-6 h-6 mr-2 text-vedic-600" />
              Payment Security
            </h2>
            <div className="space-y-4">
              <p className="text-gray-700">
                We use <strong>Razorpay</strong>, India's most trusted payment gateway, for all transactions.
              </p>
              <ul className="space-y-2 text-gray-700">
                <li className="flex items-start">
                  <span className="text-vedic-600 mr-2">✓</span>
                  <span>SSL encrypted connections (HTTPS) for all transactions</span>
                </li>
                <li className="flex items-start">
                  <span className="text-vedic-600 mr-2">✓</span>
                  <span>PCI DSS compliant payment processing</span>
                </li>
                <li className="flex items-start">
                  <span className="text-vedic-600 mr-2">✓</span>
                  <span>Money held securely in escrow until service completion</span>
                </li>
                <li className="flex items-start">
                  <span className="text-vedic-600 mr-2">✓</span>
                  <span>Multiple payment options: UPI, Cards, NetBanking, Wallets</span>
                </li>
                <li className="flex items-start">
                  <span className="text-vedic-600 mr-2">✓</span>
                  <span>100% refund policy if service is not delivered as promised</span>
                </li>
              </ul>
              <div className="bg-vedic-50 p-4 rounded-lg mt-4">
                <p className="text-sm text-gray-700">
                  <strong>Note:</strong> Your payment is securely held and will only be released to the Shastri 
                  after you confirm the service completion. If you're not satisfied, you can request a full refund.
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="text-2xl font-bold mb-4 text-vedic-800 flex items-center">
              <Users className="w-6 h-6 mr-2 text-vedic-600" />
              Refund & Cancellation Policy
            </h2>
            <div className="space-y-4 text-gray-700">
              <div>
                <h3 className="font-semibold mb-2">Cancellation Policy:</h3>
                <ul className="space-y-1 ml-4">
                  <li>• Free cancellation up to 24 hours before the scheduled service</li>
                  <li>• 50% refund for cancellations within 24 hours</li>
                  <li>• No refund for no-shows or same-day cancellations</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Refund Policy:</h3>
                <ul className="space-y-1 ml-4">
                  <li>• Full refund if service is not delivered as promised</li>
                  <li>• Refund processed within 5-7 business days</li>
                  <li>• Refunds will be credited to the original payment method</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="text-2xl font-bold mb-4 text-vedic-800 flex items-center">
              <Clock className="w-6 h-6 mr-2 text-vedic-600" />
              Service Guarantee
            </h2>
            <ul className="space-y-2 text-gray-700">
              <li className="flex items-start">
                <span className="text-vedic-600 mr-2">✓</span>
                <span>Response within 24 hours for all booking requests</span>
              </li>
              <li className="flex items-start">
                <span className="text-vedic-600 mr-2">✓</span>
                <span>Authentic Vedic rituals performed as per traditional methods</span>
              </li>
              <li className="flex items-start">
                <span className="text-vedic-600 mr-2">✓</span>
                <span>Digital certificate provided for all rituals</span>
              </li>
              <li className="flex items-start">
                <span className="text-vedic-600 mr-2">✓</span>
                <span>Follow-up support available after service completion</span>
              </li>
            </ul>
          </div>

          <div className="bg-gradient-to-r from-vedic-500 to-vedic-600 rounded-xl p-8 text-white text-center">
            <h2 className="text-3xl font-bold mb-4 font-serif">Have Questions?</h2>
            <p className="text-xl mb-6 text-vedic-100">
              Contact us anytime - we're here to help
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a 
                href="tel:8307002049" 
                className="inline-flex items-center justify-center gap-2 bg-white text-vedic-600 px-8 py-4 rounded-lg font-bold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 hover:bg-vedic-50"
              >
                <Phone className="w-5 h-5" />
                Call: 8307002049
              </a>
              <a 
                href="mailto:contact@vedicrituals.com" 
                className="inline-flex items-center justify-center gap-2 bg-yellow-400 text-vedic-800 px-8 py-4 rounded-lg font-bold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 hover:bg-yellow-300 border-2 border-yellow-500"
              >
                <Mail className="w-5 h-5" />
                Email Us
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}




