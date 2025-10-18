import { TrendingUp, TrendingDown, Minus, Activity } from 'lucide-react';
import { PredictionResult } from '../services/predictionService';

interface PredictionCardProps {
  prediction: PredictionResult;
  currentPrice: number;
}

export function PredictionCard({ prediction }: PredictionCardProps) {
  const getTrendIcon = () => {
    switch (prediction.trend) {
      case 'bullish':
        return <TrendingUp className="w-8 h-8 text-green-500" />;
      case 'bearish':
        return <TrendingDown className="w-8 h-8 text-red-500" />;
      default:
        return <Minus className="w-8 h-8 text-gray-500" />;
    }
  };

  const getTrendColor = () => {
    switch (prediction.trend) {
      case 'bullish':
        return 'text-green-600';
      case 'bearish':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getConfidenceColor = () => {
    if (prediction.confidenceScore >= 70) return 'bg-green-500';
    if (prediction.confidenceScore >= 50) return 'bg-yellow-500';
    return 'bg-orange-500';
  };

  return (
    <div className="bg-white rounded-lg p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Trend Prediction</h3>
        {getTrendIcon()}
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Trend Direction</span>
            <span className={`text-lg font-bold uppercase ${getTrendColor()}`}>
              {prediction.trend}
            </span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Confidence Score</span>
            <span className="text-lg font-bold text-gray-800">
              {prediction.confidenceScore}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full ${getConfidenceColor()} transition-all duration-500`}
              style={{ width: `${prediction.confidenceScore}%` }}
            />
          </div>
        </div>

        <div className="pt-4 border-t border-gray-200">
          <div className="flex items-center gap-2 mb-3">
            <Activity className="w-5 h-5 text-gray-600" />
            <span className="text-sm font-semibold text-gray-700">Expected Range</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-red-50 rounded-lg p-3">
              <div className="text-xs text-red-600 mb-1">Low</div>
              <div className="text-lg font-bold text-red-700">
                ${prediction.expectedRange.low.toFixed(2)}
              </div>
            </div>
            <div className="bg-green-50 rounded-lg p-3">
              <div className="text-xs text-green-600 mb-1">High</div>
              <div className="text-lg font-bold text-green-700">
                ${prediction.expectedRange.high.toFixed(2)}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-200 space-y-2">
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Analysis</h4>
          <div className="text-xs text-gray-600 space-y-1">
            <p>• {prediction.analysis.momentum}</p>
            <p>• {prediction.analysis.volatility}</p>
            <p>• {prediction.analysis.trend}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
