import { apiUrl, isApiRequest } from './api-url';
import { toHttpParams } from './query-params';

describe('toHttpParams', () => {
  it('keeps values and skips empty ones', () => {
    const params = toHttpParams({ page: 2, pageSize: 10, search: '  eng ', type: null, status: undefined, departmentId: '' });

    expect(params.keys()).toEqual(['page', 'pageSize', 'search']);
    expect(params.get('search')).toBe('eng');
    expect(params.get('page')).toBe('2');
  });

  it('sends booleans as text', () => {
    expect(toHttpParams({ withoutLogin: true }).get('withoutLogin')).toBe('true');
  });
});

describe('api urls', () => {
  it('builds urls under the api base', () => {
    expect(apiUrl('departments/lookup')).toBe('/api/departments/lookup');
  });

  it('recognises only api requests', () => {
    expect(isApiRequest('/api/auth/me')).toBe(true);
    expect(isApiRequest('/apix/other')).toBe(false);
    expect(isApiRequest('https://example.com/api/x')).toBe(false);
  });
});
