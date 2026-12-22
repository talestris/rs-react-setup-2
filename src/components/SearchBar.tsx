import { type SubmitEvent, useState } from 'react';

interface SearchBarProps {
  initialSearch: string;
  onSearchSubmit: (value: string) => void;
}

export function SearchBar({ initialSearch, onSearchSubmit }: SearchBarProps) {
  const [inputValue, setInputValue] = useState(initialSearch);

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearchSubmit(inputValue.trim());
  };

  const handleReset = () => {
    setInputValue('');
    onSearchSubmit('');
  };

  return (
    <form onSubmit={handleSubmit} className="search-form">
      <label htmlFor="character-search" className="search-label">
        Search characters
      </label>
      <input
        id="character-search"
        type="search"
        value={inputValue}
        onChange={(event) => setInputValue(event.target.value)}
        placeholder="e.g. Rick"
        className="search-input"
      />
      <button type="submit" className="btn btn-primary">
        Search
      </button>
      {inputValue && (
        <button type="button" onClick={handleReset} className="btn btn-reset">
          Clear
        </button>
      )}
    </form>
  );
}
