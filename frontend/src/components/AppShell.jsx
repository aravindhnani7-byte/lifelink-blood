import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import EmergencyButton from './EmergencyButton';
import Footer from './Footer';
import Navbar from './Navbar';
import styles from './AppShell.module.css';

const AppShell = () => {
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const showEmergencyButton = isAuthenticated && !['/emergency', '/auth'].includes(location.pathname);

  return (
    <div className={styles.shell}>
      <div className={styles.orbOne} />
      <div className={styles.orbTwo} />
      <Navbar />
      <main>
        <Outlet />
      </main>
      <Footer />
      {showEmergencyButton ? <EmergencyButton /> : null}
    </div>
  );
};

export default AppShell;
