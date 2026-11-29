export default function VisualPageSelector({
  totalPages = 1,
  selectedIndices = [],
  onSelectionChange
}) {
  const selectAll = () => {
    onSelectionChange(Array.from({ length: totalPages }, (_, i) => i));
  };

  const selectNone = () => {
    onSelectionChange([]);
  };

  const selectOdd = () => {
    onSelectionChange(Array.from({ length: totalPages }, (_, i) => i).filter(i => (i + 1) % 2 !== 0));
  };

  const selectEven = () => {
    onSelectionChange(Array.from({ length: totalPages }, (_, i) => i).filter(i => (i + 1) % 2 === 0));
  };

  const invertSelection = () => {
    const currentSet = new Set(selectedIndices);
    const inverted = [];
    for (let i = 0; i < totalPages; i++) {
      if (!currentSet.has(i)) inverted.push(i);
    }
    onSelectionChange(inverted);
  };

  return (
    <div className="visual-page-selector-bar">
      <span className="selector-label">Quick Select:</span>
      <div className="selector-btn-group">
        <button type="button" className="btn btn-secondary btn-sm" onClick={selectAll}>All</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={selectOdd}>Odd</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={selectEven}>Even</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={invertSelection}>Invert</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={selectNone}>Clear</button>
      </div>
      <div className="selector-stat">
        <strong>{selectedIndices.length}</strong> of {totalPages} pages selected
      </div>
    </div>
  );
}
