import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function PdfPageNavigator({ 
  currentPage = 1, 
  totalPages = 1, 
  onPageChange 
}) {
  const handlePrev = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  };

  const handleInputChange = (e) => {
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val) && val >= 1 && val <= totalPages) {
      onPageChange(val);
    }
  };

  return (
    <div className="pdf-page-navigator">
      <button 
        type="button" 
        className="nav-page-btn"
        onClick={handlePrev}
        disabled={currentPage <= 1}
        aria-label="Previous Page"
        title="Previous Page (Left Arrow)"
      >
        <ChevronLeft size={16} />
      </button>

      <div className="nav-page-indicator">
        <input 
          type="number" 
          min="1" 
          max={totalPages} 
          value={currentPage}
          onChange={handleInputChange}
          className="nav-page-input"
          aria-label="Current page number"
        />
        <span className="nav-page-total">/ {totalPages}</span>
      </div>

      <button 
        type="button" 
        className="nav-page-btn"
        onClick={handleNext}
        disabled={currentPage >= totalPages}
        aria-label="Next Page"
        title="Next Page (Right Arrow)"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}
