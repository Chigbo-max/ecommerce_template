import { Outlet } from "react-router-dom";
import Navbar from '../Navbar';
import Footer from '../Footer';
import WhatsAppButton from '../WhatsAppButton';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated } from '../../features/auth/authSlice';

function Layout() {
    const isAuthenticated = useSelector(selectIsAuthenticated);

    return (
        <div className="min-h-screen bg-[#EDEFEB]">
            <Navbar />
            <main className="pt-16">
                <Outlet />
            </main>
            <Footer />
            <WhatsAppButton />
        </div>
    );
}

export default Layout;