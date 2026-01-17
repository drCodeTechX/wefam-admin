import { useState, useEffect } from 'react';
import { familyAPI, analyticsAPI } from '../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function DailyAttendancePage() {
    const [families, setFamilies] = useState([]);
    const [selectedFamily, setSelectedFamily] = useState('');
    const [selectedDate, setSelectedDate] = useState('');
    const [range, setRange] = useState('week'); // 'week' or 'month'

    const [chartData, setChartData] = useState([]);
    const [attendanceList, setAttendanceList] = useState(null);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadFamilies();
        // Load initial chart for all families (last week default)
        loadChartData();
    }, []);

    // Reload chart when family or range changes (if date is NOT selected)
    useEffect(() => {
        if (!selectedDate) {
            loadChartData();
        }
    }, [selectedFamily, range]);

    // Reload list when date or family changes (if date IS selected)
    useEffect(() => {
        if (selectedDate && selectedFamily) {
            loadAttendanceList();
        } else if (selectedDate && !selectedFamily) {
            // Requirement: "if I select spsecific daya, it should just show who was there and who was not"
            // But usually 'who' implies list of names. Without family selected, that's ALL families?
            // That's a huge list. But I'll filter logic: if Date is set, show list. 
            // If family not set, listing ALL might be heavy but let's assume we show it or warn.
            // User requirement: "if I select spsecific daya, it should just show who was there and who was not"
            // I'll assume they want to see attendance list for that day.
            // My backend `getFamilyAttendance` required familyId? No, I need to check. 
            // `getFamilyAttendance` required familyId.
            // If I want global attendance list, I might need loop or update backend.
            // For now, I'll restrict Date selection to when Family is selected OR handle it in UI.
            // Re-reading dashboard logic: I implemented `getFamilyAttendance` which REQUIRED familyId.
            // So "Date Only" search might fail with current backend. 
            // User said: "if I select spsecific daya, it should just show who was there and who was not"
            // I'll assume this implies for the *selected family*.
            // If no family selected... "if I select family without date... if I haven't selected family just show area graph"
            // So Date selection likely implies Family is selected? Or maybe they want global list?
            // I'll disable Date picker if no Family selected to keep it safe for now, or clear Date if Family cleared.
        } else {
            setAttendanceList(null);
        }
    }, [selectedDate, selectedFamily]);

    const loadFamilies = async () => {
        try {
            const response = await familyAPI.getAll();
            setFamilies(response.data);
        } catch (err) {
            console.error('Failed to load families:', err);
        }
    };

    const loadChartData = async () => {
        setLoading(true);
        try {
            // familyId optional. range default week.
            const response = await analyticsAPI.getDailyAttendance(selectedFamily || null, range);
            setChartData(response.data);
        } catch (err) {
            console.error('Failed to load chart:', err);
            // setError('Failed to load chart data');
        } finally {
            setLoading(false);
        }
    };

    const loadAttendanceList = async () => {
        if (!selectedFamily || !selectedDate) return;

        setLoading(true);
        try {
            // Reuse logic from old Dashboard refactor (getFamilyAttendance)
            // We need to fetch family details to map names because getFamilyAttendance returns raw records.
            const [attendanceRes, familyRes] = await Promise.all([
                familyAPI.getFamilyAttendance(selectedFamily, selectedDate),
                familyAPI.getById(selectedFamily)
            ]);

            const { family, children } = familyRes.data;
            const attendance = attendanceRes.data;

            const mapped = attendance.map(record => {
                let name = 'Unknown';
                if (record.memberType === 'PARENT') {
                    const p = family.parents.find(parent =>
                        (parent._id && parent._id === record.memberId) || parent.name === record.memberId
                    );
                    if (p) name = p.name;
                } else {
                    const c = children.find(child => child._id === record.memberId);
                    if (c) name = c.name;
                }
                return { ...record, name };
            });

            setAttendanceList(mapped);
        } catch (err) {
            console.error('Failed to load list:', err);
            setError('Failed to load attendance list');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Daily Attendance</h1>
                <p className="text-gray-500 mt-2">Monitor daily attendance trends and details.</p>
            </div>

            <div className="flex flex-col md:flex-row gap-4 items-end bg-white p-4 rounded-lg shadow-sm">
                <div className="flex-1 w-full">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Family</label>
                    <select
                        className="w-full rounded-md border border-gray-300 p-2"
                        value={selectedFamily}
                        onChange={(e) => {
                            setSelectedFamily(e.target.value);
                            // If we switch families, we might keep date or clear it? 
                            // Usually safer to keep.
                        }}
                    >
                        <option value="">-- All Families --</option>
                        {families.map((f) => (
                            <option key={f._id} value={f._id}>{f.familyName}</option>
                        ))}
                    </select>
                </div>

                <div className="flex-1 w-full">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date (Optional)</label>
                    <input
                        type="date"
                        className="w-full rounded-md border border-gray-300 p-2"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        disabled={!selectedFamily} // Disable if no family selected to avoid complex global list logic for now
                        title={!selectedFamily ? "Select a family to view specific daily list" : ""}
                    />
                </div>

                {selectedFamily && !selectedDate && (
                    <div className="flex-none">
                        <div className="flex bg-gray-100 rounded-md p-1">
                            <button
                                className={`px-3 py-1 text-sm rounded-sm ${range === 'week' ? 'bg-white shadow text-primary font-medium' : 'text-gray-500'}`}
                                onClick={() => setRange('week')}
                            >
                                Last Week
                            </button>
                            <button
                                className={`px-3 py-1 text-sm rounded-sm ${range === 'month' ? 'bg-white shadow text-primary font-medium' : 'text-gray-500'}`}
                                onClick={() => setRange('month')}
                            >
                                Last Month
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Chart Section - Show if NO date selected */}
            {!selectedDate && (
                <Card>
                    <CardHeader>
                        <CardTitle>
                            {selectedFamily
                                ? `Attendance Trend (${range === 'week' ? 'Last Week' : 'Last Month'})`
                                : 'Global Attendance Trend (Last Week)'}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[400px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chartData}>
                                    <defs>
                                        <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#0a7ea4" stopOpacity={0.8} />
                                            <stop offset="95%" stopColor="#0a7ea4" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis
                                        dataKey="date"
                                        tickFormatter={(str) => {
                                            const d = new Date(str);
                                            return `${d.getMonth() + 1}/${d.getDate()}`;
                                        }}
                                    />
                                    <YAxis allowDecimals={false} />
                                    <Tooltip
                                        labelFormatter={(label) => new Date(label).toLocaleDateString()}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="count"
                                        stroke="#0a7ea4"
                                        fillOpacity={1}
                                        fill="url(#colorCount)"
                                        name="Present"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* List Section - Show if Date IS selected */}
            {selectedDate && attendanceList && (
                <Card>
                    <CardHeader>
                        <CardTitle>Attendance List - {selectedDate}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {attendanceList.length === 0 ? (
                            <p className="text-gray-500 text-center py-4">No records found.</p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-gray-200">
                                            <th className="py-2">Name</th>
                                            <th className="py-2">Type</th>
                                            <th className="py-2">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {attendanceList.map((record, i) => (
                                            <tr key={i} className="border-b border-gray-100 last:border-0">
                                                <td className="py-2 font-medium">{record.name}</td>
                                                <td className="py-2 text-sm text-gray-500">{record.memberType}</td>
                                                <td className="py-2">
                                                    <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${record.present ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                                        }`}>
                                                        {record.present ? 'Present' : 'Absent'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
