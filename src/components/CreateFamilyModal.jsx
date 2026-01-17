import { useState, useEffect } from 'react';
import { familyAPI } from '../services/api';
import axios from 'axios';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';

const LEVELS = [
  { value: '4', label: 'Level 4' },
  { value: '5', label: 'Level 5' },
  { value: '6', label: 'Level 6' },
  { value: '7_0', label: 'Level 7.0' },
  { value: '7_1', label: 'Level 7.1' },
  { value: '7_2', label: 'Level 7.2' },
  { value: '8', label: 'Level 8' },
];

export default function CreateFamilyModal({ onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    familyName: '',
    parent1Name: '',
    parent1Phone: '',
    parent1Course: '',
    parent1Level: '4',
    parent2Name: '',
    parent2Phone: '',
    parent2Course: '',
    parent2Level: '4',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [courses, setCourses] = useState([]);
  const [filteredCourses1, setFilteredCourses1] = useState([]);
  const [filteredCourses2, setFilteredCourses2] = useState([]);
  const [showCourseDropdown1, setShowCourseDropdown1] = useState(false);
  const [showCourseDropdown2, setShowCourseDropdown2] = useState(false);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/courses`);
      setCourses(response.data);
    } catch (error) {
      console.error('Failed to load courses:', error);
    }
  };

  const handleCourseInput = (value, parentNum) => {
    const field = `parent${parentNum}Course`;
    setFormData({ ...formData, [field]: value });

    const filtered = courses.filter(c =>
      c.name.toLowerCase().includes(value.toLowerCase())
    );

    if (parentNum === 1) {
      setFilteredCourses1(filtered);
      setShowCourseDropdown1(value.length > 0 && filtered.length > 0);
    } else {
      setFilteredCourses2(filtered);
      setShowCourseDropdown2(value.length > 0 && filtered.length > 0);
    }
  };

  const selectCourse = (courseName, parentNum) => {
    const field = `parent${parentNum}Course`;
    setFormData({ ...formData, [field]: courseName });
    if (parentNum === 1) {
      setShowCourseDropdown1(false);
    } else {
      setShowCourseDropdown2(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.username || !formData.password || !formData.familyName) {
      setError('Please fill in all required fields');
      return;
    }

    if (!formData.parent1Name || !formData.parent2Name) {
      setError('Both parents information is required');
      return;
    }

    setLoading(true);
    try {
      await familyAPI.create(formData);
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create family');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-900">Create New Family</h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Family Information</h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="username">Username *</Label>
                <Input
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="password">Password *</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="familyName">Family Name *</Label>
              <Input
                id="familyName"
                name="familyName"
                value={formData.familyName}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Parent 1 (Member)</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="parent1Name">Name *</Label>
                <Input
                  id="parent1Name"
                  name="parent1Name"
                  value={formData.parent1Name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="parent1Phone">Phone *</Label>
                <Input
                  id="parent1Phone"
                  name="parent1Phone"
                  value={formData.parent1Phone}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="relative">
                <Label htmlFor="parent1Course">Course *</Label>
                <Input
                  id="parent1Course"
                  name="parent1Course"
                  value={formData.parent1Course}
                  onChange={(e) => handleCourseInput(e.target.value, 1)}
                  onFocus={() => setFilteredCourses1(courses)}
                  autoComplete="off"
                  required
                />
                {showCourseDropdown1 && filteredCourses1.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-40 overflow-y-auto">
                    {filteredCourses1.map((course) => (
                      <div
                        key={course._id}
                        className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
                        onClick={() => selectCourse(course.name, 1)}
                      >
                        {course.name}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <Label htmlFor="parent1Level">Level *</Label>
                <select
                  id="parent1Level"
                  name="parent1Level"
                  value={formData.parent1Level}
                  onChange={handleChange}
                  className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
                  required
                >
                  {LEVELS.map((level) => (
                    <option key={level.value} value={level.value}>
                      {level.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Parent 2 (Member)</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="parent2Name">Name *</Label>
                <Input
                  id="parent2Name"
                  name="parent2Name"
                  value={formData.parent2Name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="parent2Phone">Phone *</Label>
                <Input
                  id="parent2Phone"
                  name="parent2Phone"
                  value={formData.parent2Phone}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="relative">
                <Label htmlFor="parent2Course">Course *</Label>
                <Input
                  id="parent2Course"
                  name="parent2Course"
                  value={formData.parent2Course}
                  onChange={(e) => handleCourseInput(e.target.value, 2)}
                  onFocus={() => setFilteredCourses2(courses)}
                  autoComplete="off"
                  required
                />
                {showCourseDropdown2 && filteredCourses2.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-40 overflow-y-auto">
                    {filteredCourses2.map((course) => (
                      <div
                        key={course._id}
                        className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
                        onClick={() => selectCourse(course.name, 2)}
                      >
                        {course.name}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <Label htmlFor="parent2Level">Level *</Label>
                <select
                  id="parent2Level"
                  name="parent2Level"
                  value={formData.parent2Level}
                  onChange={handleChange}
                  className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
                  required
                >
                  {LEVELS.map((level) => (
                    <option key={level.value} value={level.value}>
                      {level.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {error && (
            <div className="text-sm text-red-500 text-center">{error}</div>
          )}

          <div className="flex gap-4">
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? 'Creating...' : 'Create Family'}
            </Button>
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
