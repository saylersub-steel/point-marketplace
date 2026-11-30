import { useEffect, useMemo, useState } from "react";
import { supabase, testSupabaseConnection } from "./lib/supabase";
import {
  Search, Heart, Plus, MessageCircle, UserRound, House, SlidersHorizontal,
  MapPin, ChevronRight, X, Camera, Check, Globe2, Sparkles
} from "lucide-react";

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        ready: () => void;
        expand: () => void;
        setHeaderColor?: (color: string) => void;
        setBackgroundColor?: (color: string) => void;
        initData?: string;
        initDataUnsafe?: { user?: { first_name?: string; username?: string } };
      };
    };
  }
}

type Lang = "uk" | "ru" | "en";
type Category = "all" | "electronics" | "fashion" | "home" | "auto" | "other";
type Listing = {
  id: number; title: string; price: number; city: string; category: Exclude<Category, "all">;
  condition: string; image: string; seller: string; featured?: boolean;
};

const copy = {
  uk: {
    tagline: "Знаходь своє. Продавай легко.", search: "Знайти товар або бренд",
    categories: "Категорії", fresh: "Свіжі оголошення", all: "Усі", electronics: "Техніка",
    fashion: "Одяг", home: "Дім", auto: "Авто", other: "Інше", sell: "Продати",
    favorites: "Обране", messages: "Чати", profile: "Профіль", homeTab: "Головна",
    location: "Україна", condition: "Стан", new: "Новий", used: "Вживаний",
    addTitle: "Створити оголошення", itemName: "Назва товару", price: "Ціна, ₴",
    city: "Місто", publish: "Опублікувати", cancel: "Скасувати",
    demo: "Демо-режим: оголошення зберігається лише в цьому вікні.",
    noResults: "Нічого не знайдено. Спробуй інший запит.",
    saved: "Збережено", emptyFav: "Тут будуть твої обрані товари.",
    seller: "Продавець", contact: "Написати продавцю", close: "Закрити",
    category: "Категорія", choose: "Обери категорію", added: "Оголошення додано в демо"
  },
  ru: {
    tagline: "Находи своё. Продавай легко.", search: "Найти товар или бренд",
    categories: "Категории", fresh: "Свежие объявления", all: "Все", electronics: "Техника",
    fashion: "Одежда", home: "Дом", auto: "Авто", other: "Другое", sell: "Продать",
    favorites: "Избранное", messages: "Чаты", profile: "Профиль", homeTab: "Главная",
    location: "Украина", condition: "Состояние", new: "Новое", used: "Б/у",
    addTitle: "Создать объявление", itemName: "Название товара", price: "Цена, ₴",
    city: "Город", publish: "Опубликовать", cancel: "Отмена",
    demo: "Демо-режим: объявление хранится только в этом окне.",
    noResults: "Ничего не найдено. Попробуй другой запрос.",
    saved: "Сохранено", emptyFav: "Здесь будут избранные товары.",
    seller: "Продавец", contact: "Написать продавцу", close: "Закрыть",
    category: "Категория", choose: "Выбери категорию", added: "Объявление добавлено в демо"
  },
  en: {
    tagline: "Find your thing. Sell with ease.", search: "Search items or brands",
    categories: "Categories", fresh: "Latest listings", all: "All", electronics: "Electronics",
    fashion: "Fashion", home: "Home", auto: "Auto", other: "Other", sell: "Sell",
    favorites: "Saved", messages: "Chats", profile: "Profile", homeTab: "Home",
    location: "Ukraine", condition: "Condition", new: "New", used: "Used",
    addTitle: "Create a listing", itemName: "Item name", price: "Price, UAH",
    city: "City", publish: "Publish", cancel: "Cancel",
    demo: "Demo mode: this listing is stored only in this browser session.",
    noResults: "No results. Try another search.",
    saved: "Saved", emptyFav: "Your saved items will appear here.",
    seller: "Seller", contact: "Message seller", close: "Close",
    category: "Category", choose: "Choose a category", added: "Listing added to demo"
  }
};

const initialListings: Listing[] = [
  { id: 1, title: "iPhone 14 Pro, 256 GB", price: 24900, city: "Київ", category: "electronics", condition: "used", image: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=900&q=85", seller: "Andrii", featured: true },
  { id: 2, title: "Кросівки New Balance", price: 3200, city: "Львів", category: "fashion", condition: "new", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900&q=85", seller: "Marta" },
  { id: 3, title: "Крісло для дому", price: 4800, city: "Одеса", category: "home", condition: "used", image: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=900&q=85", seller: "Dmytro" },
  { id: 4, title: "Гірський велосипед", price: 7600, city: "Дніпро", category: "other", condition: "used", image: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=900&q=85", seller: "Oleh" },
  { id: 5, title: "Навушники Sony", price: 5100, city: "Харків", category: "electronics", condition: "new", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&q=85", seller: "Ira" },
  { id: 6, title: "Міський автомобіль", price: 285000, city: "Київ", category: "auto", condition: "used", image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=900&q=85", seller: "AutoHub" }
];
// Replace intentionally invalid demo image URLs with stable generic Unsplash image URLs.
initialListings[2].image = "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=900&q=85";
initialListings[4].image = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&q=85";

const categoryKeys: Category[] = ["all", "electronics", "fashion", "home", "auto", "other"];
const money = (n: number) => new Intl.NumberFormat("uk-UA").format(n) + " ₴";

export default function App() {
  const [lang, setLang] = useState<Lang>("uk");
  const [tab, setTab] = useState<"home" | "favorites" | "chats" | "profile">("home");
  const [category, setCategory] = useState<Category>("all");
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState<number[]>([]);
  const [listings, setListings] = useState(initialListings);
  const [selected, setSelected] = useState<Listing | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newCity, setNewCity] = useState("Київ");
  const [newCategory, setNewCategory] = useState<Exclude<Category, "all">>("other");

  const t = copy[lang];

useEffect(() => {
  const tg = window.Telegram?.WebApp;

  console.log("Telegram WebApp:", !!tg);
  console.log("Telegram initData:", !!tg?.initData);
  console.log("Telegram user:", tg?.initDataUnsafe?.user?.first_name);

  if (tg) {
    testSupabaseConnection();
    tg.ready();
    tg.expand();
    tg.setHeaderColor?.("#101010");
    tg.setBackgroundColor?.("#101010");
  }
}, []);

  const visible = useMemo(() => listings.filter(item => {
    const matchCategory = category === "all" || item.category === category;
    const matchQuery = (item.title + " " + item.city).toLowerCase().includes(query.toLowerCase());
    const matchTab = tab !== "favorites" || favorites.includes(item.id);
    return matchCategory && matchQuery && matchTab;
  }), [listings, category, query, tab, favorites]);

  const categoryLabel = (key: Category) => t[key];
  const toggleFavorite = (id: number) =>
    setFavorites(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id]);

  const publishDemo = () => {
    if (!newTitle.trim() || !newPrice.trim() || Number(newPrice) <= 0) return;
    const item: Listing = {
      id: Date.now(), title: newTitle.trim(), price: Number(newPrice), city: newCity,
      category: newCategory, condition: "used", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=85",
      seller: window.Telegram?.WebApp?.initDataUnsafe?.user?.first_name || "You"
    };
    item.image = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=85";
    setListings(old => [item, ...old]);
    setCategory("all"); setTab("home"); setQuery(""); setShowAdd(false);
    setNewTitle(""); setNewPrice("");
    window.alert(t.added);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-wrap">
          <div className="brand-mark">P<span>!</span></div>
          <div><div className="brand-name">POINT<span>!</span></div><div className="brand-tag">{t.tagline}</div></div>
        </div>
        <button className="language" onClick={() => setLang(l => l === "uk" ? "ru" : l === "ru" ? "en" : "uk")} aria-label="Change language">
          <Globe2 size={15}/>{lang.toUpperCase()}
        </button>
      </header>

      <main>
        <section className="hero">
          <div className="eyebrow"><Sparkles size={13}/> MARKETPLACE UKRAINE</div>
          <h1>{lang === "uk" ? <>Твій простір<br/>вигідних знахідок<span>.</span></> : lang === "ru" ? <>Твоё место<br/>выгодных находок<span>.</span></> : <>Your place for<br/>great finds<span>.</span></>}</h1>
          <p>{t.tagline}</p>
          <div className="search-box">
            <Search size={19}/>
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder={t.search}/>
            <button aria-label="Filters"><SlidersHorizontal size={18}/></button>
          </div>
          <div className="location-line"><MapPin size={14}/>{t.location}<span>·</span>{lang === "uk" ? "Уся країна" : lang === "ru" ? "Вся страна" : "Nationwide"}</div>
        </section>

        <section className="section">
          <div className="section-heading"><h2>{t.categories}</h2><span className="muted">{lang === "uk" ? "Обирай своє" : lang === "ru" ? "Выбирай своё" : "Explore"}</span></div>
          <div className="category-row">
            {categoryKeys.map(key => <button key={key} onClick={() => {setCategory(key); setTab("home");}} className={`category-chip ${category === key ? "active" : ""}`}>{categoryLabel(key)}</button>)}
          </div>
        </section>

        <section className="section listings-section">
          <div className="section-heading"><h2>{tab === "favorites" ? t.favorites : t.fresh}</h2><span className="count">{visible.length.toString().padStart(2, "0")}</span></div>
          {visible.length ? <div className="listing-grid">
            {visible.map(item => <article className="listing-card" key={item.id} onClick={() => setSelected(item)}>
              <div className="listing-image-wrap"><img src={item.image} alt={item.title} />
                {item.featured && <span className="featured">TOP</span>}
                <button className={`favorite-btn ${favorites.includes(item.id) ? "is-favorite" : ""}`} onClick={e => {e.stopPropagation(); toggleFavorite(item.id);}} aria-label="Save listing"><Heart size={17} fill={favorites.includes(item.id) ? "currentColor" : "none"}/></button>
              </div>
              <div className="listing-info"><div className="listing-price">{money(item.price)}</div><div className="listing-title">{item.title}</div><div className="listing-meta"><MapPin size={12}/>{item.city}<span>·</span>{item.condition === "new" ? t.new : t.used}</div></div>
            </article>)}
          </div> : <div className="empty-state">{tab === "favorites" ? t.emptyFav : t.noResults}</div>}
        </section>
      </main>

      <button className="sell-fab" onClick={() => setShowAdd(true)}><Plus size={19}/>{t.sell}</button>

      <nav className="bottom-nav">
        <button className={tab === "home" ? "selected" : ""} onClick={() => setTab("home")}><House/><span>{t.homeTab}</span></button>
        <button className={tab === "favorites" ? "selected" : ""} onClick={() => setTab("favorites")}><Heart/><span>{t.favorites}</span></button>
        <button className={tab === "chats" ? "selected" : ""} onClick={() => setTab("chats")}><MessageCircle/><span>{t.messages}</span></button>
        <button className={tab === "profile" ? "selected" : ""} onClick={() => setTab("profile")}><UserRound/><span>{t.profile}</span></button>
      </nav>

      {selected && <div className="overlay" onClick={() => setSelected(null)}><div className="detail-sheet" onClick={e => e.stopPropagation()}>
        <button className="close-btn" onClick={() => setSelected(null)}><X/></button>
        <img className="detail-image" src={selected.image} alt={selected.title}/>
        <div className="detail-content"><div className="listing-price large">{money(selected.price)}</div><h2>{selected.title}</h2><p className="listing-meta"><MapPin size={13}/>{selected.city} · {t.condition.toLowerCase()}: {selected.condition === "new" ? t.new : t.used}</p><div className="seller-line"><div className="seller-avatar">{selected.seller.slice(0,1).toUpperCase()}</div><div><b>{selected.seller}</b><small>{t.seller}</small></div></div><button className="primary-btn" onClick={() => window.alert("Demo: messaging will be connected in the next development step.")}><MessageCircle size={17}/>{t.contact}</button></div>
      </div></div>}

      {showAdd && <div className="overlay" onClick={() => setShowAdd(false)}><div className="form-sheet" onClick={e => e.stopPropagation()}>
        <div className="sheet-heading"><div><div className="eyebrow">POINT! SELLER</div><h2>{t.addTitle}</h2></div><button className="close-btn" onClick={() => setShowAdd(false)}><X/></button></div>
        <div className="photo-placeholder"><Camera/><span>{lang === "uk" ? "Фото буде доступне після підключення завантаження" : lang === "ru" ? "Загрузка фото подключается на следующем этапе" : "Photo upload will be added next"}</span></div>
        <label>{t.itemName}<input value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder={lang === "uk" ? "Наприклад, велосипед" : "e.g. bicycle"}/></label>
        <label>{t.price}<input type="number" min="1" value={newPrice} onChange={e => setNewPrice(e.target.value)} placeholder="2500"/></label>
        <label>{t.city}<input value={newCity} onChange={e => setNewCity(e.target.value)} /></label>
        <label>{t.category}<select value={newCategory} onChange={e => setNewCategory(e.target.value as Exclude<Category, "all">)}>{categoryKeys.filter(k => k !== "all").map(k => <option value={k} key={k}>{categoryLabel(k)}</option>)}</select></label>
        <p className="demo-note">{t.demo}</p>
        <div className="form-actions"><button className="secondary-btn" onClick={() => setShowAdd(false)}>{t.cancel}</button><button className="primary-btn" onClick={publishDemo}><Check size={16}/>{t.publish}</button></div>
      </div></div>}
    </div>
  );
}
