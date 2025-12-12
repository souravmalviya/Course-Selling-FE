import React, { useEffect, useState } from 'react';
import { API_BASE_URL } from '../constants';
import { Course } from '../types';
import { CourseCard } from '../components/CourseCard';
import { useAuth } from '../context/AuthContext';
import { AlertCircle } from 'lucide-react';
import { Button } from '../components/UI';

export const UserDashboard: React.FC = () => {
  const [purchasedCourses, setPurchasedCourses] = useState<Course[]>([]);
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notification, setNotification] = useState<{msg: string, type: 'success' | 'error'} | null>(null);
  const { token } = useAuth();

  const fetchData = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);

    try {
      // Fetch Purchased
      const purchasedRes = await fetch(`${API_BASE_URL}/user/purchases`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (!purchasedRes.ok) {
        throw new Error(`Failed to fetch purchases (${purchasedRes.status})`);
      }
      const purchasedData = await purchasedRes.json();

      // Fetch All Courses for browsing
      const allRes = await fetch(`${API_BASE_URL}/course/preview`);
      if (!allRes.ok) {
        throw new Error(`Failed to fetch courses (${allRes.status})`);
      }
      const allData = await allRes.json();

      if (purchasedData.courses) setPurchasedCourses(purchasedData.courses);
      if (allData.courses) setAllCourses(allData.courses);

    } catch (error: any) {
      console.error("Error fetching data", error);
      setError(error.message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handlePurchase = async (courseId: string) => {
    if (!token) return;

    try {
      const res = await fetch(`${API_BASE_URL}/user/purchase/${courseId}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();

      if (res.ok) {
        setNotification({ msg: 'Course purchased successfully!', type: 'success' });
        // Refresh purchased list
        const course = allCourses.find(c => c._id === courseId);
        if (course) setPurchasedCourses(prev => [...prev, course]);
      } else {
        setNotification({ msg: data.message || 'Failed to purchase', type: 'error' });
      }
    } catch (err) {
      setNotification({ msg: 'Error processing request', type: 'error' });
    }
    
    setTimeout(() => setNotification(null), 3000);
  };

  const isPurchased = (courseId: string) => {
    return purchasedCourses.some(p => p._id === courseId);
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 flex flex-col items-center justify-center">
         <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
         <h2 className="text-xl font-bold text-gray-900 mb-2">Something went wrong</h2>
         <p className="text-gray-600 mb-6">{error}</p>
         <Button onClick={fetchData}>Retry</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {notification && (
          <div className={`fixed top-20 right-4 z-50 p-4 rounded-md shadow-lg text-white ${notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
            {notification.msg}
          </div>
        )}

        <div className="mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">My Learning</h1>
          {loading ? (
             <div className="flex justify-center p-12">
               <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
             </div>
          ) : purchasedCourses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {purchasedCourses.map(course => (
                <CourseCard key={course._id} course={course} isPurchased={true} />
              ))}
            </div>
          ) : (
            <div className="text-center bg-white p-12 rounded-xl border border-dashed border-gray-300">
              <p className="text-gray-500 mb-4">You haven't purchased any courses yet.</p>
            </div>
          )}
        </div>

        <div className="border-t border-gray-200 pt-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Explore More Courses</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {allCourses.map(course => (
              <CourseCard 
                key={course._id} 
                course={course} 
                isPurchased={isPurchased(course._id)}
                onBuy={!isPurchased(course._id) ? handlePurchase : undefined}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};