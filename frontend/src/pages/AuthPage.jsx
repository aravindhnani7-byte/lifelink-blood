import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import QuoteStrip from '../components/QuoteStrip';
import { bloodGroups, quotes } from '../data/mockData';
import { useAuth } from '../context/AuthContext';
import { useGeoLocation } from '../hooks/useGeoLocation';
import styles from './AuthPage.module.css';

const initialRegisterForm = {
  name: '',
  email: '',
  password: '',
  bloodGroup: 'O+',
  role: 'donor',
  age: 24,
};

const getLocationFromAreaName = async (areaName) => {
  const trimmedQuery = areaName.trim();
  if (!trimmedQuery) {
    throw new Error('Type an area name to search.');
  }

  const endpoint = new URL('https://nominatim.openstreetmap.org/search');
  endpoint.searchParams.set('q', trimmedQuery);
  endpoint.searchParams.set('format', 'json');
  endpoint.searchParams.set('limit', '1');

  const response = await fetch(endpoint.toString(), {
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Unable to search location right now.');
  }

  const results = await response.json();
  if (!Array.isArray(results) || results.length === 0) {
    throw new Error('No matching area found. Try a city/locality/landmark name.');
  }

  const topResult = results[0];
  const lat = Number(topResult.lat);
  const lng = Number(topResult.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    throw new Error('Area found, but coordinates were invalid.');
  }

  return {
    lat,
    lng,
    label: topResult.display_name || trimmedQuery,
    sourceQuery: trimmedQuery.toLowerCase(),
  };
};

const AuthPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState(initialMode);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState(initialRegisterForm);
  const [locationMode, setLocationMode] = useState('gps');
  const [areaQuery, setAreaQuery] = useState('');
  const [areaLocation, setAreaLocation] = useState(null);
  const [areaError, setAreaError] = useState('');
  const [areaLoading, setAreaLoading] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register, isAuthenticated } = useAuth();
  const { coords, error: locationError, requestLocation } = useGeoLocation();

  useEffect(() => {
    setSearchParams(mode === 'register' ? { mode: 'register' } : {});
  }, [mode, setSearchParams]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const helperText = useMemo(
    () =>
      mode === 'login'
        ? 'Use your existing LifeLink account to access donor matching, emergency alerts, and health eligibility records.'
        : 'Create a donor or recipient account with GPS or area-name-based location. Exact coordinates stay protected. Admin accounts are provisioned separately.',
    [mode]
  );

  const searchAreaLocation = async (queryValue = areaQuery) => {
    setAreaLoading(true);
    setAreaError('');
    try {
      const resolvedLocation = await getLocationFromAreaName(queryValue);
      setAreaLocation(resolvedLocation);
      return resolvedLocation;
    } catch (lookupError) {
      setAreaLocation(null);
      setAreaError(lookupError.message || 'Could not fetch coordinates for that area.');
      return null;
    } finally {
      setAreaLoading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    let locationPayload = coords;
    if (mode === 'register' && locationMode === 'area') {
      const trimmedQuery = areaQuery.trim();
      if (!trimmedQuery) {
        setError('Search your area name to continue.');
        return;
      }

      const normalizedQuery = trimmedQuery.toLowerCase();
      const hasFreshAreaResult = areaLocation && areaLocation.sourceQuery === normalizedQuery;
      const resolvedArea = hasFreshAreaResult ? areaLocation : await searchAreaLocation(trimmedQuery);
      if (!resolvedArea) {
        setError('Please search and confirm a valid area name.');
        return;
      }

      locationPayload = {
        lat: resolvedArea.lat,
        lng: resolvedArea.lng,
      };
    }

    setLoading(true);

    try {
      if (mode === 'login') {
        await login(loginForm);
      } else {
        await register({
          ...registerForm,
          age: Number(registerForm.age),
          location: locationPayload,
        });
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Unable to continue. Please verify your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section container">
      <div className={styles.layout}>
        <div className={`${styles.panel} surface`}>
          <div className={styles.tabRow}>
            <button type="button" className={mode === 'login' ? 'button' : 'buttonGhost'} onClick={() => setMode('login')}>
              Login
            </button>
            <button type="button" className={mode === 'register' ? 'button' : 'buttonGhost'} onClick={() => setMode('register')}>
              Register
            </button>
          </div>

          <div className="pageIntro">
            <span className="badge">Secure access</span>
            <h1>{mode === 'login' ? 'Welcome back to LifeLink' : 'Create your LifeLink profile'}</h1>
            <p>{helperText}</p>
          </div>

          <form className="stackLg" onSubmit={handleSubmit}>
            {mode === 'register' ? (
              <div className="formGrid">
                <label className="label">
                  Full name
                  <input
                    className="input"
                    value={registerForm.name}
                    onChange={(event) => setRegisterForm((current) => ({ ...current, name: event.target.value }))}
                    required
                  />
                </label>
                <label className="label">
                  Email
                  <input
                    className="input"
                    type="email"
                    value={registerForm.email}
                    onChange={(event) => setRegisterForm((current) => ({ ...current, email: event.target.value }))}
                    required
                  />
                </label>
                <label className="label">
                  Password
                  <input
                    className="input"
                    type="password"
                    minLength="6"
                    value={registerForm.password}
                    onChange={(event) => setRegisterForm((current) => ({ ...current, password: event.target.value }))}
                    required
                  />
                </label>
                <label className="label">
                  Age
                  <input
                    className="input"
                    type="number"
                    min="18"
                    max="65"
                    value={registerForm.age}
                    onChange={(event) => setRegisterForm((current) => ({ ...current, age: event.target.value }))}
                    required
                  />
                </label>
                <label className="label">
                  Blood group
                  <select
                    className="select"
                    value={registerForm.bloodGroup}
                    onChange={(event) => setRegisterForm((current) => ({ ...current, bloodGroup: event.target.value }))}
                  >
                    {bloodGroups.map((group) => (
                      <option key={group} value={group}>
                        {group}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="label">
                  Role
                  <select
                    className="select"
                    value={registerForm.role}
                    onChange={(event) => setRegisterForm((current) => ({ ...current, role: event.target.value }))}
                  >
                    <option value="donor">Donor</option>
                    <option value="recipient">Recipient</option>
                  </select>
                </label>
              </div>
            ) : (
              <div className="stackMd">
                <label className="label">
                  Email
                  <input
                    className="input"
                    type="email"
                    value={loginForm.email}
                    onChange={(event) => setLoginForm((current) => ({ ...current, email: event.target.value }))}
                    required
                  />
                </label>
                <label className="label">
                  Password
                  <input
                    className="input"
                    type="password"
                    minLength="6"
                    value={loginForm.password}
                    onChange={(event) => setLoginForm((current) => ({ ...current, password: event.target.value }))}
                    required
                  />
                </label>
              </div>
            )}

            {mode === 'register' ? (
              <div className={styles.noticeRow}>
                <div className="subtlePanel">
                  <strong>Location for donor matching</strong>
                  <div className={styles.locationModeRow}>
                    <label className={styles.locationOption}>
                      <input
                        type="radio"
                        name="locationMode"
                        value="gps"
                        checked={locationMode === 'gps'}
                        onChange={() => setLocationMode('gps')}
                      />
                      Use current GPS
                    </label>
                    <label className={styles.locationOption}>
                      <input
                        type="radio"
                        name="locationMode"
                        value="area"
                        checked={locationMode === 'area'}
                        onChange={() => setLocationMode('area')}
                      />
                      Search area name
                    </label>
                  </div>

                  {locationMode === 'gps' ? (
                    <p>
                      {locationError || `Approximate coordinates ready: ${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)}`}
                    </p>
                  ) : (
                    <div className={styles.areaSearchGrid}>
                      <label className="label">
                        Area name
                        <input
                          className="input"
                          value={areaQuery}
                          placeholder="Ex: Koramangala, Bengaluru"
                          onChange={(event) => {
                            const nextQuery = event.target.value;
                            setAreaQuery(nextQuery);
                            setAreaError('');
                            if (areaLocation && areaLocation.sourceQuery !== nextQuery.trim().toLowerCase()) {
                              setAreaLocation(null);
                            }
                          }}
                          required={locationMode === 'area'}
                        />
                      </label>
                      <button type="button" className="buttonGhost" onClick={() => searchAreaLocation()} disabled={areaLoading}>
                        {areaLoading ? 'Searching area...' : 'Search area'}
                      </button>
                      {areaError ? <p className={styles.areaError}>{areaError}</p> : null}
                      {areaLocation ? (
                        <p className={styles.areaSuccess}>
                          Selected: {areaLocation.label} ({areaLocation.lat.toFixed(4)}, {areaLocation.lng.toFixed(4)})
                        </p>
                      ) : null}
                    </div>
                  )}
                </div>
                {locationMode === 'gps' ? (
                  <button type="button" className="buttonGhost" onClick={requestLocation}>
                    Refresh GPS
                  </button>
                ) : null}
              </div>
            ) : null}

            {error ? <p className={styles.error}>{error}</p> : null}

            <button type="submit" className="button" disabled={loading}>
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign in securely' : 'Create account'}
            </button>
          </form>
        </div>

        <div className={`${styles.sidebar} flow`}>
          <div className="surface subtlePanel">
            <h3>Preview credentials after seeding</h3>
            <p><strong>Admin:</strong> admin@lifelink.app / Password123!</p>
            <p><strong>Donor:</strong> donor.riya@lifelink.app / Password123!</p>
          </div>
          <QuoteStrip quotes={quotes.slice(0, 2)} />
          <div className="surface subtlePanel">
            <h3>What happens next</h3>
            <p>Login unlocks donor matching, secure contact requests, verified camp signups, emergency alerts, and organ pledge tracking.</p>
            <Link to="/awareness" className="buttonSecondary">Read organ donation myths vs facts</Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AuthPage;
