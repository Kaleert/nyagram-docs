import { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import yaml from 'js-yaml';
import LandingPage from './pages/LandingPage';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import ApiRouter from './components/ApiRouter';
import DocsPage from './pages/DocsPage';
import PackagePage from './pages/PackagePage';
import SettingsDialog from './components/SettingsDialog';
import Footer from './components/Footer';
import NotificationContainer from './components/NotificationContainer';
import { typeCache } from './components/TypeLink'; 
import { useSettings } from './context/SettingsContext';
import ProgressBar from './components/ProgressBar';

const stripMarkdown = (md) => {
    if (!md) return "";
    return md
        .replace(/#+\s/g, '')
        .replace(/`{3}[\s\S]*?`{3}/g, '')
        .replace(/`(.+?)`/g, '$1')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/[*_~]/g, '')
        .replace(/\n/g, ' ')
        .substring(0, 5000);
};

function App({ isRust }) {
  const contentRoot = isRust ? '/rust-data' : '';
  const apiPath = isRust ? '/rust-data/api.yaml' : '/data/api.yaml';
  const { isDark, isSettingsOpen, setSettingsOpen } = useSettings();
  const [data, setData] = useState(null);
  const [githubVersion, setGithubVersion] = useState(null);
  const [error, setError] = useState(null);
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const request = new AbortController();
    const { signal } = request;
    const loadData = async () => {
      try {
        const [apiRes, configRes] = await Promise.all([
          fetch(apiPath, { signal }),
          fetch(`${contentRoot}/config.yaml`, { signal })
        ]);

        if (!apiRes.ok) throw new Error(`Не удалось загрузить ${apiPath}`);
        
        const apiText = await apiRes.text();
        const configText = configRes.ok ? await configRes.text() : "";

        const apiData = yaml.load(apiText);
        
        apiData.packages.forEach(pkg => {
            pkg.items.forEach(cls => {
              const urlPkg = pkg.name.replace(/\./g, '/');
              typeCache[cls.name] = `/api/${urlPkg}/${cls.id}`;
            });
         });
        
        const configData = configText ? yaml.load(configText) : {};
        
        const docsContent = [];
        
        const collectLinks = (items) => {
            let links = [];
            items?.forEach(item => {
                if (item.link && !item.link.startsWith('http') && !/^\/api(?:\/|$)/.test(item.link)) {
                    links.push(item);
                }
                if (item.items) links = [...links, ...collectLinks(item.items)];
            });
            return links;
        };

        const docLinks = collectLinks(configData.sidebar);

        const contentPromises = docLinks.map(async (item) => {
            try {
                const res = await fetch(`${contentRoot}${item.link}.md`, { signal });
                if (res.ok) {
                    const text = await res.text();
                    docsContent.push({
                        title: item.label,
                        link: item.link,
                        rawText: stripMarkdown(text)
                    });
                }
            } catch { /* ignore missing files */ }
        });

        await Promise.all(contentPromises);

        if (signal.aborted) return;
        setData({
          ...apiData,
          isRust,
          contentRoot,
          sidebar: configData.sidebar || [],
          metadata: { ...apiData.metadata, ...configData.metadata },
          docsContent: docsContent
        });

      } catch (err) {
        if (!signal.aborted) setError(err.message);
      } finally {
        const loader = document.getElementById('console-loader');
        if (!signal.aborted && loader) {
            loader.style.pointerEvents = 'none';
            loader.style.opacity = '0';
            setTimeout(() => loader.remove(), 500);
        }
        if (!signal.aborted) {
            document.body.style.overflow = 'auto';
            if (!window.location.hash) window.scrollTo(0, 0);
        }
      }
    };

    loadData();
    return () => request.abort();
  }, [apiPath, contentRoot, isRust]);

  useEffect(() => {
    const request = new AbortController();
    const timeout = setTimeout(() => request.abort(), 4000);
    const repository = isRust ? 'nyagram-rust' : 'nyagram';
    fetch(`https://raw.githubusercontent.com/Kaleert/${repository}/HEAD/package.json`, {
      signal: request.signal,
      cache: 'no-cache',
    }).then(response => {
      if (!response.ok) throw new Error('Version manifest unavailable');
      return response.json();
    }).then(({ version }) => {
      if (!request.signal.aborted && typeof version === 'string' && /^\d+\.\d+\.\d+(?:[-+][\w.+-]+)?$/.test(version)) {
        setGithubVersion(version);
      }
    }).catch(() => {}).finally(() => clearTimeout(timeout));
    return () => {
      clearTimeout(timeout);
      request.abort();
    };
  }, [isRust]);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-screen p-4 bg-red-50 dark:bg-[#121212]">
        <h2 className="text-2xl font-bold text-red-600 mb-2">System Error</h2>
        <p className="text-gray-800 dark:text-gray-300 font-mono text-sm">{error}</p>
      </div>
    );
  }

  if (!data) return null;
  
  return (
      <div style={{
        minHeight: '100vh',
        backgroundColor: isDark ? '#121212' : '#ffffff',
        color: isDark ? '#f3f4f6' : '#111827',
        transition: 'background-color 0.3s ease'
      }}>
          <ProgressBar /> 
          <div className="min-h-screen flex flex-col">
            <Navbar toggleSidebar={() => setSidebarOpen(!isSidebarOpen)} data={data} />
            
            <Sidebar isOpen={isSidebarOpen} data={data} />
            {isSettingsOpen && <SettingsDialog onClose={() => setSettingsOpen(false)} />}
  
            <main className="pt-16 flex-1 flex flex-col">
              <div className="flex-1 w-full max-w-[100vw] px-4 py-8 md:px-8 lg:px-12 mx-auto overflow-x-hidden">
                 <div className="max-w-7xl mx-auto w-full">
                    <Routes>
                      {/* 1. Главная страница */}
                      <Route path="/" element={<LandingPage data={{ ...data, githubVersion }} />} />
                      
                      {/* 2. API Браузер */}
                      <Route path="/api/*" element={<ApiRouter db={data} />} />
                      <Route path="/api" element={<PackagePage db={data} currentPkg="" />} />
                      
                      <Route path="*" element={<DocsPage db={data} />} />
                    </Routes>
                 </div>
              </div>
              <Footer data={{ ...data, githubVersion }} />
            </main>
            <NotificationContainer />
          </div>
      </div>
  );
}

export default App;