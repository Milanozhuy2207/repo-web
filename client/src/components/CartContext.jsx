import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { CartContext } from './CartContextInstance';
import { api, getToken, setToken, clearToken } from '../services/api';
import { calcQuote, DEFAULT_SETTINGS } from '../utils/quote';

const CART_KEY = 'cart';

const loadCart = () => {
    try {
        const saved = JSON.parse(localStorage.getItem(CART_KEY));
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
};

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState(loadCart);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [marketplaceData, setMarketplaceData] = useState([]);
    const [services, setServices] = useState([]);
    const [promotions, setPromotions] = useState([]);
    const [settings, setSettings] = useState(DEFAULT_SETTINGS);
    const [isLoading, setIsLoading] = useState(true);

    // Lưu giỏ hàng để không mất khi tải lại trang
    useEffect(() => {
        localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
    }, [cartItems]);

    // Tải toàn bộ dữ liệu công khai từ API (Express + MongoDB)
    const refreshData = useCallback(async () => {
        const [channels, svc, promos, cfg] = await Promise.allSettled([
            api.getItems(),
            api.getServices(),
            api.getPromotions(),
            api.getSettings(),
        ]);

        const channelList = channels.status === 'fulfilled' ? channels.value : null;
        const serviceList = svc.status === 'fulfilled' ? svc.value : null;

        if (channelList) setMarketplaceData(channelList);
        if (serviceList) setServices(serviceList);
        if (promos.status === 'fulfilled') setPromotions(promos.value);
        if (cfg.status === 'fulfilled') setSettings({ ...DEFAULT_SETTINGS, ...cfg.value });
        if (!channelList) console.error('Không tải được dữ liệu marketplace:', channels.reason);

        // Đồng bộ giỏ hàng với giá mới nhất, bỏ các mục không còn tồn tại
        if (channelList && serviceList) {
            const catalog = new Map([...channelList, ...serviceList].map((i) => [i.id, i]));
            setCartItems((prev) =>
                prev.flatMap((item) => {
                    const fresh = catalog.get(item.id);
                    return fresh ? [{ ...fresh, image: fresh.image || item.image, quantity: item.quantity }] : [];
                })
            );
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        // Hoãn sang microtask để không setState đồng bộ trong thân effect
        Promise.resolve().then(refreshData);
    }, [refreshData]);

    // Admin Authentication state (JWT)
    const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(() => !!getToken());

    // Xác thực lại token đã lưu với server
    useEffect(() => {
        if (!getToken()) return;
        api.me().catch((err) => {
            if (err.status === 401 || err.status === 403) {
                clearToken();
                setIsAdminLoggedIn(false);
            }
        });
    }, []);

    // Theme state
    const [isDarkMode, setIsDarkMode] = useState(() => {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) {
            return savedTheme === 'dark';
        }
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
    });

    // Filter & Search states
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [followerRange, setFollowerRange] = useState('All');
    const [budgetRange, setBudgetRange] = useState('All');
    const [notification, setNotification] = useState(null);

    useEffect(() => {
        const root = window.document.documentElement;
        if (isDarkMode) {
            root.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            root.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }, [isDarkMode]);

    const toggleTheme = () => setIsDarkMode(!isDarkMode);

    const notify = (message) => {
        setNotification(message);
        setTimeout(() => setNotification(null), 3000);
    };

    const adminLogin = async (username, password) => {
        try {
            const { token } = await api.login(username, password);
            setToken(token);
            setIsAdminLoggedIn(true);
            return { ok: true };
        } catch (err) {
            return { ok: false, message: err.message };
        }
    };

    const adminLogout = () => {
        setIsAdminLoggedIn(false);
        clearToken();
    };

    // Bọc mọi thao tác admin: tự đăng xuất khi token hết hạn, báo lỗi thống nhất.
    // Trả về { ok, data }.
    const adminCall = async (fn, successMessage) => {
        try {
            const data = await fn();
            if (successMessage) notify(successMessage);
            return { ok: true, data };
        } catch (err) {
            if (err.status === 401 || err.status === 403) {
                clearToken();
                setIsAdminLoggedIn(false);
                notify('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại');
            } else {
                notify(err.message || 'Có lỗi xảy ra');
            }
            return { ok: false };
        }
    };

    // CRUD kênh marketplace
    const addMarketplaceItem = async (newItem) => {
        const res = await adminCall(() => api.createItem(newItem), `Đã thêm "${newItem.name}" thành công!`);
        if (res.ok) await refreshData();
    };

    const updateMarketplaceItem = async (id, updatedItem) => {
        const res = await adminCall(() => api.updateItem(id, updatedItem), 'Đã cập nhật thông tin kênh thành công!');
        if (res.ok) await refreshData();
    };

    const removeMarketplaceItem = async (id) => {
        const res = await adminCall(() => api.deleteItem(id), 'Đã xóa kênh thành công!');
        if (res.ok) await refreshData();
    };

    const trackView = (id) => {
        if (!id) return;
        api.trackView(id).catch(() => {});
    };

    const addToCart = (group) => {
        setCartItems(prevItems => {
            const existingItem = prevItems.find(item => item.id === group.id);
            if (existingItem) {
                notify(`Đã tăng số lượng "${group.name}" trong giỏ hàng!`);
                return prevItems.map(item =>
                    item.id === group.id ? { ...item, quantity: (item.quantity || 1) + 1 } : item
                );
            }
            notify(`Đã thêm "${group.name}" vào giỏ hàng!`);
            return [...prevItems, { ...group, quantity: 1 }];
        });
    };

    const updateQuantity = (id, newQuantity) => {
        if (newQuantity < 1) return;
        setCartItems(prevItems =>
            prevItems.map(item => item.id === id ? { ...item, quantity: newQuantity } : item)
        );
    };

    const removeFromCart = (id) => {
        setCartItems(prev => prev.filter(item => item.id !== id));
    };

    const clearCart = () => {
        setCartItems([]);
    };

    // Gửi yêu cầu báo giá: server tính tiền, lưu đơn và trả về đơn đã tạo
    const checkout = async (customer) => {
        const order = await api.createOrder(customer, cartItems);
        clearCart();
        refreshData();
        return order;
    };

    const quote = useMemo(
        () => calcQuote(cartItems, promotions, settings.vatPercent),
        [cartItems, promotions, settings.vatPercent]
    );

    const parseFollowers = (val) => {
        if (typeof val !== 'string') return 0;
        const normalizedVal = val.toUpperCase();
        const num = parseFloat(normalizedVal);
        if (isNaN(num)) return 0;
        if (normalizedVal.includes('M')) return num * 1000000;
        if (normalizedVal.includes('K')) return num * 1000;
        return num;
    };

    const filteredData = useMemo(() => {
        return marketplaceData
            .filter(item => {
                if (!item) return false;
                
                const name = item.name || '';
                const description = item.description || '';
                
                const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    description.toLowerCase().includes(searchTerm.toLowerCase());

                const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;

                // Follower filtering
                const followers = parseFollowers(item.followers);
                let matchesFollowers = true;
                if (followerRange === '< 200K') matchesFollowers = followers < 200000;
                else if (followerRange === '200K - 1M') matchesFollowers = followers >= 200000 && followers <= 1000000;
                else if (followerRange === '> 1M') matchesFollowers = followers > 1000000;

                // Budget filtering
                const price = Number(item.price) || 0;
                let matchesBudget = true;
                if (budgetRange === '< 2M') matchesBudget = price < 2000000;
                else if (budgetRange === '2M - 5M') matchesBudget = price >= 2000000 && price <= 5000000;
                else if (budgetRange === '> 5M') matchesBudget = price > 5000000;

                return matchesSearch && matchesCategory && matchesFollowers && matchesBudget;
            })
            .sort((a, b) => {
                // Sắp xếp theo followers giảm dần
                return parseFollowers(b.followers) - parseFollowers(a.followers);
            });
    }, [searchTerm, selectedCategory, followerRange, budgetRange, marketplaceData]);

    const categories = ['All', ...new Set(marketplaceData.map(item => item.category))];
    const followerOptions = ['All', '< 200K', '200K - 1M', '> 1M'];
    const budgetOptions = ['All', '< 2M', '2M - 5M', '> 5M'];

    return (
        <CartContext.Provider value={{
            cartItems,
            isCartOpen,
            setIsCartOpen,
            addToCart,
            removeFromCart,
            updateQuantity,
            clearCart,
            checkout,
            quote,
            searchTerm,
            setSearchTerm,
            selectedCategory,
            setSelectedCategory,
            followerRange,
            setFollowerRange,
            budgetRange,
            setBudgetRange,
            filteredData,
            categories,
            followerOptions,
            budgetOptions,
            notification,
            setNotification,
            notify,
            isDarkMode,
            toggleTheme,
            isAdminLoggedIn,
            adminLogin,
            adminLogout,
            adminCall,
            marketplaceData,
            services,
            promotions,
            settings,
            refreshData,
            addMarketplaceItem,
            updateMarketplaceItem,
            removeMarketplaceItem,
            trackView,
            isLoading
        }}>
            {children}
        </CartContext.Provider>
    );
};
