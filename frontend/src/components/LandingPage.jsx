import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Upload, Cog, Clock, Shield, Users, Award, ArrowRight, Menu, X } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';

const LandingPage = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const features = [
    {
      icon: <Upload className="w-8 h-8 text-blue-600" />,
      title: "Easy File Upload",
      description: "Upload CAD files (.step, .dwg, .iges, .stl) and 2D drawings (.pdf, .doc) instantly",
      image: "https://images.unsplash.com/photo-1758873263563-5ba4aa330799"
    },
    {
      icon: <Cog className="w-8 h-8 text-green-600" />,
      title: "CNC & 3D Printing",
      description: "Professional CNC machining and 3D printing services with precision manufacturing",
      image: "https://images.unsplash.com/photo-1713371398485-7bde1bde9def"
    },
    {
      icon: <Clock className="w-8 h-8 text-orange-600" />,
      title: "Fast Turnaround",
      description: "Get accurate quotes within 24 hours and rapid project completion",
      image: "https://images.unsplash.com/photo-1758387836566-6a342434f5b4"
    },
    {
      icon: <Shield className="w-8 h-8 text-purple-600" />,
      title: "Quality Assurance",
      description: "ISO certified processes ensuring highest quality standards and precision",
      image: "https://images.unsplash.com/photo-1666618090858-fbcee636bd3e"
    }
  ];

  const stats = [
    { number: "500+", label: "Projects Completed" },
    { number: "24hr", label: "Average Quote Time" },
    { number: "99%", label: "Quality Rating" },
    { number: "50+", label: "Happy Clients" }
  ];

  const processes = [
    "CNC Machining",
    "3D Printing", 
    "Sheet Metal Fabrication",
    "Injection Molding",
    "Surface Finishing",
    "Assembly Services"
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/90 backdrop-blur-md border-b border-gray-200 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-2xl font-bold font-space-grotesk text-gray-900">
                  ShiaanX
                </h1>
              </div>
            </div>
            
            {/* Desktop Menu */}
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-8">
                <a href="#features" className="text-gray-700 hover:text-blue-600 transition-colors px-3 py-2 text-sm font-medium">
                  Services
                </a>
                <a href="#about" className="text-gray-700 hover:text-blue-600 transition-colors px-3 py-2 text-sm font-medium">
                  About
                </a>
                <a href="#contact" className="text-gray-700 hover:text-blue-600 transition-colors px-3 py-2 text-sm font-medium">
                  Contact
                </a>
              </div>
            </div>
            
            <div className="hidden md:flex items-center space-x-4">
              <Link to="/login">
                <Button variant="ghost" data-testid="nav-login-btn">
                  Login
                </Button>
              </Link>
              <Link to="/register">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white" data-testid="nav-register-btn">
                  Get Started
                </Button>
              </Link>
            </div>
            
            {/* Mobile menu button */}
            <div className="md:hidden">
              <Button 
                variant="ghost" 
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                data-testid="mobile-menu-btn"
              >
                {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </Button>
            </div>
          </div>
        </div>
        
        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-b border-gray-200">
            <div className="px-2 pt-2 pb-3 space-y-1">
              <a href="#features" className="block px-3 py-2 text-gray-700 hover:text-blue-600">
                Services
              </a>
              <a href="#about" className="block px-3 py-2 text-gray-700 hover:text-blue-600">
                About
              </a>
              <a href="#contact" className="block px-3 py-2 text-gray-700 hover:text-blue-600">
                Contact
              </a>
              <div className="pt-4 pb-2 space-y-2">
                <Link to="/login" className="block">
                  <Button variant="ghost" className="w-full" data-testid="mobile-login-btn">
                    Login
                  </Button>
                </Link>
                <Link to="/register" className="block">
                  <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white" data-testid="mobile-register-btn">
                    Get Started
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative pt-24 pb-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-indigo-50 to-cyan-50"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="fade-in">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold font-space-grotesk text-gray-900 leading-tight">
                Precision Manufacturing 
                <span className="gradient-text">Made Simple</span>
              </h1>
              <p className="mt-6 text-lg md:text-xl text-gray-600 leading-relaxed">
                Upload your designs, get instant quotes, and receive high-quality CNC machined parts and 3D printed prototypes. 
                Professional manufacturing services with unmatched precision and speed.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <Link to="/register">
                  <Button 
                    size="lg" 
                    className="bg-blue-600 hover:bg-blue-700 text-white btn-hover group px-8 py-3 text-lg"
                    data-testid="hero-get-started-btn"
                  >
                    Start Your Project
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Link to="/login">
                  <Button 
                    variant="outline" 
                    size="lg" 
                    className="border-gray-300 text-gray-700 hover:bg-gray-50 px-8 py-3 text-lg"
                    data-testid="hero-login-btn"
                  >
                    Login to Account
                  </Button>
                </Link>
              </div>
            </div>
            
            <div className="slide-up">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-2xl blur-3xl opacity-30 animate-pulse"></div>
                <img 
                  src="https://images.unsplash.com/photo-1713371398485-7bde1bde9def" 
                  alt="CNC Machining" 
                  className="relative rounded-2xl shadow-2xl w-full h-96 object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center scale-in" style={{animationDelay: `${index * 0.1}s`}}>
                <div className="text-3xl md:text-4xl font-bold text-white font-space-grotesk">
                  {stat.number}
                </div>
                <div className="text-gray-400 mt-2">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold font-space-grotesk text-gray-900 mb-4">
              Why Choose ShiaanX?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Industry-leading manufacturing services with cutting-edge technology and exceptional quality
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="card-hover bg-white border-0 shadow-lg" data-testid={`feature-card-${index}`}>
                <CardContent className="p-8">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      <div className="p-3 bg-gray-100 rounded-xl">
                        {feature.icon}
                      </div>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        {feature.title}
                      </h3>
                      <p className="text-gray-600 leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                  <div className="mt-6">
                    <img 
                      src={feature.image} 
                      alt={feature.title} 
                      className="w-full h-48 object-cover rounded-lg"
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Manufacturing Processes */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold font-space-grotesk text-gray-900 mb-4">
              Manufacturing Capabilities
            </h2>
            <p className="text-xl text-gray-600">
              Comprehensive manufacturing solutions for all your project needs
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            {processes.map((process, index) => (
              <div 
                key={index} 
                className="bg-gradient-to-r from-gray-50 to-gray-100 p-6 rounded-xl text-center hover:shadow-lg transition-all duration-300 interactive"
                data-testid={`process-${index}`}
              >
                <h3 className="font-semibold text-gray-900">{process}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-manufacturing text-white">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold font-space-grotesk mb-6">
            Ready to Start Your Next Project?
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Join hundreds of satisfied customers who trust ShiaanX for their manufacturing needs
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <Button 
                size="lg" 
                className="bg-white text-blue-600 hover:bg-gray-100 btn-hover px-8 py-3 text-lg font-semibold"
                data-testid="cta-register-btn"
              >
                Get Started Today
              </Button>
            </Link>
            <Link to="/login">
              <Button 
                variant="outline" 
                size="lg" 
                className="border-white text-white hover:bg-white hover:text-blue-600 px-8 py-3 text-lg font-semibold"
                data-testid="cta-login-btn"
              >
                Login to Account
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-xl font-bold font-space-grotesk mb-4">ShiaanX</h3>
              <p className="text-gray-400 leading-relaxed">
                Professional manufacturing services delivering precision, quality, and innovation for your projects.
              </p>
              <div className="mt-4">
                <p className="text-gray-400">Visit us at: www.shiaanx.com</p>
              </div>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Services</h4>
              <ul className="space-y-2 text-gray-400">
                <li>CNC Machining</li>
                <li>3D Printing</li>
                <li>Sheet Metal Fabrication</li>
                <li>Surface Finishing</li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Contact</h4>
              <div className="space-y-2 text-gray-400">
                <p>Email: info@shiaanx.com</p>
                <p>Phone: +1 (555) 123-4567</p>
                <p>Address: Manufacturing Excellence Center</p>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 ShiaanX. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;