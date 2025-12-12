import React from 'react';
import { Course } from '../types';
import { Card, Button } from './UI';
import { Edit, ShoppingCart, DollarSign } from 'lucide-react';
import { PLACEHOLDER_IMAGE } from '../constants';

interface CourseCardProps {
  course: Course;
  isAdmin?: boolean;
  isPurchased?: boolean;
  onEdit?: (course: Course) => void;
  onBuy?: (courseId: string) => void;
}

export const CourseCard: React.FC<CourseCardProps> = ({ 
  course, 
  isAdmin, 
  isPurchased, 
  onEdit, 
  onBuy 
}) => {
  return (
    <Card className="flex flex-col h-full hover:shadow-md transition-shadow duration-200">
      <div className="relative h-48 w-full overflow-hidden bg-gray-200">
        <img 
          src={course.imageURL || PLACEHOLDER_IMAGE} 
          alt={course.title}
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = PLACEHOLDER_IMAGE;
          }}
        />
        <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full text-sm font-bold text-gray-800 shadow-sm flex items-center">
          <DollarSign className="w-3 h-3 mr-1" />
          {course.price}
        </div>
      </div>
      
      <div className="p-5 flex-1 flex flex-col">
        <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1" title={course.title}>
          {course.title}
        </h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-3 flex-1">
          {course.description}
        </p>
        
        <div className="mt-auto pt-4 border-t border-gray-100">
          {isAdmin ? (
            <Button 
              variant="outline" 
              className="w-full" 
              onClick={() => onEdit && onEdit(course)}
              icon={Edit}
            >
              Edit Course
            </Button>
          ) : isPurchased ? (
             <div className="w-full bg-green-50 text-green-700 px-4 py-2 rounded-lg text-center font-medium border border-green-200">
               Purchased
             </div>
          ) : (
            <Button 
              variant="primary" 
              className="w-full"
              onClick={() => onBuy && onBuy(course._id)}
              icon={ShoppingCart}
            >
              Buy Now
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
};