import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowRight, Sparkles, Bot, Syringe, Heart } from "lucide-react";
import "./index.css";

// Добавил недостающие CATEGORIES
const CATEGORIES = [
  { id: "botox", label: "Ботокс", icon: Bot },
  { id: "fillers", label: "Филлеры", icon: Syringe },
  { id: "quality", label: "Качество кожи", icon: Heart },
];

// Добавил простые Header и CategoryTabs (Cursor их урезал)
function Header() {
  return (
    <div className="text-center mb-8">
      <h1 className="text-3xl font-bold text-stone-900 flex items-center justify-center gap-2">
        Cosmo Clinic <Sparkles className="text-emerald-600" size={32} />
      </h1>
      <p className="text-stone-600 mt-2">Выберите услугу</p>
    </div>
  );
}

function CategoryTabs({ active, onSelect }) {
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
      {CATEGORIES.map((cat) => (
        <button
          key={cat.id}
          onClick={() => onSelect(cat.id)}
          className={`px-5 py-2 rounded-full font-medium transition ${
            active === cat.id
              ? "bg-stone-900 text-white"
              : "bg-stone-200 text-stone-700"
          }`}
        >
          <div className="flex items-center gap-2">
            <cat.icon size={18} />
            {cat.label}
          </div>
        </button>
      ))}
    </div>
  );
}

// Твой ServiceCard (оставил как был)
function ServiceCard({ service, onMore }) {
  return (
    <motion.div
      className="bg-white rounded-2xl shadow-sm overflow-hidden"
      whileTap={{ scale: 0.98 }}
    >
      <div className="relative h-48">
        <img
          src={service.image}
          alt={service.title}
          className="h-full w-full object-cover"
        />
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-stone-900">{service.title}</h3>
        <p className="text-sm text-stone-600 mt-1">{service.description}</p>
        <div className="flex items-center justify-between mt-3">
          <span className="text-xl font-bold text-emerald-700">{service.price}</span>
          <button
            onClick={() => onMore(service)}
            className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-stone-900"
          >
            Подробнее <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ServiceModal с фиксом Telegram (обернул в if, чтобы локально не крашило)
function ServiceModal({ service, onClose, onBook }) {
  useEffect(() => {
    if (!service) return;
    if (window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp;
      tg.MainButton.setText("Записаться");
      tg.MainButton.show();
      tg.MainButton.onClick(onBook);
      return () => {
        tg.MainButton.hide();
        tg.MainButton.offClick(onBook);
      };
    }
  }, [service, onBook]);

  if (!service) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-40 flex items-end md:items-center justify-center bg-black/30 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="w-full md:max-w-md bg-white rounded-t-3xl md:rounded-3xl shadow-xl overflow-hidden"
          initial={{ y: 50 }}
          animate={{ y: 0 }}
          exit={{ y: 50 }}
        >
          <div className="relative h-48 w-full">
            <img src={service.image} alt={service.title} className="h-full w-full object-cover" />
            <button onClick={onClose} className="absolute right-3 top-3 rounded-full bg-white/90 p-2 shadow">
              <X size={18} />
            </button>
          </div>
          <div className="p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-lg font-semibold text-stone-900">{service.title}</div>
                <div className="text-sm text-stone-500">
                  Категория: {CATEGORIES.find((c) => c.id === service.category)?.label || "Неизвестно"}
                </div>
              </div>
              <div className="text-base font-semibold text-emerald-700">{service.price}</div>
            </div>
            <div className="text-sm text-stone-700 leading-relaxed">{service.details}</div>
            <div className="space-y-2">
              <button onClick={onBook} className="w-full rounded-xl bg-stone-900 text-white py-3 font-semibold">
                Записаться
              </button>
              <button onClick={onClose} className="w-full rounded-xl border border-stone-200 bg-white py-3 font-medium text-stone-700">
                Закрыть
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  const [activeCategory, setActiveCategory] = useState("botox");
  const [selectedService, setSelectedService] = useState(null);

  useEffect(() => {
    if (window.Telegram?.WebApp) {
      window.Telegram.WebApp.ready();
      window.Telegram.WebApp.expand();
    }
  }, []);

  const filtered = useMemo(() => SERVICES.filter((s) => s.category === activeCategory), [activeCategory]);

  const handleBook = () => {
    if (!selectedService || !window.Telegram?.WebApp) return;
    const payload = { service: selectedService.title, price: selectedService.price };
    window.Telegram.WebApp.sendData(JSON.stringify(payload));
    window.Telegram.WebApp.close();
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-800">
      <div className="mx-auto max-w-md px-4 pb-16 pt-8">
        <Header />
        <CategoryTabs active={activeCategory} onSelect={setActiveCategory} />
        <div className="mt-6 grid grid-cols-1 gap-4">
          <AnimatePresence mode="popLayout">
            {filtered.map((service) => (
              <motion.div key={service.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <ServiceCard service={service} onMore={setSelectedService} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
      <ServiceModal service={selectedService} onClose={() => setSelectedService(null)} onBook={handleBook} />
    </div>
  );
}

// Твои SERVICES (оставил как был, они ок)
const SERVICES = [ /* твой массив из файла, вставь полностью */ ];