import { Link } from 'react-router-dom';

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-50 via-white to-gray-100">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 backdrop-blur-md bg-white/70 border-b border-white/20 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link
            to="/"
            className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent"
          >
            Movie Explorer
          </Link>

          <div className="flex space-x-6 text-sm font-medium">
            <Link to="/" className="text-gray-700 hover:text-blue-600 transition">
              Movies
            </Link>
            <Link to="/actors" className="text-gray-700 hover:text-blue-600 transition">
              Actors
            </Link>
            <Link to="/directors" className="text-gray-700 hover:text-blue-600 transition">
              Directors
            </Link>
            <Link to="/favorites" className="text-gray-700 hover:text-blue-600 transition">
              Favorites
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow w-full">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white/70 backdrop-blur-md border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col md:flex-row justify-between items-center text-sm text-gray-600">
          <p>
            © 2026 <span className="font-semibold text-gray-800">Movie Explorer</span>
          </p>
          <p className="mt-2 md:mt-0">
            Built with <span className="font-medium">React</span> &{' '}
            <span className="font-medium">FastAPI</span>
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
