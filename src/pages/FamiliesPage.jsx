import { useState, useEffect } from 'react';
import { familyAPI } from '../services/api';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge'; // Assuming Badge exists or will use inline styles if not
import { User, Shield, CheckCircle, XCircle, ChevronRight, Edit3, Trash2 } from 'lucide-react';
import CreateFamilyModal from '../components/CreateFamilyModal';
import FamilyDetailsModal from '../components/FamilyDetailsModal';

export default function FamiliesPage() {
  const [families, setFamilies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedFamilyId, setSelectedFamilyId] = useState(null);

  useEffect(() => {
    loadFamilies();
  }, []);

  const loadFamilies = async () => {
    try {
      const response = await familyAPI.getAll();
      setFamilies(response.data);
    } catch (error) {
      console.error('Load families error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (family, e) => {
    e.stopPropagation();
    try {
      await familyAPI.update(family._id, { isActive: !family.isActive });
      loadFamilies();
    } catch (error) {
      console.error('Toggle active error:', error);
    }
  };

  const handleToggleEditChildren = async (family, e) => {
    e.stopPropagation();
    try {
      await familyAPI.update(family._id, { canEditChildren: !family.canEditChildren });
      loadFamilies();
    } catch (error) {
      console.error('Toggle edit children error:', error);
    }
  };

  const handleDelete = async (family, e) => {
    e.stopPropagation();
    if (!confirm(`Delete family "${family.familyName}"? This will also delete all children and attendance records.`)) {
      return;
    }

    try {
      await familyAPI.delete(family._id);
      loadFamilies();
    } catch (error) {
      console.error('Delete family error:', error);
      alert('Failed to delete family');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="text-gray-500">Loading families...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Families</h1>
          <p className="text-gray-500 mt-1">Manage family accounts and permissions</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} className="bg-primary hover:bg-primary-dark">
          + Create Family
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {families.map((family) => (
          <Card
            key={family._id}
            className={`cursor-pointer transition-all duration-200 hover:shadow-lg hover:border-primary/20 ${!family.isActive ? 'opacity-75 bg-gray-50' : ''}`}
            onClick={() => setSelectedFamilyId(family._id)}
          >
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1 space-y-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="text-xl font-bold text-gray-900">
                        {family.familyName}
                      </h3>
                      {family.isActive ? (
                        <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-medium flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" /> Active
                        </span>
                      ) : (
                        <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full font-medium flex items-center gap-1">
                          <XCircle className="w-3 h-3" /> Inactive
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mt-1">@{family.username}</p>
                  </div>


                  <div className="flex flex-wrap gap-2">
                    <span className={`px-2 py-1 rounded-md text-xs font-medium border flex items-center gap-1.5 ${family.canEditChildren ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                      <Edit3 className="w-3 h-3" /> {family.canEditChildren ? 'Can Edit Children' : 'Read Only'}
                    </span>
                    {family.childrenApproved ? (
                      <span className="bg-green-50 text-green-700 border border-green-200 px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1.5">
                        <Shield className="w-3 h-3" /> Children Approved
                      </span>
                    ) : (
                      <span className="bg-yellow-50 text-yellow-700 border border-yellow-200 px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1.5">
                        <Shield className="w-3 h-3" /> Pending Approval
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap--2">
                    {family.parents?.slice(0, 3).map((parent, i) => (
                      <div key={i} className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 border-2 border-white -ml-2 first:ml-0" title={parent.name}>
                        <span className="text-xs font-bold text-gray-600">{parent.name.charAt(0)}</span>
                      </div>
                    ))}
                    {family.parents?.length > 3 && (
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-50 border-2 border-white -ml-2 text-xs text-gray-500 font-medium">
                        +{family.parents.length - 3}
                      </div>
                    )}
                    <span className="ml-3 text-sm text-gray-500">{family.parents?.length || 0} Parents</span>
                  </div>

                </div>

                <div className="flex flex-col gap-2 ml-4">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-gray-400 hover:text-primary hover:bg-primary/5"
                    onClick={(e) => { e.stopPropagation(); setSelectedFamilyId(family._id); }}
                  >
                    <ChevronRight className="w-5 h-5" />
                  </Button>
                </div>
              </div>

              {/* Quick Actions Footer */}
              <div className="mt-6 pt-4 border-t border-gray-100 flex gap-2 justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => handleToggleActive(family, e)}
                  className={family.isActive ? "text-orange-600 hover:text-orange-700 hover:bg-orange-50" : "text-green-600 hover:text-green-700 hover:bg-green-50"}
                >
                  {family.isActive ? 'Deactivate' : 'Activate'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => handleToggleEditChildren(family, e)}
                  className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                >
                  {family.canEditChildren ? 'Lock Edits' : 'Allow Edits'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => handleDelete(family, e)}
                  className="text-red-500 hover:text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {families.length === 0 && (
        <Card className="border-dashed border-2 bg-gray-50/50">
          <CardContent className="p-16 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <User className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">No families yet</h3>
            <p className="text-gray-500 mt-2 mb-6">Create the first family to get started with the system.</p>
            <Button onClick={() => setShowCreateModal(true)}>Create Family</Button>
          </CardContent>
        </Card>
      )}

      {showCreateModal && (
        <CreateFamilyModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            loadFamilies();
          }}
        />
      )}

      {selectedFamilyId && (
        <FamilyDetailsModal
          familyId={selectedFamilyId}
          onClose={() => setSelectedFamilyId(null)}
          onUpdate={() => {
            loadFamilies();
            // selectedFamilyId remains set, so modal stays open, but loadDetails inside it will be triggered by props change?
            // Actually FamilyDetailsModal has internal loadDetails on mount/change. 
            // We can just keep it open.
          }}
        />
      )}
    </div>
  );
}
