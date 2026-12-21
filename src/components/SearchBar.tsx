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
    <form onSubmit={handleSubmit}>
      <label htmlFor="character-search">Search characters</label>
      <input
        id="character-search"
        type="search"
        value={inputValue}
        onChange={(event) => setInputValue(event.target.value)}
        placeholder="e.g. Rick"
      />
      <button type="submit">Search</button>
      {inputValue && (
        <button type="button" onClick={handleReset}>
          Clear
        </button>
      )}
    </form>
  );
}
