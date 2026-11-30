'use client';

import React, { useState, useRef, useEffect } from 'react';

/**
 * Reusable, responsive, and high-visibility Multi-Select component for choosing and rating skills.
 */
export default function SkillMultiSelect({
  availableSkills = [],
  selectedSkills = [],
  onChange,
  defaultRating = 3
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentRating, setCurrentRating] = useState(defaultRating);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedSkillIdSet = new Set(selectedSkills.map((s) => s.skill_id));

  const filteredSkills = availableSkills.filter((s) =>
    (s.name || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleSkill = (skillId) => {
    if (selectedSkillIdSet.has(skillId)) {
      onChange(selectedSkills.filter((s) => s.skill_id !== skillId));
    } else {
      onChange([...selectedSkills, { skill_id: skillId, rating: Number(currentRating) }]);
    }
  };

  const handleSelectAllFiltered = () => {
    const toAdd = filteredSkills
      .filter((s) => !selectedSkillIdSet.has(s.id))
      .map((s) => ({ skill_id: s.id, rating: Number(currentRating) }));
    onChange([...selectedSkills, ...toAdd]);
  };

  const handleClearAll = () => {
    onChange([]);
  };

  const handleRatingChange = (skillId, newRating) => {
    onChange(
      selectedSkills.map((s) =>
        s.skill_id === skillId ? { ...s, rating: Number(newRating) } : s
      )
    );
  };

  const handleRemove = (skillId) => {
    onChange(selectedSkills.filter((s) => s.skill_id !== skillId));
  };

  return (
    <div className="w-100">
      <div className="row g-3 align-items-end mb-3">
        {/* Multi-Select Dropdown Column */}
        <div className="col-12 col-md-7 position-relative" ref={dropdownRef}>
          <label className="form-label small fw-semibold text-secondary d-block mb-1">
            Choose Skills (Multi-Select)
          </label>
          <div
            className="form-control d-flex justify-content-between align-items-center bg-white shadow-sm"
            style={{
              cursor: 'pointer',
              minHeight: '38px',
              userSelect: 'none',
              borderColor: isOpen ? '#86b7fe' : '#ced4da',
              boxShadow: isOpen ? '0 0 0 0.25rem rgba(13, 110, 253, 0.15)' : 'none'
            }}
            onClick={() => setIsOpen((prev) => !prev)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setIsOpen((prev) => !prev);
              }
            }}
          >
            <div className="d-flex align-items-center gap-2 overflow-hidden text-truncate">
              {selectedSkills.length === 0 ? (
                <span className="text-muted">Click to select skills from list...</span>
              ) : (
                <>
                  <span className="badge bg-primary rounded-pill px-2 py-1" style={{ fontSize: '0.75rem' }}>
                    {selectedSkills.length} selected
                  </span>
                  <span className="text-dark fw-semibold small text-truncate">
                    {selectedSkills
                      .slice(0, 3)
                      .map((s) => availableSkills.find((item) => item.id === s.skill_id)?.name)
                      .filter(Boolean)
                      .join(', ')}
                    {selectedSkills.length > 3 ? `, +${selectedSkills.length - 3} more` : ''}
                  </span>
                </>
              )}
            </div>

            {/* Clean Single SVG Chevron */}
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="currentColor"
              className="text-secondary flex-shrink-0 ms-2"
              style={{
                transform: isOpen ? 'rotate(180deg)' : 'none',
                transition: 'transform 0.2s ease-in-out'
              }}
            >
              <path
                fillRule="evenodd"
                d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z"
              />
            </svg>
          </div>

          {/* Floating Dropdown Menu */}
          {isOpen && (
            <div
              className="card shadow-lg position-absolute start-0 w-100 mt-1 border"
              style={{
                zIndex: 1050,
                maxHeight: '360px',
                display: 'flex',
                flexDirection: 'column',
                borderRadius: '8px'
              }}
            >
              <div className="p-2.5 border-bottom bg-light">
                <div className="input-group input-group-sm mb-2">
                  <span className="input-group-text bg-white border-end-0 text-muted">🔍</span>
                  <input
                    type="text"
                    className="form-control border-start-0 ps-1"
                    placeholder="Type to filter skills..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    autoFocus
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      className="btn btn-outline-secondary border-start-0 bg-white"
                      onClick={() => setSearchTerm('')}
                    >
                      ✕
                    </button>
                  )}
                </div>
                <div className="d-flex justify-content-between align-items-center small px-1">
                  <span className="text-muted fw-medium">
                    {filteredSkills.length} skill{filteredSkills.length !== 1 ? 's' : ''} available
                  </span>
                  <div>
                    <button
                      type="button"
                      className="btn btn-link btn-sm p-0 text-decoration-none me-3 small fw-semibold"
                      onClick={handleSelectAllFiltered}
                    >
                      Select All
                    </button>
                    <button
                      type="button"
                      className="btn btn-link btn-sm p-0 text-decoration-none text-danger small fw-semibold"
                      onClick={handleClearAll}
                      disabled={selectedSkills.length === 0}
                    >
                      Clear All
                    </button>
                  </div>
                </div>
              </div>

              {/* Scrollable list of skills with checkboxes */}
              <div className="overflow-auto p-1.5" style={{ maxHeight: '210px' }}>
                {filteredSkills.length === 0 ? (
                  <div className="text-muted text-center py-4 small">
                    No skills found matching &quot;{searchTerm}&quot;
                  </div>
                ) : (
                  filteredSkills.map((s) => {
                    const isChecked = selectedSkillIdSet.has(s.id);
                    return (
                      <div
                        key={s.id}
                        className={`d-flex align-items-center justify-content-between px-2.5 py-1.5 rounded mb-1 ${
                          isChecked
                            ? 'bg-primary-subtle text-primary border border-primary-subtle'
                            : 'bg-white hover-bg border border-transparent'
                        }`}
                        style={{ cursor: 'pointer', transition: 'all 0.15s ease' }}
                        onClick={() => toggleSkill(s.id)}
                      >
                        <div className="d-flex align-items-center gap-2">
                          <input
                            type="checkbox"
                            className="form-check-input mt-0 cursor-pointer"
                            checked={isChecked}
                            onChange={() => {}} // Handled by container click
                            id={`skill-chk-${s.id}`}
                          />
                          <label
                            htmlFor={`skill-chk-${s.id}`}
                            className="form-check-label small mb-0 cursor-pointer user-select-none"
                            style={{ cursor: 'pointer', fontWeight: isChecked ? '600' : '400' }}
                          >
                            {s.name}
                          </label>
                        </div>
                        {isChecked && (
                          <span className="badge bg-primary rounded-pill small px-2">✓ Added</span>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              <div className="p-2 border-top bg-light d-flex justify-content-between align-items-center">
                <span className="small text-muted ps-1">
                  <strong>{selectedSkills.length}</strong> tagged
                </span>
                <button
                  type="button"
                  className="btn btn-primary btn-sm px-4 fw-semibold"
                  onClick={() => setIsOpen(false)}
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Default Rating Column */}
        <div className="col-12 col-md-5">
          <label className="form-label small fw-semibold text-secondary d-block mb-1">
            Default Rating for Added Skills
          </label>
          <select
            className="form-select shadow-sm"
            style={{ minHeight: '38px' }}
            value={currentRating}
            onChange={(e) => setCurrentRating(Number(e.target.value))}
          >
            <option value="1">1 - Beginner (★☆☆☆☆)</option>
            <option value="2">2 - Elementary (★★☆☆☆)</option>
            <option value="3">3 - Intermediate (★★★☆☆)</option>
            <option value="4">4 - Advanced (★★★★☆)</option>
            <option value="5">5 - Expert (★★★★★)</option>
          </select>
        </div>
      </div>

      {/* Selected Skills Badges Area */}
      {selectedSkills.length > 0 && (
        <div className="mt-3 p-3 bg-light rounded-3 border">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <span className="small fw-bold text-dark text-uppercase tracking-wider">
              Tagged Skills ({selectedSkills.length})
            </span>
            <button
              type="button"
              className="btn btn-outline-danger btn-sm py-0 px-2 small"
              style={{ fontSize: '0.75rem' }}
              onClick={handleClearAll}
            >
              Clear All
            </button>
          </div>

          <div className="d-flex flex-wrap gap-2">
            {selectedSkills.map((s) => {
              const sName =
                availableSkills.find((item) => item.id === s.skill_id)?.name || `Skill #${s.skill_id}`;
              const ratingVal = s.rating || 3;
              return (
                <div
                  key={s.skill_id}
                  className="bg-white border rounded-3 p-1 px-2.5 d-inline-flex align-items-center gap-2 shadow-sm"
                  style={{ borderColor: '#cbd5e1' }}
                >
                  <span className="fw-semibold text-dark small">{sName}</span>

                  {/* Interactive Star Rating Selector */}
                  <div
                    className="d-inline-flex align-items-center bg-light px-1.5 py-0.5 rounded border border-secondary-subtle"
                    title="Click any star to change proficiency"
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span
                        key={star}
                        role="button"
                        tabIndex={0}
                        onClick={() => handleRatingChange(s.skill_id, star)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleRatingChange(s.skill_id, star);
                          }
                        }}
                        style={{
                          cursor: 'pointer',
                          fontSize: '0.95rem',
                          lineHeight: 1,
                          color: star <= ratingVal ? '#f59e0b' : '#cbd5e1',
                          padding: '0 1px'
                        }}
                        title={`Set to ${star} star${star > 1 ? 's' : ''}`}
                      >
                        ★
                      </span>
                    ))}
                    <span className="ms-1 small text-muted fw-bold" style={{ fontSize: '0.7rem' }}>
                      {ratingVal}★
                    </span>
                  </div>

                  {/* Remove Button */}
                  <button
                    type="button"
                    className="btn-close"
                    style={{ fontSize: '0.6rem' }}
                    onClick={() => handleRemove(s.skill_id)}
                    aria-label={`Remove ${sName}`}
                    title={`Remove ${sName}`}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
