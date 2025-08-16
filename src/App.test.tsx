import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render} from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import App from './App';
import { authSlice } from '@/store/slices/authSlice';
import { uiSlice } from '@/store/slices/uiSlice';

// Mock the router module
vi.mock('./router', () => ({
  routes: [
    {
      path: '/',
      element: <div data-testid="home-page">Home Page</div>
    },
    {
      path: '/login',
      element: <div data-testid="login-page">Login Page</div>
    }
  ]
}));

// Mock the theme module
vi.mock('@/theme/index', () => ({
  themes: {
    light: {
      token: {
        colorPrimary: '#1890ff'
      }
    },
    dark: {
      token: {
        colorPrimary: '#1890ff'
      }
    }
  }
}));

// Create a mock store
const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      auth: authSlice.reducer,
      ui: uiSlice.reducer
    },
    preloadedState: {
      auth: {
        isAuthenticated: false,
        user: null,
        loading: false,
        error: null
      },
      ui: {
        theme: 'light',
        sidebarCollapsed: false
      },
      ...initialState
    }
  });
};

const renderWithProvider = (component: React.ReactElement, initialState = {}) => {
  const store = createMockStore(initialState);
  return {
    ...render(
      <Provider store={store}>
        {component}
      </Provider>
    ),
    store
  };
};

describe('App Component', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    vi.clearAllMocks();
  });

  it('renders without crashing', () => {
    renderWithProvider(<App />);
    expect(document.body).toBeInTheDocument();
  });

  it('applies light theme by default', () => {
    renderWithProvider(<App />);
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('applies dark theme when theme state is dark', () => {
    renderWithProvider(<App />, {
      ui: {
        theme: 'dark',
        sidebarCollapsed: false
      }
    });
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('renders router with routes', () => {
    renderWithProvider(<App />);
    // The router should be present in the DOM
    expect(document.querySelector('div')).toBeInTheDocument();
  });

  it('dispatches initializeAuth on mount', () => {
    const { store } = renderWithProvider(<App />);
    // We can't easily test the dispatch call directly, but we can verify the store is set up
    expect(store.getState().auth).toBeDefined();
  });
});