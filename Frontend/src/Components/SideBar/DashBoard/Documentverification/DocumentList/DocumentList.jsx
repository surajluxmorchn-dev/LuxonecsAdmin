import { useState } from 'react';
import './DocumentList.css';
import { IconFile } from '../icons/Icons';

export const DocumentList = ({
  documents,
  selectedDocId,
  onSelectDoc,
  activeFilter,
  onFilterChange,
  filterCounts
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredDocs = documents.filter((doc) => {
    const matchesStatus =
      activeFilter === 'Pending'
        ? doc.status === 'Pending'
        : activeFilter === 'Rejected'
          ? doc.status === 'Rejected'
          : true;
    const query = searchTerm.trim().toLowerCase();
    const matchesSearch = [doc.title, doc.filename, doc.category]
      .some((value) => (value || '').toLowerCase().includes(query));

    return matchesStatus && matchesSearch;
  });

  const categories = [
    { key: 'legal', label: 'Legal Documents' },
    { key: 'business', label: 'Business Documents' },
    { key: 'identity', label: 'Identity Documents' }
  ];
  const groupedDocuments = categories.map((category) => ({
    ...category,
    documents: filteredDocs.filter((doc) => {
      const documentCategory = (doc.category || '').toLowerCase();
      if (category.key === 'legal') return documentCategory.includes('legal');
      if (category.key === 'identity') return documentCategory.includes('identity');
      return documentCategory.includes('business');
    })
  })).filter((category) => category.documents.length > 0);

  return (
    <aside className="doc-list-sidebar">
      {/* Header and Filter pills */}
      <div className="doc-list-header">
        <input
          type="search"
          className="doc-search-input"
          placeholder="Search documents"
          aria-label="Search uploaded documents"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />

        <div className="doc-list-title-row">
          <h3 className="doc-list-title">Uploaded documents</h3>
          <span className="doc-list-total">{filteredDocs.length} Files</span>
        </div>

        {/* Status Filter Pills: All / Pending / Rejected */}
        <div className="doc-filter-pills">
          <button
            className={`filter-pill ${activeFilter === 'All' ? 'active' : ''}`}
            onClick={() => onFilterChange('All')}
          >
            All ({filterCounts.all})
          </button>
          <button
            className={`filter-pill ${activeFilter === 'Pending' ? 'active' : ''}`}
            onClick={() => onFilterChange('Pending')}
          >
            Pending ({filterCounts.pending})
          </button>
          <button
            className={`filter-pill ${activeFilter === 'Rejected' ? 'active' : ''}`}
            onClick={() => onFilterChange('Rejected')}
          >
            Rejected ({filterCounts.rejected})
          </button>
        </div>
      </div>

      {/* Documents List */}
      <div className="doc-items-container">
        {filteredDocs.length === 0 ? (
          <div className="no-docs-message">
            <p>No documents match the selected filter.</p>
            <button
              className="reset-filters-btn"
              onClick={() => {
                onFilterChange('All');
                setSearchTerm('');
                onSelectDoc(null);
              }}
            >
              Reset Filter
            </button>
          </div>
        ) : (
          groupedDocuments.map((category) => (
            <section className="doc-category-group" key={category.key}>
              <div className="doc-category-heading">
                <h4>{category.label}</h4>
                <span>{category.documents.length}</span>
              </div>
              {category.documents.map((doc) => {
                const isSelected = doc.id === selectedDocId;

                return (
                  <div
                    key={doc.id}
                    className={`doc-card-item ${isSelected ? 'selected' : ''}`}
                    onClick={() => onSelectDoc(doc.id)}
                  >
                    <div className="doc-card-icon">
                      <IconFile size={18} />
                    </div>

                    <div className="doc-card-content">
                      <div className="doc-card-top">
                        <span className="doc-card-title">{doc.title}</span>
                        <span className={`doc-status-badge status-${doc.status.toLowerCase()}`}>
                          <span className="status-badge-dot"></span>
                          {doc.status}
                        </span>
                      </div>
                      <p className="doc-card-filename">{doc.filename}</p>
                      <p className="doc-card-meta">
                        {doc.fileType} &middot; {doc.fileSize} &middot; {doc.date}
                      </p>
                    </div>
                  </div>
                );
              })}
            </section>
          ))
        )}
      </div>

    </aside>
  );
};

export default DocumentList;
