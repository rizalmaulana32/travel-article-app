import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { ArticleCard } from '@/components/articles/ArticleCard';
import { ArticleCardSkeleton } from '@/components/articles/ArticleCardSkeleton';
import { authService } from '@/services/auth.service';
import { articlesService } from '@/services/articles.service';
import { useAuthStore } from '@/store';
import type { User, Article } from '@/types';
import { FiMail, FiCalendar, FiFileText } from 'react-icons/fi';

export function ProfilePage() {
  const { user: storeUser } = useAuthStore();
  const [profileData, setProfileData] = useState<User | null>(null);
  const [userArticles, setUserArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingArticles, setIsLoadingArticles] = useState(true);

  useEffect(() => {
    fetchProfileData();
    fetchUserArticles();
  }, []);

  const fetchProfileData = async () => {
    try {
      setIsLoading(true);
      const data = await authService.getMe();
      setProfileData(data);
    } catch (error) {
      toast.error('Failed to load profile data');
      console.error('Profile fetch error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserArticles = async () => {
    try {
      setIsLoadingArticles(true);
      // Fetch all articles and filter by current user
      const response = await articlesService.getArticles({
        page: 1,
        pageSize: 100
      });

      // Filter articles by current user
      const myArticles = response.data.filter(
        (article) => article.user?.id === storeUser?.id
      );
      setUserArticles(myArticles);
    } catch (error) {
      toast.error('Failed to load your articles');
      console.error('Articles fetch error:', error);
    } finally {
      setIsLoadingArticles(false);
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDate = (date?: string) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-6">
              <Skeleton className="h-24 w-24 rounded-full" />
              <div className="flex-1 space-y-3">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-64" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Profile Header */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <Avatar className="h-24 w-24">
              <AvatarFallback className="text-3xl bg-primary/10">
                {profileData?.username ? getInitials(profileData.username) : 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-3">
              <div>
                <h1 className="text-3xl font-bold">{profileData?.username || 'User'}</h1>
                <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <FiMail className="h-4 w-4" />
                    {profileData?.email}
                  </span>
                  {profileData?.createdAt && (
                    <span className="flex items-center gap-1">
                      <FiCalendar className="h-4 w-4" />
                      Joined {formatDate(profileData.createdAt)}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                {profileData?.confirmed ? (
                  <Badge variant="default">Verified</Badge>
                ) : (
                  <Badge variant="secondary">Unverified</Badge>
                )}
                <Badge variant="outline" className="flex items-center gap-1">
                  <FiFileText className="h-3 w-3" />
                  {userArticles.length} {userArticles.length === 1 ? 'Article' : 'Articles'}
                </Badge>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Separator />

      {/* User Articles */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">My Articles</h2>
            <p className="text-muted-foreground">
              {userArticles.length === 0
                ? 'You haven\'t published any articles yet'
                : `You have published ${userArticles.length} ${userArticles.length === 1 ? 'article' : 'articles'}`}
            </p>
          </div>
          <Link
            to="/articles/create"
            className="text-primary hover:underline text-sm font-medium"
          >
            Create New Article
          </Link>
        </div>

        {isLoadingArticles ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <ArticleCardSkeleton key={i} />
            ))}
          </div>
        ) : userArticles.length === 0 ? (
          <Card>
            <CardContent className="text-center py-16">
              <FiFileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-lg text-muted-foreground mb-4">
                You haven't published any articles yet
              </p>
              <Link
                to="/articles/create"
                className="text-primary hover:underline font-medium"
              >
                Create your first article
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {userArticles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
