'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/axios';
import { useAuth } from '@/context/AuthContext';

interface Article {
  id: number;
  title: string;
  content: string;
  cover_image_url: string | null;
  created_at: string;
  updated_at: string;
}

export default function ArticlesPage() {
  const { user, logout, hasRole, loading: authLoading } = useAuth();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchArticles = async () => {
    try {
      setLoading(true);
      const response = await api.get('/articles');
      setArticles(response.data.data);
    } catch (err: any) {
      console.error('Error fetching articles', err);
      setError('Failed to fetch articles. Please ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchArticles();
    }
  }, [user]);

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this article?')) {
      return;
    }

    try {
      await api.delete(`/articles/${id}`);
      setArticles((prev) => prev.filter((article) => article.id !== id));
    } catch (err: any) {
      console.error('Error deleting article', err);
      alert(err.response?.data?.message || 'Failed to delete article.');
    }
  };

  const isAdmin = hasRole('Admin');

  if (authLoading || (!user && !error)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-4">
          <svg className="animate-spin h-10 w-10 text-indigo-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="text-slate-400 text-sm font-semibold">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-12">
      {/* Navbar */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-900/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
                Article Hub
              </span>
            </div>
            
            {user && (
              <div className="flex items-center gap-4">
                <div className="hidden sm:flex flex-col items-end text-xs">
                  <span className="font-semibold text-slate-200">{user.name}</span>
                  <span className="text-slate-400">
                    Role: <span className={`font-semibold ${isAdmin ? 'text-violet-400' : 'text-cyan-400'}`}>{user.roles[0]}</span>
                  </span>
                </div>
                <button
                  onClick={logout}
                  className="rounded-lg border border-slate-800 bg-slate-950 hover:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white transition"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-10">
        {/* Page title and create button */}
        <div className="md:flex md:items-center md:justify-between mb-8">
          <div className="min-w-0 flex-1">
            <h1 className="text-3xl font-extrabold tracking-tight text-white">Articles</h1>
            <p className="mt-1 text-sm text-slate-400">
              Manage and view articles stored in Laravel Decoupled System.
            </p>
          </div>
          <div className="mt-4 flex md:ml-4 md:mt-0 gap-3">
            {isAdmin ? (
              <Link
                href="/articles/create"
                className="inline-flex items-center rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:from-violet-500 hover:to-indigo-500 transition"
              >
                <svg className="-ml-0.5 mr-1.5 h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                Create Article
              </Link>
            ) : (
              <span className="inline-flex items-center rounded-lg bg-slate-900 border border-slate-800 px-3 py-1 text-xs text-slate-400 select-none">
                Read-Only View
              </span>
            )}
          </div>
        </div>

        {error && (
          <div className="rounded-lg bg-red-900/20 p-4 border border-red-500/20 text-red-400 text-sm mb-6 flex justify-between items-center">
            <span>{error}</span>
            <button onClick={fetchArticles} className="text-indigo-400 hover:text-indigo-300 font-semibold underline">
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <svg className="animate-spin h-8 w-8 text-indigo-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          </div>
        ) : articles.length === 0 ? (
          <div className="text-center rounded-2xl border border-dashed border-slate-800 py-16 bg-slate-900/10">
            <svg className="mx-auto h-12 w-12 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 4a2 2 0 00-2-2v3m2-3V9m0 0l-3-3m3 3h-3" />
            </svg>
            <h3 className="mt-4 text-sm font-semibold text-white">No articles found</h3>
            <p className="mt-1 text-sm text-slate-500">Get started by creating a new article.</p>
            {isAdmin && (
              <div className="mt-6">
                <Link
                  href="/articles/create"
                  className="inline-flex items-center rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-sm font-semibold text-white shadow-xs"
                >
                  Create First Article
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <article
                key={article.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/40 hover:bg-slate-900/70 transition duration-300"
              >
                {article.cover_image_url ? (
                  <div className="h-48 w-full overflow-hidden border-b border-slate-800">
                    <img
                      src={article.cover_image_url}
                      alt={article.title}
                      className="h-full w-full object-cover transform hover:scale-105 transition duration-300"
                    />
                  </div>
                ) : (
                  <div className="flex h-48 w-full items-center justify-center bg-slate-950 border-b border-slate-800 text-slate-700">
                    <svg className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}
                
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-white line-clamp-1">{article.title}</h3>
                    <p className="mt-3 text-sm text-slate-400 line-clamp-3 whitespace-pre-wrap">{article.content}</p>
                  </div>
                  
                  <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4 text-xs text-slate-500">
                    <span>
                      Created: {new Date(article.created_at).toLocaleDateString()}
                    </span>
                    
                    {isAdmin && (
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/articles/${article.id}/edit`}
                          className="rounded bg-slate-800 hover:bg-slate-700 px-2 py-1 font-semibold text-slate-200 hover:text-white transition"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(article.id)}
                          className="rounded bg-red-950/60 hover:bg-red-900 border border-red-500/30 px-2 py-1 font-semibold text-red-400 hover:text-red-300 transition"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
