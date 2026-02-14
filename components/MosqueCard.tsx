import React from 'react';
import { Mosque } from '../types';

interface MosqueCardProps {
  mosque: Mosque;
  onSelect: (mosque: Mosque) => void;
}

export const MosqueCard: React.FC<MosqueCardProps> = ({ mosque, onSelect }) => {
  return (
    <div 
      onClick={() => onSelect(mosque)}
      className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden cursor-pointer hover:shadow-md hover:border-primary-500 transition-all group"
    >
      <div className="h-32 w-full overflow-hidden">
        <img 
          src={mosque.image} 
          alt={mosque.name} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </div>
      <div className="p-4">
        <h3 className="text-lg font-bold text-gray-900 group-hover:text-primary-700">{mosque.name}</h3>
        <p className="text-sm text-gray-500 mt-1 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          {mosque.city}
        </p>
      </div>
    </div>
  );
};