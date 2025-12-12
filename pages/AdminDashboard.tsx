import React, { useEffect, useState } from 'react';
import { API_BASE_URL } from '../constants';
import { Course } from '../types';
import { CourseCard } from '../components/CourseCard';
import { useAuth } from '../context/AuthContext';
import { Button, Input, Card } from '../components/UI';
import { Plus, X, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const AdminDashboard: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const { token } = useAuth();
  
  // Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: 0,
    imageURL: ''
  });

  const fetchCourses = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/bulk`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (!res.ok) {
         throw new Error(`Failed to fetch admin courses (${res.status})`);
      }
      
      const data = await res.json();
      if (data.courses) setCourses(data.courses);
    } catch (error: any) {
      console.error("Error fetching admin courses", error);
      setError(error.message || "Failed to connect to the backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    try {
      const endpoint = editingCourse 
        ? `/admin/course/${editingCourse._id}` 
        : '/admin/course';
      
      const method = editingCourse ? 'PUT' : 'POST';

      const res = await fetch(`${API_BASE_URL}${endpoint}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        setIsModalOpen(false);
        setEditingCourse(null);
        setFormData({ title: '', description: '', price: 0, imageURL: '' });
        fetchCourses();
      } else {
        alert("Failed to save course");
      }
    } catch (error) {
      console.error(error);
      alert("Error saving course");
    }
  };

  const openModal = (course?: Course) => {
    if (course) {
      setEditingCourse(course);
      setFormData({
        title: course.title,
        description: course.description,
        price: course.price,
        imageURL: course.imageURL
      });
    } else {
      setEditingCourse(null);
      setFormData({ title: '', description: '', price: 0, imageURL: '' });
    }
    setIsModalOpen(true);
  };

  // Prepare chart data (Distribution of course prices)
  const chartData = courses.map(c => ({
    name: c.title.length > 10 ? c.title.substring(0, 10) + '...' : c.title,
    price: c.price
  }));

  if (error) {
     return (
        <div className="min-h-screen bg-gray-50 p-8 flex flex-col items-center justify-center">
            <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
            <p className="text-red-600 text-lg mb-4">{error}</p>
            <Button onClick={fetchCourses}>Retry</Button>
        </div>
     );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <Button onClick={() => openModal()} icon={Plus}>Create Course</Button>
        </div>

        {/* Analytics Section */}
        <div className="mb-12">
           <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4 text-gray-800">Course Price Analytics</h2>
              <div className="h-64 w-full">
                {courses.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="price" fill="#4f46e5" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400">
                    {loading ? 'Loading stats...' : 'No data to display'}
                  </div>
                )}
              </div>
           </Card>
        </div>

        {/* Course List */}
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Courses</h2>
        {loading ? (
           <div className="flex justify-center p-12">
             <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
           </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {courses.map(course => (
              <CourseCard 
                key={course._id} 
                course={course} 
                isAdmin={true} 
                onEdit={openModal} 
              />
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75" onClick={() => setIsModalOpen(false)}></div>
            </div>

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    {editingCourse ? 'Edit Course' : 'Create New Course'}
                  </h3>
                  <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-500">
                    <X className="h-6 w-6" />
                  </button>
                </div>
                
                <form id="courseForm" onSubmit={handleSubmit} className="space-y-4">
                  <Input 
                    label="Title" 
                    value={formData.title} 
                    onChange={e => setFormData({...formData, title: e.target.value})} 
                    required 
                  />
                  <div className="w-full">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      rows={3}
                      value={formData.description}
                      onChange={e => setFormData({...formData, description: e.target.value})}
                      required
                    />
                  </div>
                  <Input 
                    label="Price" 
                    type="number" 
                    value={formData.price} 
                    onChange={e => setFormData({...formData, price: Number(e.target.value)})} 
                    required 
                  />
                  <Input 
                    label="Image URL" 
                    value={formData.imageURL} 
                    onChange={e => setFormData({...formData, imageURL: e.target.value})} 
                    required 
                  />
                </form>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <Button type="submit" form="courseForm" className="w-full sm:w-auto sm:ml-3">
                  Save
                </Button>
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} className="w-full sm:w-auto mt-3 sm:mt-0">
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};