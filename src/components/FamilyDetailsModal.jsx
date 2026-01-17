import { useState, useEffect } from 'react';
import { familyAPI, childAPI } from '../services/api';
import { Button } from './ui/button';
import { getLevelLabel } from '../lib/utils';
import { X, Check, Trash2, User, Phone, BookOpen, GraduationCap, BarChart2 } from 'lucide-react';

export default function FamilyDetailsModal({ familyId, onClose, onUpdate }) {
    const [data, setData] = useState(null);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [approving, setApproving] = useState(null);

    useEffect(() => {
        loadDetails();
    }, [familyId]);

    const loadDetails = async () => {
        try {
            const [detailRes, statsRes] = await Promise.all([
                familyAPI.getById(familyId),
                familyAPI.getMemberStats(familyId)
            ]);
            setData(detailRes.data);
            setStats(statsRes.data);
        } catch (error) {
            console.error('Error loading family details:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleApproveChild = async (childId) => {
        try {
            setApproving(childId);
            await childAPI.approve(childId);
            // Reload just data to refresh status, stats shouldn't change by approval immediately
            const response = await familyAPI.getById(familyId);
            setData(response.data);
            onUpdate();
        } catch (error) {
            console.error('Error approving child:', error);
        } finally {
            setApproving(null);
        }
    };

    const getMemberStats = (memberId, memberName) => {
        if (!stats) return null;
        return stats.find(s => s.id === memberId || s.name === memberName)?.attendance;
    };

    if (!data && loading) return <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"><div className="bg-white p-6 rounded-lg">Loading...</div></div>;
    if (!data) return null;

    const { family, children } = data;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">{family.familyName}</h2>
                        <p className="text-gray-500 text-sm">@{family.username}</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <X className="w-6 h-6 text-gray-400" />
                    </button>
                </div>

                <div className="overflow-y-auto p-6 space-y-8">
                    {/* Parents Section */}
                    <section>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <User className="w-5 h-5 text-primary" /> Parents
                        </h3>
                        <div className="grid md:grid-cols-2 gap-4">
                            {family.parents.map((parent, idx) => {
                                const memberStats = getMemberStats(parent._id, parent.name);
                                return (
                                    <div key={idx} className="bg-gray-50 rounded-lg p-4 border border-gray-100 relative overflow-hidden">
                                        <h4 className="font-medium text-gray-900 mb-2">{parent.name}</h4>
                                        <div className="space-y-1 text-sm text-gray-600 mb-3">
                                            <div className="flex items-center gap-2"><Phone className="w-3 h-3" /> {parent.phone}</div>
                                            <div className="flex items-center gap-2"><BookOpen className="w-3 h-3" /> {parent.course}</div>
                                            <div className="flex items-center gap-2"><GraduationCap className="w-3 h-3" /> {getLevelLabel(parent.level)}</div>
                                        </div>
                                        {memberStats && (
                                            <div className="flex items-center gap-4 pt-3 border-t border-gray-200">
                                                <div className="text-xs">
                                                    <span className="block text-gray-500">Last Week</span>
                                                    <span className={`font-bold ${memberStats.lastWeek >= 80 ? 'text-green-600' : 'text-primary'}`}>
                                                        {memberStats.lastWeek}%
                                                    </span>
                                                </div>
                                                <div className="text-xs">
                                                    <span className="block text-gray-500">Last Month</span>
                                                    <span className="font-bold text-gray-700">{memberStats.lastMonth}%</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    {/* Children Section */}
                    <section>
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                                <User className="w-5 h-5 text-primary" /> Children
                            </h3>
                            <span className="bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full text-xs font-medium">
                                {children.length} Total
                            </span>
                        </div>

                        {children.length === 0 ? (
                            <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-200 text-gray-500">
                                No children added yet.
                            </div>
                        ) : (
                            <div className="grid gap-3">
                                {children.map((child) => {
                                    const memberStats = getMemberStats(child._id, child.name);
                                    return (
                                        <div key={child._id} className="flex items-center justify-between bg-white border border-gray-200 p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                                            <div className="flex-1">
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <h4 className="font-medium text-gray-900 flex items-center gap-2">
                                                            {child.name}
                                                            {!child.approved && (
                                                                <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-0.5 rounded-full">Pending Approval</span>
                                                            )}
                                                            {child.approved && (
                                                                <span className="bg-green-100 text-green-800 text-xs px-2 py-0.5 rounded-full flex items-center gap-1">
                                                                    <Check className="w-3 h-3" /> Approved
                                                                </span>
                                                            )}
                                                        </h4>
                                                        <div className="text-sm text-gray-500 mt-1 flex gap-4">
                                                            <span>{child.course}</span>
                                                            <span>•</span>
                                                            <span>{getLevelLabel(child.level)}</span>
                                                            <span>•</span>
                                                            <span>{child.phone}</span>
                                                        </div>
                                                    </div>

                                                    {/* Stats for Child */}
                                                    {memberStats && (
                                                        <div className="flex gap-4 pr-4">
                                                            <div className="text-center">
                                                                <div className={`text-sm font-bold ${memberStats.lastWeek >= 80 ? 'text-green-600' : 'text-primary'}`}>
                                                                    {memberStats.lastWeek}%
                                                                </div>
                                                                <div className="text-[10px] text-gray-500 uppercase">Week</div>
                                                            </div>
                                                            <div className="text-center">
                                                                <div className="text-sm font-bold text-gray-700">
                                                                    {memberStats.lastMonth}%
                                                                </div>
                                                                <div className="text-[10px] text-gray-500 uppercase">Month</div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 ml-4">
                                                {!child.approved && (
                                                    <Button
                                                        size="sm"
                                                        onClick={() => handleApproveChild(child._id)}
                                                        disabled={approving === child._id}
                                                        className="bg-green-600 hover:bg-green-700 text-white"
                                                    >
                                                        {approving === child._id ? 'Approving...' : 'Approve'}
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-gray-100 bg-gray-50/50 flex justify-end">
                    <Button variant="outline" onClick={onClose}>Close</Button>
                </div>
            </div>
        </div>
    );
}
