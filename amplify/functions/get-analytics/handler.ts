import type { Schema } from "../../data/resource";

/**
 * Lambda handler for retrieving analytics data
 * Demonstrates a custom query that aggregates and processes data
 */
export const handler: Schema["getAnalytics"]["functionHandler"] = async (
  event
) => {
  const { startDate, endDate, metricType } = event.arguments;

  // Validate date range
  const start = new Date(startDate);
  const end = new Date(endDate);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return {
      metricType,
      value: 0,
      trend: "NEUTRAL",
      percentageChange: 0,
      dataPoints: [],
      generatedAt: new Date().toISOString(),
    };
  }

  if (start > end) {
    return {
      metricType,
      value: 0,
      trend: "NEUTRAL",
      percentageChange: 0,
      dataPoints: [],
      generatedAt: new Date().toISOString(),
    };
  }

  // Generate mock analytics data based on metric type
  const analyticsData = generateAnalyticsData(metricType, start, end);

  return {
    metricType,
    value: analyticsData.totalValue,
    trend: analyticsData.trend,
    percentageChange: analyticsData.percentageChange,
    dataPoints: analyticsData.dataPoints,
    generatedAt: new Date().toISOString(),
  };
};

type MetricType = "REVENUE" | "ORDERS" | "USERS" | "CONVERSION_RATE";
type TrendType = "UP" | "DOWN" | "NEUTRAL";

interface DataPoint {
  date: string;
  value: number;
}

interface AnalyticsResult {
  totalValue: number;
  trend: TrendType;
  percentageChange: number;
  dataPoints: DataPoint[];
}

function generateAnalyticsData(
  metricType: MetricType,
  startDate: Date,
  endDate: Date
): AnalyticsResult {
  const dataPoints: DataPoint[] = [];
  const daysDiff = Math.ceil(
    (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
  );
  const numPoints = Math.min(daysDiff, 30); // Max 30 data points

  // Base values for different metrics
  const baseValues: Record<MetricType, { base: number; variance: number }> = {
    REVENUE: { base: 10000, variance: 2000 },
    ORDERS: { base: 500, variance: 100 },
    USERS: { base: 200, variance: 50 },
    CONVERSION_RATE: { base: 3.5, variance: 0.5 },
  };

  const config = baseValues[metricType] || { base: 100, variance: 20 };

  let previousValue = config.base;
  let totalValue = 0;

  for (let i = 0; i < numPoints; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + Math.floor((i * daysDiff) / numPoints));

    // Generate realistic trending data with some randomness
    const trendFactor = 1 + (i / numPoints) * 0.1; // Slight upward trend
    const randomFactor =
      1 + (Math.random() - 0.5) * (config.variance / config.base);
    const value = Math.round(config.base * trendFactor * randomFactor * 100) / 100;

    dataPoints.push({
      date: date.toISOString().split("T")[0],
      value,
    });

    totalValue += value;
    previousValue = value;
  }

  // Calculate trend
  const firstHalfAvg =
    dataPoints
      .slice(0, Math.floor(numPoints / 2))
      .reduce((sum, p) => sum + p.value, 0) /
    Math.floor(numPoints / 2);
  const secondHalfAvg =
    dataPoints
      .slice(Math.floor(numPoints / 2))
      .reduce((sum, p) => sum + p.value, 0) /
    (numPoints - Math.floor(numPoints / 2));

  const percentageChange =
    firstHalfAvg > 0
      ? Math.round(((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 10000) / 100
      : 0;

  let trend: TrendType = "NEUTRAL";
  if (percentageChange > 2) trend = "UP";
  if (percentageChange < -2) trend = "DOWN";

  return {
    totalValue: Math.round(totalValue * 100) / 100,
    trend,
    percentageChange,
    dataPoints,
  };
}
