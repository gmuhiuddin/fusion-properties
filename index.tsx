import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  Search, MapPin, Bed, Bath, Move, Heart, Menu, X, 
  ArrowRight, Phone, Mail, Instagram, Facebook, Twitter,
  MessageSquare, Send, Loader2, Filter, Home, DollarSign,
  CheckCircle, Star
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

// --- Types ---

interface Property {
  id: string;
  title: string;
  price: number;
  location: string;
  type: 'House' | 'Apartment' | 'Villa' | 'Penthouse';
  beds: number;
  baths: number;
  sqft: number;
  image: string;
  gallery: string[];
  description: string;
  features: string[];
  agent: {
    name: string;
    image: string;
    phone: string;
  };
  isFeatured?: boolean;
}

// --- Mock Data ---

const PROPERTIES: Property[] = [
  {
    id: '1',
    title: "The Azure Penthouse",
    price: 4500000,
    location: "Miami Beach, FL",
    type: "Penthouse",
    beds: 4,
    baths: 4.5,
    sqft: 3200,
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1600",
    gallery: [
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1600",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=1600",
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&q=80&w=1600"
    ],
    description: "Experience the pinnacle of luxury in this oceanfront penthouse. Featuring floor-to-ceiling windows, a private wrap-around terrace, and custom Italian cabinetry.",
    features: ["Ocean View", "Private Elevator", "Smart Home System", "Rooftop Pool", "24/7 Concierge"],
    agent: {
      name: "Sarah Jenkins",
      image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200",
      phone: "+1 (305) 555-0123"
    },
    isFeatured: true
  },
  {
    id: '2',
    title: "Modern Hills Villa",
    price: 2800000,
    location: "Beverly Hills, CA",
    type: "Villa",
    beds: 5,
    baths: 6,
    sqft: 4500,
    image: "https://images.unsplash.com/photo-1600596542815-2a4d04774c13?auto=format&fit=crop&q=80&w=1600",
    gallery: [
      "https://images.unsplash.com/photo-1600596542815-2a4d04774c13?auto=format&fit=crop&q=80&w=1600",
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&q=80&w=1600"
    ],
    description: "A masterpiece of contemporary design nestled in the hills. This villa offers complete privacy, an infinity pool, and open-concept living spaces perfect for entertaining.",
    features: ["Infinity Pool", "Home Theater", "Wine Cellar", "Guest House", "Solar Power"],
    agent: {
      name: "Michael Ross",
      image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=200",
      phone: "+1 (310) 555-0199"
    },
    isFeatured: true
  },
  {
    id: '3',
    title: "Urban Loft Reserve",
    price: 1200000,
    location: "Tribeca, NY",
    type: "Apartment",
    beds: 2,
    baths: 2,
    sqft: 1800,
    image: "https://images.unsplash.com/photo-1600607686527-6fb886090705?auto=format&fit=crop&q=80&w=1600",
    gallery: ["https://images.unsplash.com/photo-1600607686527-6fb886090705?auto=format&fit=crop&q=80&w=1600"],
    description: "Industrial chic meets modern luxury. Exposed brick walls, high ceilings, and premium finishes make this loft a rare find in the heart of the city.",
    features: ["Exposed Brick", "Chef's Kitchen", "Doorman", "Gym", "Roof Deck"],
    agent: {
      name: "Jessica Chen",
      image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=200",
      phone: "+1 (212) 555-0155"
    },
    isFeatured: true
  },
  {
    id: '4',
    title: "Seaside Escape",
    price: 3100000,
    location: "Malibu, CA",
    type: "House",
    beds: 3,
    baths: 3,
    sqft: 2200,
    image: "https://images.unsplash.com/photo-1512915922686-57c11dde9b6b?auto=format&fit=crop&q=80&w=1600",
    gallery: ["https://images.unsplash.com/photo-1512915922686-57c11dde9b6b?auto=format&fit=crop&q=80&w=1600"],
    description: "Direct beach access and panoramic ocean views define this stunning Malibu residence. Features a large deck, master suite with balcony, and modern amenities.",
    features: ["Beach Access", "Ocean Views", "Deck", "Fireplace", "Gated Entry"],
    agent: {
      name: "David Miller",
      image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200",
      phone: "+1 (310) 555-0888"
    }
  },
  {
    id: '5',
    title: "Aspen Mountain Lodge",
    price: 5900000,
    location: "Aspen, CO",
    type: "Villa",
    beds: 6,
    baths: 7,
    sqft: 5500,
    image: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&q=80&w=1600",
    gallery: ["https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&q=80&w=1600"],
    description: "Luxury ski-in/ski-out lodge with breathtaking mountain views. Includes a heated pool, hot tub, home theater, and gourmet kitchen.",
    features: ["Ski-in/Ski-out", "Mountain View", "Heated Pool", "Hot Tub", "Home Theater"],
    agent: {
      name: "Emily Davis",
      image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200",
      phone: "+1 (970) 555-0444"
    }
  },
  {
    id: '6',
    title: "Historic Townhouse",
    price: 2400000,
    location: "Boston, MA",
    type: "House",
    beds: 4,
    baths: 3.5,
    sqft: 2800,
    image: "https://images.unsplash.com/photo-1505843513577-22bb7d21e455?auto=format&fit=crop&q=80&w=1600",
    gallery: ["https://images.unsplash.com/photo-1505843513577-22bb7d21e455?auto=format&fit=crop&q=80&w=1600"],
    description: "Beautifully restored historic townhouse in Beacon Hill. Original details blended with modern upgrades, including a renovated kitchen and central air.",
    features: ["Historic", "Renovated Kitchen", "Central Air", "Garden", "Fireplace"],
    agent: {
      name: "Robert Wilson",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
      phone: "+1 (617) 555-0222"
    }
  }
];

// --- Utilities ---

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(price);
};

// --- Components ---

const AIConcierge = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user' | 'model', text: string}[]>([
    { role: 'model', text: 'Hello! I am your Fusion Concierge. How can I assist you in finding your dream property today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      // Construct a context-aware system instruction
      const propertyContext = PROPERTIES.map(p => 
        `${p.title} (${p.type}): ${formatPrice(p.price)}, ${p.location}, ${p.beds} beds, ${p.baths} baths. Features: ${p.features.join(', ')}.`
      ).join('\n');

      const systemInstruction = `You are a helpful, professional, and sophisticated real estate agent for 'Fusion Real Estate'.
      Your tone is elegant, polite, and knowledgeable.
      
      Here is our current inventory of exclusive properties:
      ${propertyContext}
      
      If a user asks about properties, recommend specific ones from this list that match their criteria.
      If they ask about selling, explain our premium valuation process.
      Keep answers concise and helpful. Do not invent properties not on the list.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
            ...messages.map(m => ({ role: m.role, parts: [{ text: m.text }] })), // History
            { role: 'user', parts: [{ text: userMsg }]} // New message
        ],
        config: {
            systemInstruction: systemInstruction,
        }
      });

      const text = response.text || "I apologize, I'm having trouble connecting to our property database at the moment.";
      setMessages(prev => [...prev, { role: 'model', text }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: "I apologize, I am experiencing a temporary connection issue. Please try again or contact our agents directly." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 bg-fusion-gold hover:bg-fusion-goldHover text-white p-4 rounded-full shadow-2xl transition-all duration-300 hover:scale-105"
        aria-label="Chat with AI"
      >
        {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 w-80 md:w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden animate-fade-in-up" style={{ height: '500px' }}>
          <div className="bg-fusion-dark p-4 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <h3 className="text-white font-medium">Fusion Concierge</h3>
            </div>
            <span className="text-xs text-gray-400">Powered by Gemini</span>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${
                  msg.role === 'user' 
                    ? 'bg-fusion-dark text-white rounded-tr-none' 
                    : 'bg-white text-gray-800 shadow-sm border border-gray-100 rounded-tl-none'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm border border-gray-100 flex items-center space-x-2">
                  <Loader2 size={16} className="animate-spin text-fusion-gold" />
                  <span className="text-xs text-gray-500">Thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 bg-white border-t border-gray-100">
            <div className="flex items-center space-x-2">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask about listings..."
                className="flex-1 bg-gray-100 border-0 rounded-full px-4 py-2 text-sm focus:ring-2 focus:ring-fusion-gold focus:outline-none"
              />
              <button 
                onClick={handleSend}
                disabled={loading}
                className="p-2 bg-fusion-gold text-white rounded-full hover:bg-fusion-goldHover transition-colors disabled:opacity-50"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const Navbar = ({ setPage, page }: { setPage: (p: string) => void, page: string }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navClass = `fixed w-full z-40 transition-all duration-300 ${
    scrolled || page !== 'home' ? 'bg-white shadow-md py-3' : 'bg-transparent py-5'
  }`;

  const linkClass = (target: string) => `cursor-pointer font-medium transition-colors ${
    scrolled || page !== 'home' 
      ? (page === target ? 'text-fusion-gold' : 'text-slate-800 hover:text-fusion-gold') 
      : 'text-white hover:text-fusion-gold'
  }`;

  return (
    <nav className={navClass}>
      <div className="container mx-auto px-6 flex justify-between items-center">
        <div 
          onClick={() => setPage('home')}
          className={`text-2xl font-serif font-bold tracking-tighter cursor-pointer ${scrolled || page !== 'home' ? 'text-fusion-dark' : 'text-white'}`}
        >
          FUSION<span className="text-fusion-gold">.</span>
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center space-x-8">
          {['home', 'listings', 'sell', 'about', 'contact'].map((item) => (
            <div 
              key={item}
              onClick={() => setPage(item)}
              className={`${linkClass(item)} capitalize`}
            >
              {item}
            </div>
          ))}
        </div>

        <div className="hidden md:block">
            <button 
                onClick={() => setPage('contact')}
                className="bg-fusion-gold hover:bg-fusion-goldHover text-white px-6 py-2 rounded-full text-sm font-medium transition-colors"
            >
                Schedule Visit
            </button>
        </div>

        {/* Mobile Toggle */}
        <button className="md:hidden text-fusion-gold" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="absolute top-full left-0 w-full bg-white shadow-lg py-4 px-6 md:hidden flex flex-col space-y-4">
          {['home', 'listings', 'sell', 'about', 'contact'].map((item) => (
            <div 
              key={item}
              onClick={() => { setPage(item); setMobileMenuOpen(false); }}
              className="text-slate-800 font-medium capitalize py-2 border-b border-gray-100"
            >
              {item}
            </div>
          ))}
        </div>
      )}
    </nav>
  );
};

const Footer = () => (
  <footer className="bg-fusion-dark text-white pt-16 pb-8">
    <div className="container mx-auto px-6">
      <div className="grid md:grid-cols-4 gap-12 mb-12">
        <div>
          <h3 className="text-2xl font-serif font-bold mb-6">FUSION<span className="text-fusion-gold">.</span></h3>
          <p className="text-gray-400 text-sm leading-relaxed mb-6">
            Redefining luxury real estate with technology, integrity, and unparalleled service. Your dream home awaits.
          </p>
          <div className="flex space-x-4">
            <div className="p-2 bg-slate-800 rounded-full hover:bg-fusion-gold transition-colors cursor-pointer"><Instagram size={18} /></div>
            <div className="p-2 bg-slate-800 rounded-full hover:bg-fusion-gold transition-colors cursor-pointer"><Facebook size={18} /></div>
            <div className="p-2 bg-slate-800 rounded-full hover:bg-fusion-gold transition-colors cursor-pointer"><Twitter size={18} /></div>
          </div>
        </div>
        
        <div>
          <h4 className="font-bold mb-6">Quick Links</h4>
          <ul className="space-y-3 text-gray-400 text-sm">
            <li className="hover:text-fusion-gold cursor-pointer">Buy Properties</li>
            <li className="hover:text-fusion-gold cursor-pointer">Sell Your Home</li>
            <li className="hover:text-fusion-gold cursor-pointer">Rentals</li>
            <li className="hover:text-fusion-gold cursor-pointer">Mortgage Calculator</li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold mb-6">Contact</h4>
          <ul className="space-y-3 text-gray-400 text-sm">
            <li className="flex items-center space-x-3"><MapPin size={16} /> <span>123 Luxury Ave, Beverly Hills, CA</span></li>
            <li className="flex items-center space-x-3"><Phone size={16} /> <span>+1 (800) 555-FUSION</span></li>
            <li className="flex items-center space-x-3"><Mail size={16} /> <span>concierge@fusion.com</span></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold mb-6">Newsletter</h4>
          <p className="text-gray-400 text-sm mb-4">Subscribe for exclusive off-market listings.</p>
          <div className="flex">
            <input type="email" placeholder="Email Address" className="bg-slate-800 border-none text-sm px-4 py-2 w-full focus:ring-1 focus:ring-fusion-gold rounded-l-md outline-none" />
            <button className="bg-fusion-gold text-white px-4 py-2 rounded-r-md hover:bg-fusion-goldHover"><ArrowRight size={18} /></button>
          </div>
        </div>
      </div>
      <div className="border-t border-slate-800 pt-8 text-center text-gray-500 text-sm">
        © 2024 Fusion Real Estate. All rights reserved.
      </div>
    </div>
  </footer>
);

const PropertyCard: React.FC<{ property: Property, onClick: (id: string) => void }> = ({ property, onClick }) => (
  <div 
    onClick={() => onClick(property.id)}
    className="group bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden border border-gray-100"
  >
    <div className="relative h-64 overflow-hidden">
      <img 
        src={property.image} 
        alt={property.title} 
        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
      />
      <div className="absolute top-4 left-4 bg-fusion-dark/80 backdrop-blur-sm text-white px-3 py-1 text-xs font-medium rounded-full uppercase tracking-wider">
        {property.type}
      </div>
      <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-2 group-hover:translate-y-0">
        <Heart className="text-fusion-dark hover:text-fusion-gold" size={20} />
      </div>
    </div>
    <div className="p-6">
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-lg font-bold text-slate-800 group-hover:text-fusion-gold transition-colors">{property.title}</h3>
        <span className="text-fusion-gold font-bold font-serif text-lg">{formatPrice(property.price)}</span>
      </div>
      <div className="flex items-center text-gray-500 text-sm mb-4">
        <MapPin size={14} className="mr-1" /> {property.location}
      </div>
      <div className="flex items-center justify-between border-t border-gray-100 pt-4 text-sm text-gray-600">
        <div className="flex items-center space-x-1"><Bed size={16} /> <span>{property.beds} Beds</span></div>
        <div className="flex items-center space-x-1"><Bath size={16} /> <span>{property.baths} Baths</span></div>
        <div className="flex items-center space-x-1"><Move size={16} /> <span>{property.sqft.toLocaleString()} sqft</span></div>
      </div>
    </div>
  </div>
);

// --- Pages ---

const HomePage = ({ setPage, setSelectedPropertyId }: any) => {
  return (
    <div>
      {/* Hero */}
      <div className="relative h-[90vh] flex items-center justify-center">
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=2000" 
            alt="Hero Luxury Home" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/60"></div>
        </div>
        
        <div className="relative z-10 container mx-auto px-6 text-center text-white mt-16">
          <h1 className="text-4xl md:text-6xl font-serif font-bold mb-6 leading-tight animate-fade-in-up">
            Find Your Place in the <br /> <span className="text-fusion-gold">Extraordinary</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-200 mb-10 max-w-2xl mx-auto font-light">
            Discover a curated collection of the world's most desirable properties.
          </p>
          
          {/* Smart Search Bar */}
          <div className="bg-white p-4 rounded-2xl shadow-2xl max-w-4xl mx-auto flex flex-col md:flex-row gap-4 animate-fade-in-up delay-100">
            <div className="flex-1 border-b md:border-b-0 md:border-r border-gray-200 px-4 py-2 text-left">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Location</label>
              <input type="text" placeholder="City, Neighborhood, or Zip" className="w-full text-slate-800 font-medium focus:outline-none placeholder-gray-400" />
            </div>
            <div className="flex-1 border-b md:border-b-0 md:border-r border-gray-200 px-4 py-2 text-left">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Property Type</label>
              <select className="w-full text-slate-800 font-medium focus:outline-none bg-transparent">
                <option>All Types</option>
                <option>House</option>
                <option>Apartment</option>
                <option>Villa</option>
              </select>
            </div>
            <div className="flex-1 px-4 py-2 text-left">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Price Range</label>
              <select className="w-full text-slate-800 font-medium focus:outline-none bg-transparent">
                <option>Any Price</option>
                <option>$500k - $1M</option>
                <option>$1M - $5M</option>
                <option>$5M+</option>
              </select>
            </div>
            <button 
                onClick={() => setPage('listings')}
                className="bg-fusion-dark hover:bg-slate-800 text-white rounded-xl px-8 py-3 font-medium transition-colors flex items-center justify-center"
            >
              <Search size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-white py-16 border-b border-gray-100">
        <div className="container mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
                { val: '$2.5B+', label: 'Properties Sold' },
                { val: '15+', label: 'Years Experience' },
                { val: '3000+', label: 'Happy Clients' },
                { val: '50+', label: 'Awards Won' },
            ].map((stat, i) => (
                <div key={i} className="space-y-2">
                    <div className="text-4xl font-serif font-bold text-fusion-gold">{stat.val}</div>
                    <div className="text-gray-500 text-sm font-medium uppercase tracking-wide">{stat.label}</div>
                </div>
            ))}
        </div>
      </div>

      {/* Featured Listings */}
      <section className="py-24 bg-fusion-light">
        <div className="container mx-auto px-6">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl font-serif font-bold text-fusion-dark mb-4">Featured Properties</h2>
              <p className="text-gray-600">Handpicked selections for the discerning buyer.</p>
            </div>
            <button 
                onClick={() => setPage('listings')}
                className="hidden md:flex items-center space-x-2 text-fusion-gold font-medium hover:text-fusion-goldHover transition-colors"
            >
              <span>View All</span> <ArrowRight size={16} />
            </button>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {PROPERTIES.slice(0, 3).map(p => (
              <PropertyCard 
                key={p.id} 
                property={p} 
                onClick={(id) => { setSelectedPropertyId(id); setPage('details'); }} 
              />
            ))}
          </div>

          <button 
            onClick={() => setPage('listings')}
            className="md:hidden w-full mt-8 border border-fusion-gold text-fusion-gold py-3 rounded-lg font-medium"
          >
            View All Properties
          </button>
        </div>
      </section>

      {/* Selling CTA */}
      <section className="py-24 bg-fusion-dark text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-10 pointer-events-none">
            {/* Abstract decorative graphic */}
             <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                <path fill="#D4AF37" d="M44.7,-76.4C58.9,-69.2,71.8,-59.1,81.6,-46.6C91.4,-34.1,98.1,-19.2,95.8,-4.9C93.5,9.4,82.2,23.1,70.9,34.4C59.6,45.7,48.3,54.6,36.2,62.5C24.1,70.4,11.2,77.3,-0.9,78.9C-13,80.5,-25,76.8,-35.6,69.5C-46.2,62.2,-55.4,51.3,-62.9,39.3C-70.4,27.3,-76.2,14.2,-75.4,1.4C-74.6,-11.4,-67.2,-23.9,-58.2,-34.4C-49.2,-44.9,-38.6,-53.4,-27.1,-62.5C-15.6,-71.6,-3.2,-81.3,7.9,-94.9L44.7,-76.4Z" transform="translate(100 100)" />
            </svg>
        </div>
        <div className="container mx-auto px-6 relative z-10 flex flex-col md:flex-row items-center justify-between">
            <div className="md:w-1/2 mb-10 md:mb-0">
                <h2 className="text-3xl md:text-4xl font-serif font-bold mb-6">Selling with Excellence</h2>
                <p className="text-gray-400 text-lg mb-8 leading-relaxed">
                    Maximize your property's value with our data-driven valuation strategies and exclusive global marketing network.
                </p>
                <button 
                    onClick={() => setPage('sell')}
                    className="bg-fusion-gold hover:bg-fusion-goldHover text-white px-8 py-3 rounded-full font-medium transition-transform transform hover:scale-105"
                >
                    Request Valuation
                </button>
            </div>
            <div className="md:w-1/3">
                 <div className="glass-panel p-8 rounded-2xl border border-white/10">
                    <h3 className="text-slate-900 font-bold mb-4">Why Fusion?</h3>
                    <ul className="space-y-4">
                        {['Professional Photography', 'Global Marketing', 'Premium Staging', 'Qualified Buyers'].map((item, i) => (
                            <li key={i} className="flex items-center space-x-3 text-slate-700">
                                <CheckCircle size={18} className="text-fusion-gold" />
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                 </div>
            </div>
        </div>
      </section>
    </div>
  );
};

const ListingsPage = ({ setSelectedPropertyId, setPage }: any) => {
  const [filterType, setFilterType] = useState('All');
  
  const filtered = filterType === 'All' 
    ? PROPERTIES 
    : PROPERTIES.filter(p => p.type === filterType);

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b border-gray-100 py-8">
        <div className="container mx-auto px-6">
          <h1 className="text-3xl font-serif font-bold text-fusion-dark mb-6">Discover Properties</h1>
          
          <div className="flex flex-wrap gap-4">
            {['All', 'House', 'Apartment', 'Villa', 'Penthouse'].map(type => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-6 py-2 rounded-full text-sm font-medium transition-colors ${
                  filterType === type 
                    ? 'bg-fusion-dark text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-12">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map(p => (
            <PropertyCard 
              key={p.id} 
              property={p} 
              onClick={(id) => { setSelectedPropertyId(id); setPage('details'); }} 
            />
          ))}
        </div>
      </div>
    </div>
  );
};

const PropertyDetailsPage = ({ id, setPage }: { id: string, setPage: any }) => {
  const property = PROPERTIES.find(p => p.id === id);
  const [activeImage, setActiveImage] = useState(0);

  if (!property) return <div>Property not found</div>;

  return (
    <div className="pt-20 min-h-screen bg-white">
      {/* Gallery */}
      <div className="h-[50vh] md:h-[70vh] relative bg-black">
        <img 
            src={property.gallery[activeImage] || property.image} 
            alt={property.title} 
            className="w-full h-full object-cover opacity-90"
        />
        <button 
            onClick={() => setPage('listings')}
            className="absolute top-6 left-6 bg-white/20 backdrop-blur-md p-2 rounded-full text-white hover:bg-white hover:text-fusion-dark transition-all"
        >
            <ArrowRight className="rotate-180" size={24} />
        </button>
        
        <div className="absolute bottom-6 right-6 flex space-x-2">
            {property.gallery.map((_, idx) => (
                <button 
                    key={idx}
                    onClick={() => setActiveImage(idx)}
                    className={`w-3 h-3 rounded-full transition-colors ${activeImage === idx ? 'bg-fusion-gold' : 'bg-white/50 hover:bg-white'}`}
                />
            ))}
        </div>
      </div>

      <div className="container mx-auto px-6 py-12">
        <div className="grid md:grid-cols-3 gap-12">
            <div className="md:col-span-2">
                <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-8">
                    <div>
                        <div className="flex items-center space-x-2 text-fusion-gold mb-2">
                            <Star size={16} fill="currentColor" />
                            <span className="text-sm font-bold tracking-wide uppercase">Luxury Listing</span>
                        </div>
                        <h1 className="text-4xl font-serif font-bold text-slate-900 mb-2">{property.title}</h1>
                        <div className="flex items-center text-gray-500">
                            <MapPin size={18} className="mr-2" />
                            {property.location}
                        </div>
                    </div>
                    <div className="mt-4 md:mt-0 text-3xl font-bold text-fusion-dark">
                        {formatPrice(property.price)}
                    </div>
                </div>

                <div className="flex space-x-8 border-y border-gray-100 py-6 mb-8">
                     <div className="text-center">
                        <div className="text-2xl font-bold text-slate-800">{property.beds}</div>
                        <div className="text-xs text-gray-500 uppercase">Bedrooms</div>
                     </div>
                     <div className="w-px bg-gray-200"></div>
                     <div className="text-center">
                        <div className="text-2xl font-bold text-slate-800">{property.baths}</div>
                        <div className="text-xs text-gray-500 uppercase">Bathrooms</div>
                     </div>
                     <div className="w-px bg-gray-200"></div>
                     <div className="text-center">
                        <div className="text-2xl font-bold text-slate-800">{property.sqft.toLocaleString()}</div>
                        <div className="text-xs text-gray-500 uppercase">Square Ft</div>
                     </div>
                </div>

                <div className="mb-10">
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Description</h3>
                    <p className="text-gray-600 leading-relaxed text-lg">{property.description}</p>
                </div>

                <div className="mb-10">
                    <h3 className="text-xl font-bold text-slate-900 mb-6">Amenities</h3>
                    <div className="grid grid-cols-2 gap-4">
                        {property.features.map((feature, idx) => (
                            <div key={idx} className="flex items-center space-x-3 text-gray-700 p-3 bg-gray-50 rounded-lg">
                                <CheckCircle size={18} className="text-fusion-gold" />
                                <span>{feature}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Sidebar Contact */}
            <div className="md:col-span-1">
                <div className="bg-white p-6 rounded-2xl shadow-xl border border-gray-100 sticky top-24">
                    <div className="flex items-center space-x-4 mb-6">
                        <img src={property.agent.image} alt={property.agent.name} className="w-16 h-16 rounded-full object-cover" />
                        <div>
                            <div className="font-bold text-slate-900">{property.agent.name}</div>
                            <div className="text-sm text-fusion-gold">Senior Agent</div>
                        </div>
                    </div>
                    
                    <form className="space-y-4">
                        <input type="text" placeholder="Your Name" className="w-full px-4 py-3 bg-gray-50 rounded-lg border-transparent focus:bg-white focus:ring-2 focus:ring-fusion-gold transition-all outline-none" />
                        <input type="email" placeholder="Email Address" className="w-full px-4 py-3 bg-gray-50 rounded-lg border-transparent focus:bg-white focus:ring-2 focus:ring-fusion-gold transition-all outline-none" />
                        <input type="tel" placeholder="Phone Number" className="w-full px-4 py-3 bg-gray-50 rounded-lg border-transparent focus:bg-white focus:ring-2 focus:ring-fusion-gold transition-all outline-none" />
                        <textarea placeholder="I am interested in this property..." rows={4} className="w-full px-4 py-3 bg-gray-50 rounded-lg border-transparent focus:bg-white focus:ring-2 focus:ring-fusion-gold transition-all outline-none"></textarea>
                        <button type="button" className="w-full bg-fusion-dark text-white py-3 rounded-lg font-medium hover:bg-slate-800 transition-colors">
                            Send Message
                        </button>
                    </form>

                    <div className="mt-6 pt-6 border-t border-gray-100 text-center">
                        <div className="text-sm text-gray-500 mb-2">Or call directly</div>
                        <a href={`tel:${property.agent.phone}`} className="text-lg font-bold text-fusion-dark hover:text-fusion-gold transition-colors block">
                            {property.agent.phone}
                        </a>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

const SellPage = () => (
    <div className="pt-24 min-h-screen bg-gray-50">
        <div className="container mx-auto px-6">
            <div className="max-w-3xl mx-auto text-center mb-16">
                <h1 className="text-4xl font-serif font-bold text-fusion-dark mb-4">Sell Your Property with Fusion</h1>
                <p className="text-lg text-gray-600">
                    Experience a seamless selling process tailored to your unique needs. We combine market expertise with innovative marketing to get you the best value.
                </p>
            </div>

            <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-16">
                <div className="grid md:grid-cols-2">
                    <div className="p-12">
                        <h2 className="text-2xl font-bold mb-6">Request a Valuation</h2>
                        <form className="space-y-6">
                             <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Property Address</label>
                                <input type="text" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-fusion-gold" placeholder="123 Main St" />
                             </div>
                             <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Property Type</label>
                                    <select className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-fusion-gold">
                                        <option>House</option>
                                        <option>Apartment</option>
                                        <option>Villa</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Bedrooms</label>
                                    <select className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-fusion-gold">
                                        <option>1</option>
                                        <option>2</option>
                                        <option>3</option>
                                        <option>4+</option>
                                    </select>
                                </div>
                             </div>
                             <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Contact Info</label>
                                <input type="email" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-fusion-gold" placeholder="email@example.com" />
                             </div>
                             <button className="w-full bg-fusion-gold hover:bg-fusion-goldHover text-white py-4 rounded-lg font-bold transition-colors">
                                Get Free Valuation
                             </button>
                        </form>
                    </div>
                    <div className="relative hidden md:block">
                        <img src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&q=80&w=1000" className="absolute inset-0 w-full h-full object-cover" alt="Interior" />
                        <div className="absolute inset-0 bg-fusion-dark/40"></div>
                        <div className="absolute bottom-12 left-12 right-12 text-white">
                            <h3 className="text-2xl font-serif font-bold mb-2">"Fusion sold our home in 2 weeks above asking price."</h3>
                            <p className="opacity-90">- The Anderson Family</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
);

const ContactPage = () => (
    <div className="pt-24 min-h-screen bg-gray-50">
         <div className="container mx-auto px-6 mb-16">
            <h1 className="text-4xl font-serif font-bold text-center text-fusion-dark mb-12">Contact Us</h1>
            
            <div className="grid md:grid-cols-3 gap-8">
                <div className="bg-white p-8 rounded-xl shadow-sm text-center">
                    <div className="w-12 h-12 bg-fusion-light rounded-full flex items-center justify-center mx-auto mb-4 text-fusion-gold">
                        <Phone />
                    </div>
                    <h3 className="font-bold text-lg mb-2">Call Us</h3>
                    <p className="text-gray-500 mb-4">Mon-Fri from 8am to 8pm</p>
                    <a href="#" className="text-fusion-dark font-medium hover:text-fusion-gold">+1 (800) 555-0123</a>
                </div>
                <div className="bg-white p-8 rounded-xl shadow-sm text-center">
                     <div className="w-12 h-12 bg-fusion-light rounded-full flex items-center justify-center mx-auto mb-4 text-fusion-gold">
                        <Mail />
                    </div>
                    <h3 className="font-bold text-lg mb-2">Email Us</h3>
                    <p className="text-gray-500 mb-4">We'll get back to you within 24h</p>
                    <a href="#" className="text-fusion-dark font-medium hover:text-fusion-gold">hello@fusion.com</a>
                </div>
                <div className="bg-white p-8 rounded-xl shadow-sm text-center">
                     <div className="w-12 h-12 bg-fusion-light rounded-full flex items-center justify-center mx-auto mb-4 text-fusion-gold">
                        <MapPin />
                    </div>
                    <h3 className="font-bold text-lg mb-2">Visit Us</h3>
                    <p className="text-gray-500 mb-4">Come have a coffee</p>
                    <a href="#" className="text-fusion-dark font-medium hover:text-fusion-gold">123 Luxury Lane, LA</a>
                </div>
            </div>
         </div>
    </div>
);

// --- Main App ---

const App = () => {
  const [page, setPage] = useState('home');
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);

  return (
    <div className="min-h-screen bg-white">
      <Navbar setPage={setPage} page={page} />
      
      <main>
        {page === 'home' && <HomePage setPage={setPage} setSelectedPropertyId={setSelectedPropertyId} />}
        {page === 'listings' && <ListingsPage setPage={setPage} setSelectedPropertyId={setSelectedPropertyId} />}
        {page === 'details' && selectedPropertyId && <PropertyDetailsPage id={selectedPropertyId} setPage={setPage} />}
        {page === 'sell' && <SellPage />}
        {page === 'contact' && <ContactPage />}
        {page === 'about' && (
            <div className="pt-32 text-center pb-32">
                <h1 className="text-4xl font-serif mb-4">About Fusion</h1>
                <p>We are the leaders in luxury real estate.</p>
                <button onClick={() => setPage('contact')} className="mt-8 text-fusion-gold font-bold">Get in touch</button>
            </div>
        )}
      </main>

      <Footer />
      <AIConcierge />
    </div>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);