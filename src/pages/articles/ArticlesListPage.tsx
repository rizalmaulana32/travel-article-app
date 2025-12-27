import { useEffect, useState, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { ArticleCard } from '@/components/articles/ArticleCard';
import { ArticleCardSkeleton } from '@/components/articles/ArticleCardSkeleton';
import { articlesService } from '@/services/articles.service';
import { categoriesService } from '@/services/categories.service';
import { useArticlesStore, useCategoriesStore, useAuthStore } from '@/store';
import { FiPlus, FiSearch, FiX, FiFilter } from 'react-icons/fi';

export function ArticlesListPage() {
  const {
    articles,
    filters,
    hasMore,
    isLoading,
    isLoadingMore,
    setArticles,
    appendArticles,
    setFilters,
    setLoading,
    setLoadingMore,
    setError,
  } = useArticlesStore();
  const { categories, setCategories } = useCategoriesStore();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const [searchInput, setSearchInput] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [tempCategory, setTempCategory] = useState('all');
  const [tempAuthor, setTempAuthor] = useState('all');
  const [tempSort, setTempSort] = useState('createdAt:desc');
  const [tempDateFrom, setTempDateFrom] = useState('');
  const [tempDateTo, setTempDateTo] = useState('');
  const [authors, setAuthors] = useState<string[]>([]);
  const observerTarget = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchCategories();
    fetchAuthors();
  }, []);

  useEffect(() => {
    fetchArticles((filters.page || 1) === 1);
  }, [filters]);

  const fetchCategories = async () => {
    try {
      const response = await categoriesService.getCategories();
      setCategories(response.data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchAuthors = async () => {
    try {
      // Fetch all articles to get unique authors
      const response = await articlesService.getArticles({ page: 1, pageSize: 100 });
      const uniqueAuthors = Array.from(
        new Set(
          response.data
            .map((article) => article.user?.username)
            .filter((username): username is string => !!username)
        )
      ).sort();
      setAuthors(uniqueAuthors);
    } catch (error) {
      console.error('Failed to fetch authors:', error);
    }
  };

  const fetchArticles = async (isInitial = true) => {
    try {
      if (isInitial) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      setError(null);
      const response = await articlesService.getArticles(filters);

      if (isInitial) {
        setArticles(response.data, response.meta?.pagination);
      } else {
        appendArticles(response.data, response.meta?.pagination);
      }
    } catch (error) {
      setError('Failed to load articles');
      toast.error('Failed to load articles');
    } finally {
      if (isInitial) {
        setLoading(false);
      } else {
        setLoadingMore(false);
      }
    }
  };

  const loadMore = useCallback(() => {
    if (!isLoadingMore && hasMore) {
      setFilters({ ...filters, page: (filters.page || 1) + 1 });
    }
  }, [filters, hasMore, isLoadingMore, setFilters]);

  // Intersection Observer for infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore && !isLoading) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [hasMore, isLoadingMore, isLoading, loadMore]);

  // Debounced search effect
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (filters.title !== searchInput) {
        setFilters({ ...filters, title: searchInput, page: 1 });
      }
    }, 500); // 500ms debounce

    return () => clearTimeout(debounceTimer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const handleApplyFilters = () => {
    setFilters({
      ...filters,
      category: tempCategory === 'all' ? '' : tempCategory,
      author: tempAuthor === 'all' ? '' : tempAuthor,
      sort: tempSort,
      dateFrom: tempDateFrom || undefined,
      dateTo: tempDateTo || undefined,
      page: 1,
    });
    setIsFilterOpen(false);
  };

  const handleClearModalFilters = () => {
    setTempCategory('all');
    setTempAuthor('all');
    setTempSort('createdAt:desc');
    setTempDateFrom('');
    setTempDateTo('');
  };

  const handleClearAllFilters = () => {
    setSearchInput('');
    setTempCategory('all');
    setTempAuthor('all');
    setTempSort('createdAt:desc');
    setTempDateFrom('');
    setTempDateTo('');
    setFilters({ page: 1, pageSize: 10, title: '', category: '', author: '', sort: 'createdAt:desc', dateFrom: undefined, dateTo: undefined });
  };

  const handleOpenFilter = () => {
    // Sync temp values with current filters when opening modal
    setTempCategory(filters.category || 'all');
    setTempAuthor(filters.author || 'all');
    setTempSort(filters.sort || 'createdAt:desc');
    setTempDateFrom(filters.dateFrom || '');
    setTempDateTo(filters.dateTo || '');
    setIsFilterOpen(true);
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (filters.category) count++;
    if (filters.author) count++;
    if (filters.sort && filters.sort !== 'createdAt:desc') count++;
    if (filters.dateFrom || filters.dateTo) count++;
    return count;
  };

  const formatDateRange = () => {
    if (filters.dateFrom && filters.dateTo) {
      return `${filters.dateFrom} to ${filters.dateTo}`;
    } else if (filters.dateFrom) {
      return `From ${filters.dateFrom}`;
    } else if (filters.dateTo) {
      return `Until ${filters.dateTo}`;
    }
    return '';
  };


  const hasActiveFilters = filters.title || filters.category || filters.author || (filters.sort && filters.sort !== 'createdAt:desc') || filters.dateFrom || filters.dateTo;

  const getSortLabel = (sortValue: string) => {
    const sortLabels: Record<string, string> = {
      'createdAt:desc': 'Newest First',
      'createdAt:asc': 'Oldest First',
      'title:asc': 'Title A-Z',
      'title:desc': 'Title Z-A',
    };
    return sortLabels[sortValue] || sortValue;
  };

  return (
    <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-4xl font-bold mb-2">Travel Articles</h1>
          <p className="text-muted-foreground">
            Explore amazing travel stories from around the world
          </p>
        </div>
        {isAuthenticated && (
          <Button asChild className="mt-4 md:mt-0">
            <Link to="/articles/create">
              <FiPlus className="mr-2 h-4 w-4" />
              Create Article
            </Link>
          </Button>
        )}
      </div>

      <div className="mb-6 space-y-4">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search articles by title..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-10"
            />
          </div>

          <Dialog open={isFilterOpen} onOpenChange={setIsFilterOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" onClick={handleOpenFilter} className="relative">
                <FiFilter className="mr-2 h-4 w-4" />
                Filters
                {getActiveFilterCount() > 0 && (
                  <span className="ml-2 inline-flex items-center justify-center w-5 h-5 text-xs font-semibold text-white bg-primary rounded-full">
                    {getActiveFilterCount()}
                  </span>
                )}
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Filter Articles</DialogTitle>
                <DialogDescription>
                  Filter and sort articles by category, author, date, and more
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-6 py-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select value={tempCategory} onValueChange={setTempCategory}>
                    <SelectTrigger id="category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.name}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="author">Author</Label>
                  <Select value={tempAuthor} onValueChange={setTempAuthor}>
                    <SelectTrigger id="author">
                      <SelectValue placeholder="Select author" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Authors</SelectItem>
                      {authors.map((author) => (
                        <SelectItem key={author} value={author}>
                          {author}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sort">Sort By</Label>
                  <Select value={tempSort} onValueChange={setTempSort}>
                    <SelectTrigger id="sort">
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="createdAt:desc">Newest First</SelectItem>
                      <SelectItem value="createdAt:asc">Oldest First</SelectItem>
                      <SelectItem value="title:asc">Title A-Z</SelectItem>
                      <SelectItem value="title:desc">Title Z-A</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Date Range</Label>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label htmlFor="dateFrom" className="text-xs text-muted-foreground">
                        From
                      </Label>
                      <Input
                        id="dateFrom"
                        type="date"
                        value={tempDateFrom}
                        onChange={(e) => setTempDateFrom(e.target.value)}
                        max={tempDateTo || undefined}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="dateTo" className="text-xs text-muted-foreground">
                        To
                      </Label>
                      <Input
                        id="dateTo"
                        type="date"
                        value={tempDateTo}
                        onChange={(e) => setTempDateTo(e.target.value)}
                        min={tempDateFrom || undefined}
                      />
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter className="gap-2 sm:gap-0">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClearModalFilters}
                >
                  Clear
                </Button>
                <Button type="button" onClick={handleApplyFilters}>
                  Apply Filters
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
        {hasActiveFilters && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-muted-foreground">Active filters:</span>
            {filters.title && (
              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-primary/10 text-primary rounded">
                Search: {filters.title}
              </span>
            )}
            {filters.category && (
              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-primary/10 text-primary rounded">
                Category: {filters.category}
              </span>
            )}
            {filters.author && (
              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-primary/10 text-primary rounded">
                Author: {filters.author}
              </span>
            )}
            {filters.sort && filters.sort !== 'createdAt:desc' && (
              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-primary/10 text-primary rounded">
                Sort: {getSortLabel(filters.sort)}
              </span>
            )}
            {(filters.dateFrom || filters.dateTo) && (
              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-primary/10 text-primary rounded">
                Date: {formatDateRange()}
              </span>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearAllFilters}
              className="h-6 text-xs"
            >
              <FiX className="mr-1 h-3 w-3" />
              Clear all
            </Button>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <ArticleCardSkeleton key={i} />
          ))}
        </div>
      ) : articles.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-lg text-muted-foreground mb-4">
            {hasActiveFilters
              ? 'No articles found matching your filters'
              : 'No articles available yet'}
          </p>
          {hasActiveFilters && (
            <Button variant="outline" onClick={handleClearAllFilters}>
              Clear Filters
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {/* Render all articles */}
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}

            {/* Loading more skeletons - will fill remaining grid slots */}
            {isLoadingMore && (
              <>
                {Array.from({ length: 3 }).map((_, i) => (
                  <ArticleCardSkeleton key={`loading-${i}`} />
                ))}
              </>
            )}
          </div>

          {/* Intersection observer target */}
          {hasMore && !isLoadingMore && (
            <div ref={observerTarget} className="h-10 mt-4" />
          )}

          {/* End of results message */}
          {!hasMore && articles.length > 0 && (
            <div className="text-center py-8 mt-4">
              <p className="text-muted-foreground">You've reached the end of the articles</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
