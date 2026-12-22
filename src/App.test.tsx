import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { fetchCharacterById, fetchCharacters } from './api/charactersApi';
import { App } from './App';
import { mockPage1Response, mockPage2Response, mockRick } from './test/fixtures';

vi.mock('./api/charactersApi.ts', () => ({
  fetchCharacters: vi.fn(),
  fetchCharacterById: vi.fn(),
}));

const mockedFetchCharacters = vi.mocked(fetchCharacters);
const mockedFetchCharacterById = vi.mocked(fetchCharacterById);

function setupDefaultMocks() {
  vi.clearAllMocks();
  mockedFetchCharacters.mockImplementation((page, search) => {
    if (search === 'empty') {
      return Promise.resolve({ kind: 'not-found' });
    }
    return Promise.resolve({
      kind: 'ok',
      data: page === 2 ? mockPage2Response : mockPage1Response,
    });
  });
  mockedFetchCharacterById.mockResolvedValue({ kind: 'ok', data: mockRick });
}

function renderApp(initialEntries: string[] = ['/']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <App />
    </MemoryRouter>,
  );
}

describe('Character Catalog list and pagination', () => {
  beforeEach(setupDefaultMocks);

  it('redirects from / to /characters?page=1 and paginates', async () => {
    const user = userEvent.setup();
    renderApp(['/']);

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByText('Summer Smith')).toBeInTheDocument();
    expect(screen.getByText('Page 2 of 2')).toBeInTheDocument();
  });

  it('normalizes invalid page param to 1', async () => {
    renderApp(['/characters?page=abc']);

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(mockedFetchCharacters).toHaveBeenCalledWith(1, '', expect.any(AbortSignal));
  });
});

describe('Character Catalog search and errors', () => {
  beforeEach(setupDefaultMocks);

  it('searches characters, shows empty state, and reset search', async () => {
    const user = userEvent.setup();
    renderApp(['/characters?page=2']);

    await user.type(await screen.findByLabelText('Search characters'), 'empty');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(await screen.findByText(/No characters found for "empty"/iu)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reset search' }));
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
  });

  it('renders error alert and retries fetch on list failure', async () => {
    const user = userEvent.setup();
    mockedFetchCharacters.mockRejectedValueOnce(new Error('Network down'));
    renderApp(['/characters?page=1']);

    expect(await screen.findByRole('alert')).toHaveTextContent('Network down');
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
  });
});

describe('Character detail, About, and 404 routes', () => {
  beforeEach(setupDefaultMocks);

  it('opens and closes character detail panel via Outlet', async () => {
    const user = userEvent.setup();
    renderApp(['/characters?page=1']);

    await user.click(await screen.findByRole('link', { name: /Rick Sanchez/iu }));
    const panel = await screen.findByRole('complementary', { name: 'Character details' });
    expect(panel).toHaveTextContent('Origin: Mock Earth (C-137)');

    await user.click(screen.getByRole('link', { name: 'Close' }));
    expect(
      screen.queryByRole('complementary', { name: 'Character details' }),
    ).not.toBeInTheDocument();
  });

  it('renders detail not-found, About page, and 404 page', async () => {
    mockedFetchCharacterById.mockResolvedValueOnce({ kind: 'not-found' });
    renderApp(['/characters/999?page=1']);
    expect(await screen.findByText('Character not found.')).toBeInTheDocument();

    renderApp(['/about']);
    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();

    renderApp(['/unknown-route']);
    expect(screen.getByRole('heading', { name: /404/iu })).toBeInTheDocument();
  });
});
