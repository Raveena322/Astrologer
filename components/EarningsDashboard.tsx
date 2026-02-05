"use client";

import { useState, useEffect } from "react";
import { 
  LineChart as RechartsLineChart, 
  Line as RechartsLine,
  BarChart as RechartsBarChart,
  Bar as RechartsBar,
  PieChart as RechartsPieChart,
  Pie as RechartsPie,
  XAxis as RechartsXAxis,
  YAxis as RechartsYAxis,
  CartesianGrid as RechartsCartesianGrid,
  Tooltip as RechartsTooltip,
  Legend as RechartsLegend,
  ResponsiveContainer as RechartsResponsiveContainer,
  Cell
} from "recharts";
import { TrendingUp, DollarSign, Calendar, Star, Loader } from "lucide-react";
import { useToastContext } from "@/components/ToastProvider";

const COLORS = ['#FF8C00', '#FFA500', '#FFB347', '#FFD700', '#FFE4B5', '#FFF8DC'];

export default function EarningsDashboard() {
  const [period, setPeriod] = useState<"day" | "week" | "month" | "year">("month");
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const toast = useToastContext();

  useEffect(() => {
    loadEarnings();
  }, [period]);

  const loadEarnings = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/earnings?period=${period}`);
      const result = await response.json();

      if (result.success) {
        setData(result.data);
      } else {
        toast.error(result.error || "Failed to load earnings");
      }
    } catch (error: any) {
      console.error("Error loading earnings:", error);
      toast.error("Failed to load earnings. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="card text-center py-12">
        <Loader className="w-8 h-8 animate-spin mx-auto mb-4 text-vedic-600" />
        <p className="text-gray-600">Loading earnings data...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="card text-center py-12">
        <p className="text-gray-600">No earnings data available</p>
      </div>
    );
  }

  const { summary, dailyEarnings, monthlyEarnings, serviceBreakdown } = data;

  return (
    <div className="space-y-6">
      {/* Period Selector */}
      <div className="flex gap-2 justify-end">
        {(["day", "week", "month", "year"] as const).map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              period === p
                ? "bg-vedic-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {p.charAt(0).toUpperCase() + p.slice(1)}
          </button>
        ))}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Earnings</p>
              <p className="text-2xl font-bold text-green-700">
                ₹{summary.totalEarnings.toLocaleString()}
              </p>
            </div>
            <DollarSign className="w-10 h-10 text-green-600" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Bookings</p>
              <p className="text-2xl font-bold text-blue-700">
                {summary.totalBookings}
              </p>
            </div>
            <Calendar className="w-10 h-10 text-blue-600" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Completed</p>
              <p className="text-2xl font-bold text-purple-700">
                {summary.completedBookings}
              </p>
            </div>
            <TrendingUp className="w-10 h-10 text-purple-600" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Average Rating</p>
              <p className="text-2xl font-bold text-yellow-700">
                ⭐ {summary.averageRating.toFixed(1)}
              </p>
              <p className="text-xs text-gray-600 mt-1">
                {summary.totalReviews} reviews
              </p>
            </div>
            <Star className="w-10 h-10 text-yellow-600" />
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Earnings Line Chart */}
        <div className="card">
          <h3 className="text-lg font-bold text-vedic-800 mb-4">Daily Earnings (Last 30 Days)</h3>
          <RechartsResponsiveContainer width="100%" height={300}>
            <RechartsLineChart data={dailyEarnings}>
              <RechartsCartesianGrid strokeDasharray="3 3" />
              <RechartsXAxis 
                dataKey="date" 
                tickFormatter={(value) => new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
              />
              <RechartsYAxis />
              <RechartsTooltip 
                formatter={(value: number) => `₹${value.toLocaleString()}`}
                labelFormatter={(value) => new Date(value).toLocaleDateString('en-IN')}
              />
              <RechartsLegend />
              <RechartsLine 
                type="monotone" 
                dataKey="earnings" 
                stroke="#FF8C00" 
                strokeWidth={2}
                name="Earnings"
              />
            </RechartsLineChart>
          </RechartsResponsiveContainer>
        </div>

        {/* Monthly Earnings Bar Chart */}
        <div className="card">
          <h3 className="text-lg font-bold text-vedic-800 mb-4">Monthly Earnings (Last 12 Months)</h3>
          <RechartsResponsiveContainer width="100%" height={300}>
            <RechartsBarChart data={monthlyEarnings}>
              <RechartsCartesianGrid strokeDasharray="3 3" />
              <RechartsXAxis dataKey="month" />
              <RechartsYAxis />
              <RechartsTooltip 
                formatter={(value: number) => `₹${value.toLocaleString()}`}
              />
              <RechartsLegend />
              <RechartsBar dataKey="earnings" fill="#FF8C00" name="Earnings" />
            </RechartsBarChart>
          </RechartsResponsiveContainer>
        </div>
      </div>

      {/* Service Breakdown Pie Chart */}
      <div className="card">
        <h3 className="text-lg font-bold text-vedic-800 mb-4">Earnings by Service Type</h3>
        <RechartsResponsiveContainer width="100%" height={300}>
          <RechartsPieChart>
            <RechartsPie
              data={serviceBreakdown}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ service, earnings }) => `${service}: ₹${earnings.toLocaleString()}`}
              outerRadius={100}
              fill="#8884d8"
              dataKey="earnings"
              nameKey="service"
            >
              {serviceBreakdown.map((entry: any, index: number) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </RechartsPie>
            <RechartsTooltip formatter={(value: number) => `₹${value.toLocaleString()}`} />
            <RechartsLegend />
          </RechartsPieChart>
        </RechartsResponsiveContainer>
      </div>
    </div>
  );
}

