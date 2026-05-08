import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { DashboardContext } from '../context/DashboardContext';
import { Search, Filter, ExternalLink, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

const CACHE_KEY = 'newsCache';
const CACHE_EXPIRY_MS = 15 * 60 * 1000; // 15 minutes

const NewsDashboard = () => {
  const { newsData, setNewsData } = useContext(DashboardContext);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('publishedAt');

  useEffect(() => {
    const fetchNews = async () => {
      setLoading(true);
      try {
        const cachedStr = localStorage.getItem(CACHE_KEY);
        if (cachedStr) {
          const cached = JSON.parse(cachedStr);
          if (Date.now() - cached.timestamp < CACHE_EXPIRY_MS) {
            setNewsData({ articles: cached.articles, categories: cached.categories });
            setLoading(false);
            return;
          }
        }

        const apiKey = import.meta.env.VITE_NEWS_API_KEY;
        // Check for placeholder or missing key
        if (!apiKey || apiKey === 'your_news_api_key_here') {
          throw new Error('Missing NewsAPI Key');
        }

        const response = await axios.get(`https://newsapi.org/v2/top-headlines?language=en&pageSize=10&apiKey=${apiKey}`);
        
        if (response.data.status === 'ok') {
          const articles = response.data.articles;
          const categories = {};
          
          articles.forEach(article => {
             const source = article.source.name || 'Unknown';
             categories[source] = (categories[source] || 0) + 1;
          });

          setNewsData({ articles, categories });
          localStorage.setItem(CACHE_KEY, JSON.stringify({
            timestamp: Date.now(),
            articles,
            categories
          }));
        } else {
          toast.error('Failed to fetch news from API.');
        }
      } catch (error) {
        console.error('News API error:', error);
        toast.error('Could not fetch latest news. Using fallback data.');
        
        // Fallback mock data if API key is missing or request fails
        const mockArticles = Array.from({ length: 10 }).map((_, i) => ({
           title: `Mock News Headline ${i + 1}`,
           description: 'This is a mock description because the News API key was not provided or rate limit exceeded.',
           source: { name: i % 2 === 0 ? 'SpaceX News' : 'NASA Daily' },
           author: `Author ${i}`,
           publishedAt: new Date(Date.now() - i * 3600000).toISOString(),
           urlToImage: `https://picsum.photos/seed/${i}/400/200`,
           url: '#'
        }));
        
        const categories = { 'SpaceX News': 5, 'NASA Daily': 5 };
        setNewsData({ articles: mockArticles, categories });
      } finally {
        setLoading(false);
      }
    };

    if (newsData.articles.length === 0) {
      fetchNews();
    } else {
      setLoading(false);
    }
  }, [setNewsData, newsData.articles.length]);

  const filteredArticles = newsData.articles
    .filter(article => 
      article.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      (article.description && article.description.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    .sort((a, b) => {
      if (sortBy === 'publishedAt') {
        return new Date(b.publishedAt) - new Date(a.publishedAt);
      }
      return a.source.name.localeCompare(b.source.name);
    });

  return (
    <div className="space-y-6 pt-12 md:pt-0 pb-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Global News Feed</h1>
        <p className="text-gray-500 dark:text-gray-400">Latest breaking news around the world</p>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search articles..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center space-x-2 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 px-4 py-2">
          <Filter className="w-5 h-5 text-gray-400" />
          <select 
            className="bg-transparent border-none outline-none text-gray-700 dark:text-gray-300 w-full"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="publishedAt">Latest First</option>
            <option value="source">Sort by Source</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-700 animate-pulse">
              <div className="h-48 bg-gray-200 dark:bg-gray-700 w-full" />
              <div className="p-5 space-y-4">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
                <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-full" />
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full" />
              </div>
            </div>
          ))
        ) : filteredArticles.length > 0 ? (
          filteredArticles.map((article, i) => (
            <article key={i} className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-lg transition-all group flex flex-col">
              <div className="h-48 overflow-hidden relative">
                <img 
                  src={article.urlToImage || 'https://images.unsplash.com/photo-1495020689067-958852a7765e?auto=format&fit=crop&w=400&q=80'} 
                  alt={article.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => e.target.src = 'https://images.unsplash.com/photo-1495020689067-958852a7765e?auto=format&fit=crop&w=400&q=80'}
                />
                <div className="absolute top-4 left-4 bg-blue-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
                  {article.source.name}
                </div>
              </div>
              <div className="p-6 flex flex-col flex-1">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 line-clamp-2">
                  {article.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-3 flex-1">
                  {article.description || 'No description available for this article.'}
                </p>
                <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100 dark:border-gray-700">
                  <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                    <Clock className="w-4 h-4 mr-1" />
                    {new Date(article.publishedAt).toLocaleDateString()}
                  </div>
                  <a 
                    href={article.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center text-sm font-medium text-blue-500 hover:text-blue-600 transition-colors"
                  >
                    Read More
                    <ExternalLink className="w-4 h-4 ml-1" />
                  </a>
                </div>
              </div>
            </article>
          ))
        ) : (
          <div className="col-span-full py-12 text-center text-gray-500 dark:text-gray-400">
            No articles found matching your criteria.
          </div>
        )}
      </div>
    </div>
  );
};

export default NewsDashboard;
