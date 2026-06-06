import React, { useState, useEffect, useRef } from 'react';
import { useDebounce } from '../../../shared/hooks/useDebounce';
import { apiClient } from '../../../shared/api/client';

interface AirportSuggestion {
  iata: string;
  name: string;
  city: string;
  country: string;
}

interface AirportSearchProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
}

export const AirportSearch: React.FC<AirportSearchProps> = ({
  label,
  value,
  onChange,
  error,
  placeholder,
}) => {
  const [inputValue, setInputValue] = useState(value);
  const [suggestions, setSuggestions] = useState<AirportSuggestion[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [statusText, setStatusText] = useState('Start typing to search airports');
  
  const debouncedQuery = useDebounce(inputValue, 300);
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync external value changes
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch suggestions from Snyco API
  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.length < 2) {
      setSuggestions([]);
      setStatusText('Start typing to search airports');
      return;
    }

    const fetchSuggestions = async () => {
      setIsLoading(true);
      setStatusText('Searching airports...');
      try {
        // Query the Snyco API endpoint (Option A / Option B)
        const response = await apiClient.get<AirportSuggestion[]>(`/airports/search`, {
          params: { q: debouncedQuery, limit: 8 },
        });
        
        if (response.data && response.data.length > 0) {
          setSuggestions(response.data);
          setStatusText('');
        } else {
          setSuggestions([]);
          setStatusText('No airports found');
        }
      } catch (err) {
        // Fallback for Option B (endpoint does not exist/fails)
        setSuggestions([]);
        setStatusText('Airport search is currently unavailable');
      } finally {
        setIsLoading(false);
      }
    };

    fetchSuggestions();
  }, [debouncedQuery]);

  const handleSelect = (iata: string, city: string, name: string) => {
    const formatted = `${city} — ${name} (${iata})`;
    setInputValue(formatted);
    onChange(iata); // Pass back the raw IATA code to the form parent
    setIsOpen(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);
    onChange(val); // Fallback: if not selected from suggestion, pass the typed text
    setIsOpen(true);
  };

  return (
    <div className="form-group" ref={containerRef}>
      <label className="form-label">{label}</label>
      <input
        type="text"
        className="input-control"
        value={inputValue}
        onChange={handleInputChange}
        onFocus={() => setIsOpen(true)}
        placeholder={placeholder}
        aria-label={label}
        aria-invalid={!!error}
      />
      {error && <span className="error-text">{error}</span>}
      
      {isOpen && (inputValue.length >= 2 || isLoading || statusText) && (
        <div className="autocomplete-dropdown" role="listbox">
          {isLoading && <div className="suggestion-empty">Searching airports...</div>}
          
          {!isLoading && statusText && (
            <div className="suggestion-empty">{statusText}</div>
          )}
          
          {!isLoading && suggestions.map((suggestion) => (
            <div
              key={suggestion.iata}
              role="option"
              className="suggestion-item"
              onClick={() => handleSelect(suggestion.iata, suggestion.city, suggestion.name)}
            >
              <span className="suggestion-label">
                {suggestion.city} — {suggestion.name}
              </span>
              <span className="suggestion-sub">{suggestion.iata}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default AirportSearch;
