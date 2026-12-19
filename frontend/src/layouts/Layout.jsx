import { Outlet } from 'react-router-dom';
import Background from '../components/Background';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Sidebar from './Sidebar';

export default function Layout() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <Background />
      <Navbar />
      <div className="relative z-10 flex flex-1">
        <Sidebar />
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
      <Footer />
    </div>
  );
}
