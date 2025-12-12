import React, { useEffect, useState } from 'react';
import { API_BASE_URL } from '../constants';
import { Course } from '../types';
import { CourseCard } from '../components/CourseCard';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BookOpen, Users, Trophy, AlertCircle } from 'lucide-react';
import { Button } from '../components/UI';

export const Landing: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const fetchCourses = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/course/preview`);
      
      if (!res.ok) {
        if (res.status === 404) {
          throw new Error("API endpoint not found (404). Please check if the backend is running and routes are correct.");
        }
        throw new Error(`Failed to fetch courses (Status: ${res.status})`);
      }
      
      const data = await res.json();
      if (data.courses) {
        setCourses(data.courses);
      }
    } catch (error: any) {
      console.error("Failed to fetch courses", error);
      // Differentiate between network error (fetch failed) and HTTP error
      if (error.message.includes('Failed to fetch')) {
         setError("Unable to connect to the server. Please ensure the backend is running on port 3000.");
      } else {
         setError(error.message || "An unexpected error occurred.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleBuy = (courseId: string) => {
    if (!isAuthenticated) {
      navigate('/signin');
    } else {
      navigate('/dashboard'); 
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-indigo-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-6">
            Master New Skills Today
          </h1>
          <p className="text-xl text-indigo-100 mb-10 max-w-2xl mx-auto">
            Join thousands of learners on CourseGrid. Access high-quality courses created by industry experts.
          </p>
          <div className="flex justify-center gap-8 text-indigo-200">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              <span>100+ Courses</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              <span>10k+ Students</span>
            </div>
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5" />
              <span>Expert Instructors</span>
            </div>
          </div>
        </div>
      </div>

      {/* Course Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-gray-900 mb-8">Featured Courses</h2>
        
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center max-w-2xl mx-auto">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-red-900 mb-2">Connection Error</h3>
            <p className="text-red-600 mb-6">{error}</p>
            <Button onClick={fetchCourses} variant="outline" className="border-red-200 text-red-700 hover:bg-red-50">
              Try Again
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {courses.length > 0 ? (
              courses.map((course) => (
                <CourseCard 
                  key={course._id} 
                  course={course} 
                  onBuy={handleBuy}
                />
              ))
            ) : (
              <p className="text-gray-500 col-span-3 text-center">No courses available at the moment.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};