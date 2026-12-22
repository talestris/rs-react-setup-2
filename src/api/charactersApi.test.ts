import { ApiError, fetchCharacterById, fetchCharacters } from './charactersApi.ts';

const mockFetch = vi.fn<typeof fetch>();

const sampleCharacter = {
  id: 5,
  name: 'Jerry Smith',
  status: 'Alive' as const,
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: { name: 'Earth', url: '' },
  location: { name: 'Earth', url: '' },
  image: 'https://example.com',
};

describe('fetchCharacters', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', mockFetch);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns ok result and builds query with page and name', async () => {
    const payload = {
      info: { count: 1, pages: 1, next: null, prev: null },
      results: [sampleCharacter],
    };
    mockFetch.mockResolvedValue(new Response(JSON.stringify(payload), { status: 200 }));

    const result = await fetchCharacters(2, '  rick  ');

    expect(result).toEqual({ kind: 'ok', data: payload });
    const calledUrl = String(mockFetch.mock.calls[0]?.[0]);
    expect(calledUrl).toContain('/api/character');
    expect(calledUrl).toContain('page=2');
    expect(calledUrl).toContain('name=rick');
  });

  it('omits name parameter when search is empty and returns not-found on 404', async () => {
    mockFetch.mockResolvedValue(
      new Response(JSON.stringify({ error: 'Nothing' }), { status: 404 }),
    );

    const result = await fetchCharacters(999, '   ');

    expect(result).toEqual({ kind: 'not-found' });
    const calledUrl = String(mockFetch.mock.calls[0]?.[0]);
    expect(calledUrl).toContain('page=999');
    expect(calledUrl).not.toContain('name=');
  });

  it('throws ApiError with status on 500 response', async () => {
    mockFetch.mockResolvedValue(new Response('Server error', { status: 500 }));

    await expect(fetchCharacters(1, '')).rejects.toMatchObject({
      name: 'ApiError',
      status: 500,
    });
    await expect(fetchCharacters(1, '')).rejects.toBeInstanceOf(ApiError);
  });
});

describe('fetchCharacterById', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', mockFetch);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns ok result for existing character id', async () => {
    mockFetch.mockResolvedValue(new Response(JSON.stringify(sampleCharacter), { status: 200 }));

    const result = await fetchCharacterById('5');

    expect(result).toEqual({ kind: 'ok', data: sampleCharacter });
    expect(String(mockFetch.mock.calls[0]?.[0])).toContain('/api/character/5');
  });

  it('returns not-found on 404 and throws ApiError on 500', async () => {
    mockFetch.mockResolvedValueOnce(new Response(null, { status: 404 }));
    await expect(fetchCharacterById('99999')).resolves.toEqual({ kind: 'not-found' });

    mockFetch.mockResolvedValueOnce(new Response(null, { status: 500 }));
    await expect(fetchCharacterById('5')).rejects.toBeInstanceOf(ApiError);
  });
});
