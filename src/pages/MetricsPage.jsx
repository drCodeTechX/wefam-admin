import { useState, useEffect } from 'react';
import { analyticsAPI } from '../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Calendar, TrendingUp, AlertCircle } from 'lucide-react';

export default function MetricsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMetrics();
  }, []);

  const loadMetrics = async () => {
    try {
      const response = await analyticsAPI.getMetricsOverview();
      setData(response.data);
    } catch (error) {
      console.error('Load metrics error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="text-center text-gray-500">Loading metrics...</div>
      </div>
    );
  }

  const { weeklyHighDay, bestFamily, missingUploads } = data || {};

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Attendance Metrics</h1>
        <p className="text-gray-500 mt-2">Highlights and issues from the last week</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Weekly High Attendance Day */}
        <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-blue-600 flex items-center gap-2">
              <Calendar className="w-4 h-4" /> Weekly High Attendance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {weeklyHighDay?.dayOfWeek || 'N/A'}
            </div>
            <div className="text-sm text-gray-500 mt-1">
              {weeklyHighDay?.date} • <span className="font-semibold text-blue-600">{weeklyHighDay?.count} Attendees</span>
            </div>
          </CardContent>
        </Card>

        {/* Best Family Attendance */}
        <Card className="bg-gradient-to-br from-green-50 to-white border-green-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-600 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" /> Best Attendance (Last Week)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {bestFamily?.name || 'N/A'}
            </div>
            <div className="text-sm text-gray-500 mt-1">
              Attendance Rate: <span className="font-semibold text-green-600">{bestFamily?.rate}%</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Attendance Upload Metrics */}
      <Card className="border-red-100">
        <CardHeader className="bg-red-50/50 border-b border-red-50">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <CardTitle className="text-red-900">Missing Attendance Uploads</CardTitle>
          </div>
          <p className="text-sm text-red-600 mt-1">Families who have not uploaded attendance for specific days in the last week.</p>
        </CardHeader>
        <CardContent className="p-0">
          {missingUploads && missingUploads.length === 0 ? (
            <div className="p-8 text-center text-green-600 font-medium">
              All families have uploaded attendance for the last week! 🎉
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {missingUploads?.map((item, i) => (
                <div key={i} className="p-4 hover:bg-gray-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <span className="font-medium text-gray-900">{item.familyName}</span>
                  <div className="flex flex-wrap gap-2 justify-end">
                    {item.missingDates.map((date) => (
                      <span key={date} className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded font-medium">
                        {date}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
