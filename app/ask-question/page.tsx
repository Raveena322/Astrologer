"use client";

import { useState } from "react";
import { MessageSquare, Send } from "lucide-react";

export default function AskQuestionPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    question: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // TODO: Implement API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    setSubmitSuccess(true);
    setIsSubmitting(false);
    
    setTimeout(() => {
      setFormData({
        name: "",
        email: "",
        phone: "",
        question: "",
      });
      setSubmitSuccess(false);
    }, 3000);
  };

  if (submitSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="max-w-md w-full card text-center">
          <div className="text-6xl mb-4">✅</div>
          <h2 className="text-3xl font-bold mb-4 text-vedic-800">Question Submitted!</h2>
          <p className="text-gray-600 mb-6">
            Your question has been sent. Our Shastri will reply within 24 hours.
          </p>
          <p className="text-sm text-gray-500">
            You'll receive the answer via email/SMS.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">💬</div>
          <h1 className="text-4xl font-bold mb-4 font-serif text-vedic-800">
            Ask a Question
          </h1>
          <p className="text-xl text-gray-600">
            Quick consultation for your doubts - Get answers within 24 hours
          </p>
        </div>

        <div className="card mb-8 bg-gradient-to-r from-vedic-500 to-vedic-600 text-white p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold mb-2">Quick Consultation</h3>
              <p className="text-vedic-100">Fixed Price: ₹299</p>
            </div>
            <div className="text-4xl font-bold">₹299</div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="input-field"
                placeholder="Enter your name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number *
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                className="input-field"
                placeholder="+91 98765 43210"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="input-field"
                placeholder="your.email@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <MessageSquare className="w-4 h-4 inline mr-1" />
              Your Question *
            </label>
            <textarea
              name="question"
              value={formData.question}
              onChange={handleChange}
              required
              rows={8}
              className="input-field"
              placeholder="Ask your question about career, marriage, health, education, or any other concern..."
            />
            <p className="text-sm text-gray-500 mt-2">
              Be as detailed as possible for better guidance
            </p>
          </div>

          <div className="bg-vedic-50 p-4 rounded-lg">
            <h4 className="font-semibold mb-2 text-vedic-800">What happens next?</h4>
            <ul className="space-y-1 text-sm text-gray-700">
              <li>✓ Your question will be reviewed by our Shastri</li>
              <li>✓ You'll receive a detailed answer within 24 hours</li>
              <li>✓ Payment of ₹299 will be required before receiving the answer</li>
              <li>✓ Answer will be sent via email/SMS</li>
            </ul>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full text-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              "Submitting..."
            ) : (
              <>
                <Send className="w-5 h-5 inline mr-2" />
                Submit Question
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}




