import { useState, useEffect } from 'react';
import { X, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE_URL = 'http://localhost:8000/api/dashboard';

interface Announcement {
  id: number;
  title: string;
  message: string;
  image?: string | null;
  url?: string | null;
  display_duration: number;
}

export const AnnouncementBanner: React.FC = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dismissedIds, setDismissedIds] = useState<number[]>([]);

  useEffect(() => {
    // Load dismissed announcement IDs from localStorage
    const saved = localStorage.getItem('dismissedAnnouncements');
    if (saved) {
      try {
        setDismissedIds(JSON.parse(saved));
      } catch (e) {
        console.error('Error parsing dismissed announcements:', e);
      }
    }

    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/announcements/public/`, {
        credentials: 'include',
      });
      
      if (response.ok) {
        const data: Announcement[] = await response.json();
        
        // Filter out dismissed announcements
        const saved = localStorage.getItem('dismissedAnnouncements');
        let currentDismissedIds = dismissedIds;
        if (saved) {
          try {
            currentDismissedIds = JSON.parse(saved);
            setDismissedIds(currentDismissedIds);
          } catch (e) {
            console.error('Error parsing dismissed announcements:', e);
          }
        }
        
        const availableAnnouncements = data.filter(
          (ann) => !currentDismissedIds.includes(ann.id)
        );
        
        setAnnouncements(availableAnnouncements);
        setCurrentIndex(0);
      }
    } catch (error) {
      console.error('Error fetching announcements:', error);
    }
  };

  const handleDismiss = (id: number) => {
    // Add to dismissed list
    const saved = localStorage.getItem('dismissedAnnouncements');
    let currentDismissedIds = dismissedIds;
    if (saved) {
      try {
        currentDismissedIds = JSON.parse(saved);
      } catch (e) {
        console.error('Error parsing dismissed announcements:', e);
      }
    }
    
    if (!currentDismissedIds.includes(id)) {
      const newDismissedIds = [...currentDismissedIds, id];
      setDismissedIds(newDismissedIds);
      localStorage.setItem('dismissedAnnouncements', JSON.stringify(newDismissedIds));
    }
    
    // Remove from current announcements
    const updated = announcements.filter(ann => ann.id !== id);
    setAnnouncements(updated);
    
    // Adjust current index if needed
    if (currentIndex >= updated.length && updated.length > 0) {
      setCurrentIndex(updated.length - 1);
    } else if (updated.length === 0) {
      setCurrentIndex(0);
    }
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % announcements.length);
  };

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + announcements.length) % announcements.length);
  };

  const handleClick = () => {
    if (announcements[currentIndex]?.url) {
      window.open(announcements[currentIndex].url!, '_blank');
    }
  };

  if (announcements.length === 0) return null;

  const currentAnnouncement = announcements[currentIndex];
  const imageUrl = currentAnnouncement.image 
    ? (currentAnnouncement.image.startsWith('http') 
        ? currentAnnouncement.image 
        : `http://localhost:8000${currentAnnouncement.image}`)
    : null;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={currentAnnouncement.id}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
        className="fixed left-0 right-0 z-40 bg-gradient-to-r from-orange-500 to-orange-600 shadow-lg"
        style={{ top: '64px' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div 
            className={`flex items-center gap-4 py-3 ${currentAnnouncement.url ? 'cursor-pointer' : ''}`}
            onClick={currentAnnouncement.url ? handleClick : undefined}
          >
            {/* Alert Icon */}
            <div className="flex-shrink-0">
              <AlertCircle className="h-5 w-5 text-white" />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 flex-wrap">
                <h3 className="font-bold text-white text-sm sm:text-base">
                  {currentAnnouncement.title}
                </h3>
                {announcements.length > 1 && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePrevious();
                      }}
                      className="p-1 hover:bg-orange-700 rounded transition-colors"
                      aria-label="Previous announcement"
                    >
                      <ChevronLeft className="h-4 w-4 text-white" />
                    </button>
                    <span className="text-white text-xs">
                      {currentIndex + 1} / {announcements.length}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleNext();
                      }}
                      className="p-1 hover:bg-orange-700 rounded transition-colors"
                      aria-label="Next announcement"
                    >
                      <ChevronRight className="h-4 w-4 text-white" />
                    </button>
                  </div>
                )}
              </div>
              {currentAnnouncement.message && (
                <p className="text-white/90 text-xs sm:text-sm mt-1 line-clamp-1">
                  {currentAnnouncement.message}
                </p>
              )}
            </div>

            {/* Dismiss Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDismiss(currentAnnouncement.id);
              }}
              className="flex-shrink-0 p-1 hover:bg-orange-700 rounded transition-colors"
              aria-label="Dismiss announcement"
            >
              <X className="h-5 w-5 text-white" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

