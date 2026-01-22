import React, { useState } from 'react';

interface LoginViewProps {
  onLogin: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    setIsLoading(true);
    // Simulate network delay
    setTimeout(() => {
      onLogin();
    }, 800);
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#f0f4f9] font-sans">
      <div className="w-full max-w-[400px] md:max-w-[450px] bg-white p-10 md:p-12 rounded-[28px] shadow-sm flex flex-col items-center sm:border sm:border-[#dadce0]">
        
        {/* Google Logo */}
        <div className="mb-4">
            <svg viewBox="0 0 24 24" width="48" height="48" xmlns="http://www.w3.org/2000/svg">
                <g transform="matrix(1, 0, 0, 1, 27.009001, -39.238998)">
                    <path fill="#4285F4" d="M -3.264 51.509 C -3.264 50.719 -3.334 49.969 -3.454 49.239 L -14.754 49.239 L -14.754 53.749 L -8.284 53.749 C -8.574 55.229 -9.424 56.479 -10.684 57.329 L -10.684 60.329 L -6.824 60.329 C -4.564 58.239 -3.264 55.159 -3.264 51.509 Z" />
                    <path fill="#34A853" d="M -14.754 63.239 C -11.514 63.239 -8.804 62.159 -6.824 60.329 L -10.684 57.329 C -11.764 58.049 -13.134 58.489 -14.754 58.489 C -17.884 58.489 -20.534 56.379 -21.484 53.529 L -25.464 53.529 L -25.464 56.619 C -23.494 60.539 -19.444 63.239 -14.754 63.239 Z" />
                    <path fill="#FBBC05" d="M -21.484 53.529 C -21.734 52.809 -21.864 52.039 -21.864 51.239 C -21.864 50.439 -21.734 49.669 -21.484 48.949 L -21.484 45.859 L -25.464 45.859 C -26.284 47.489 -26.754 49.299 -26.754 51.239 C -26.754 53.179 -26.284 54.989 -25.464 56.619 L -21.484 53.529 Z" />
                    <path fill="#EA4335" d="M -14.754 43.989 C -12.984 43.989 -11.404 44.599 -10.154 45.799 L -6.734 42.379 C -8.804 40.449 -11.514 39.239 -14.754 39.239 C -19.444 39.239 -23.494 41.939 -25.464 45.859 L -21.484 48.949 C -20.534 46.099 -17.884 43.989 -14.754 43.989 Z" />
                </g>
            </svg>
        </div>

        <h1 className="text-[24px] font-normal text-[#1f1f1f] mb-2">Sign in</h1>
        <p className="text-[16px] text-[#1f1f1f] mb-10">to continue to Gemini</p>

        <form onSubmit={handleSubmit} className="w-full flex flex-col">
            <div className="relative mb-2">
                <input
                    type="email"
                    id="email"
                    className="block px-3 pb-2.5 pt-4 w-full text-sm text-gray-900 bg-transparent rounded-[4px] border border-[#747775] appearance-none focus:outline-none focus:ring-0 focus:border-[#0b57d0] peer h-[56px]"
                    placeholder=" "
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                <label
                    htmlFor="email"
                    className="absolute text-[16px] text-[#747775] duration-300 transform -translate-y-4 scale-75 top-2 z-10 origin-[0] bg-white px-2 peer-focus:px-2 peer-focus:text-[#0b57d0] peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-4 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto start-1"
                >
                    Email or phone
                </label>
            </div>
            
            <div className="mb-12">
                <a href="#" className="text-[14px] font-medium text-[#0b57d0] hover:bg-[#f0f4f9] px-1 py-0.5 rounded">
                    Forgot email?
                </a>
            </div>

            <div className="text-[14px] text-[#444746] mb-8 leading-relaxed">
                Not your computer? Use Guest mode to sign in privately. <br/>
                <a href="#" className="font-medium text-[#0b57d0] hover:underline">Learn more about using Guest mode</a>
            </div>

            <div className="flex justify-between items-center w-full mt-auto">
                <button type="button" className="text-[14px] font-medium text-[#0b57d0] hover:bg-[#f0f4f9] px-6 py-2 rounded-full transition-colors">
                    Create account
                </button>
                <button 
                    type="submit" 
                    className="bg-[#0b57d0] text-white text-[14px] font-medium px-6 py-2 rounded-full hover:bg-[#0b57d0]/90 transition-shadow shadow-sm hover:shadow-md"
                    disabled={isLoading}
                >
                    {isLoading ? 'Signing in...' : 'Next'}
                </button>
            </div>
        </form>
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-x-8 gap-y-2 max-w-[450px]">
          <div className="flex items-center text-[12px] text-[#444746] hover:bg-[#e1e5ea] px-3 py-1.5 rounded cursor-pointer">
              English (United States)
              <svg className="ml-4 w-3 h-3" viewBox="0 0 10 5" fill="none">
                  <path d="M0 0L5 5L10 0H0Z" fill="currentColor"/>
              </svg>
          </div>
          <div className="flex gap-6">
              <a href="#" className="text-[12px] text-[#444746] hover:bg-[#e1e5ea] px-3 py-1.5 rounded">Help</a>
              <a href="#" className="text-[12px] text-[#444746] hover:bg-[#e1e5ea] px-3 py-1.5 rounded">Privacy</a>
              <a href="#" className="text-[12px] text-[#444746] hover:bg-[#e1e5ea] px-3 py-1.5 rounded">Terms</a>
          </div>
      </div>
    </div>
  );
};